import math
import re
from typing import Any


def _safe_int(val: Any, default: int = 0) -> int:
    if val is None or isinstance(val, bool):
        return default
    if isinstance(val, int):
        return val
    try:
        num = float(val)
    except (TypeError, ValueError):
        return default
    if not math.isfinite(num):
        return default
    return int(num)


def _safe_float(val: Any, default: float = 0.0) -> float:
    if val is None or isinstance(val, bool):
        return default
    try:
        num = float(val)
    except (TypeError, ValueError):
        return default
    return num if math.isfinite(num) else default


MAX_JSON_DEPTH = 16
MAX_DICT_KEYS = 20_000
MAX_LIST_LEN = 20_000


def _sanitize_non_finite_json(obj: Any) -> Any:
    """Итеративно очищает NaN/Infinity и проверяет глубину/размер структуры без риска RecursionError."""
    stack: list[tuple[Any, int]] = [(obj, 0)]
    while stack:
        cur, depth = stack.pop()
        if depth > MAX_JSON_DEPTH:
            raise ValueError(f'Превышена максимальная глубина JSON ({MAX_JSON_DEPTH})')
        if isinstance(cur, dict):
            if len(cur) > MAX_DICT_KEYS:
                raise ValueError(f'Превышено максимальное число ключей словаря ({MAX_DICT_KEYS})')
            for k, v in list(cur.items()):
                if isinstance(v, float) and not math.isfinite(v):
                    cur[k] = 0
                elif isinstance(v, str) and '\x00' in v:
                    cur[k] = v.replace('\x00', '')
                elif isinstance(v, (dict, list)):
                    stack.append((v, depth + 1))
        elif isinstance(cur, list):
            if len(cur) > MAX_LIST_LEN:
                raise ValueError(f'Превышена максимальная длина списка ({MAX_LIST_LEN})')
            for idx, item in enumerate(cur):
                if isinstance(item, float) and not math.isfinite(item):
                    cur[idx] = 0
                elif isinstance(item, str) and '\x00' in item:
                    cur[idx] = item.replace('\x00', '')
                elif isinstance(item, (dict, list)):
                    stack.append((item, depth + 1))
    return obj

_BUG_JUNK_RE = re.compile(r'[\ufffd\x00-\x08\x0b\x0c\x0e-\x1f]+')
_CTRL_JUNK_RE = re.compile(r'[\ufffd\x00-\x1f]+')
_DIGITS_RE = re.compile(r'\d+')
_PAIR_NUM_RE = re.compile(r'(\d+):(\d+)')
_CHUNK_KEY_RE = re.compile(r'^skill:.*?(\d+):(\d+):(\d+)$')

_UNION_LIST_KEYS = (
    'mastered',
    'completedLessons',
    'completedTasks',
    'readNotes',
    'reviewedDecks',
    'passedUnitTests',
    'passedBosses',
    'diagnosticGaps',
)

_MAX_NUMERIC_MAP_KEYS = (
    'skillMastery',
    'dailyXpByDate',
    'cardRatings',
)


def _unique_union_list(base_list: Any, incoming_list: Any) -> list[Any]:
    out: list[Any] = []
    seen: set[str] = set()
    for src in (base_list, incoming_list):
        if isinstance(src, list):
            for item in src:
                if len(out) >= MAX_LIST_LEN:
                    break
                marker = repr(item) if isinstance(item, (str, int, float, bool)) or item is None else str(type(item).__name__)
                if marker not in seen:
                    seen.add(marker)
                    out.append(item)
    return out


def _merge_srs_entries(base_map: Any, incoming_map: Any, progress_key: str) -> dict[str, Any]:
    a = base_map if isinstance(base_map, dict) else {}
    b = incoming_map if isinstance(incoming_map, dict) else {}
    merged: dict[str, Any] = {}
    all_keys = list(dict.fromkeys(list(a.keys()) + list(b.keys())))
    for k in all_keys:
        entry_a = a.get(k)
        entry_b = b.get(k)
        if isinstance(entry_a, dict) and isinstance(entry_b, dict):
            rev_a = str(entry_a.get('lastReview') or entry_a.get('lastReviewed') or '')
            rev_b = str(entry_b.get('lastReview') or entry_b.get('lastReviewed') or '')
            if rev_b != rev_a:
                pick_b = rev_b > rev_a
            else:
                ts_a = _safe_int(entry_a.get('reviewedAt') or entry_a.get('lastSignalAt'))
                ts_b = _safe_int(entry_b.get('reviewedAt') or entry_b.get('lastSignalAt'))
                if ts_a != ts_b:
                    pick_b = ts_b > ts_a
                else:
                    prog_a = _safe_int(entry_a.get(progress_key))
                    prog_b = _safe_int(entry_b.get(progress_key))
                    pick_b = prog_b >= prog_a
            merged[k] = dict(entry_b if pick_b else entry_a)
        elif isinstance(entry_b, dict):
            merged[k] = dict(entry_b)
        elif isinstance(entry_a, dict):
            merged[k] = dict(entry_a)
        elif k in b:
            merged[k] = entry_b
        else:
            merged[k] = entry_a
    return merged


def _sanitize_academy_key(k: Any, prefix: str = '') -> str:
    """Нормализует ключи конспектов и колод (К-NNN / Ф-NNN), очищая битые UTF-8 префиксы."""
    if not isinstance(k, str):
        return ''
    m = _DIGITS_RE.search(k)
    if m:
        return f'{prefix}{m.group(0).zfill(3)}'
    return _CTRL_JUNK_RE.sub('', k).strip()


def _sanitize_card_key(k: Any) -> str:
    """Нормализует ключи карточек к виду Ф-NNN:idx."""
    if not isinstance(k, str):
        return str(k)
    m = _PAIR_NUM_RE.search(k)
    if m:
        return f'Ф-{m.group(1).zfill(3)}:{m.group(2)}'
    return _CTRL_JUNK_RE.sub('', k).strip()


def _sanitize_bug_reports(items: Any) -> list[dict[str, Any]]:
    """Очищает список замечаний от битой кодировки, обрезает текст и убирает дубли."""
    if not isinstance(items, list):
        return []
    cleaned: list[dict[str, Any]] = []
    seen: set[str] = set()
    for item in items:
        if not isinstance(item, dict):
            continue
        raw_text = _BUG_JUNK_RE.sub('', str(item.get('text') or '')).strip()[:2000]
        if not raw_text:
            continue
        raw_ctx = _BUG_JUNK_RE.sub('', str(item.get('context') or '')).strip()[:500]
        dedup_key = f"{item.get('timestamp') or ''}|{raw_ctx}|{raw_text}"
        if dedup_key in seen:
            continue
        seen.add(dedup_key)
        cleaned.append({**item, 'text': raw_text, 'context': raw_ctx})
    return cleaned


def sanitize_academy_state(s: dict[str, Any]) -> dict[str, Any]:
    """Нормализует и дедуплицирует ключи прогресса с битой кодировкой U+FFFD без потери данных."""
    if not isinstance(s, dict):
        return s

    if isinstance(s.get('readNotes'), list):
        clean_rn: list[str] = []
        seen_rn: set[str] = set()
        for item in s['readNotes']:
            cx = _sanitize_academy_key(item, 'К-')
            if cx and cx not in seen_rn:
                seen_rn.add(cx)
                clean_rn.append(cx)
        s['readNotes'] = clean_rn

    if isinstance(s.get('reviewedDecks'), list):
        clean_rd: list[str] = []
        seen_rd: set[str] = set()
        for item in s['reviewedDecks']:
            cd = _sanitize_academy_key(item, 'Ф-')
            if cd and cd not in seen_rd:
                seen_rd.add(cd)
                clean_rd.append(cd)
        s['reviewedDecks'] = clean_rd

    if isinstance(s.get('noteSrs'), dict):
        clean_notes: dict[str, Any] = {}
        for k, v in s['noteSrs'].items():
            ck = _sanitize_academy_key(k, 'К-')
            if not ck or not isinstance(v, dict):
                continue
            cur = clean_notes.get(ck)
            if cur is None:
                clean_notes[ck] = dict(v)
            else:
                v_rank = (_safe_int(v.get('step')), _safe_int(v.get('interval')), str(v.get('lastReview') or ''))
                c_rank = (_safe_int(cur.get('step')), _safe_int(cur.get('interval')), str(cur.get('lastReview') or ''))
                if v_rank > c_rank:
                    clean_notes[ck] = dict(v)
        s['noteSrs'] = clean_notes

    if isinstance(s.get('cardSrs'), dict):
        clean_cards: dict[str, Any] = {}
        for k, v in s['cardSrs'].items():
            ck = _sanitize_card_key(k)
            if not ck or not isinstance(v, dict):
                continue
            cur = clean_cards.get(ck)
            if cur is None:
                clean_cards[ck] = dict(v)
            else:
                card_rank = (
                    str(v.get('lastReview') or ''),
                    _safe_int(v.get('reviewedAt') or v.get('lastSignalAt')),
                    _safe_int(v.get('reps')),
                    _safe_int(v.get('interval')),
                )
                cur_card_rank = (
                    str(cur.get('lastReview') or ''),
                    _safe_int(cur.get('reviewedAt') or cur.get('lastSignalAt')),
                    _safe_int(cur.get('reps')),
                    _safe_int(cur.get('interval')),
                )
                if card_rank > cur_card_rank:
                    clean_cards[ck] = dict(v)
        s['cardSrs'] = clean_cards

    if isinstance(s.get('cardRatings'), dict):
        clean_ratings: dict[str, Any] = {}
        for k, v in s['cardRatings'].items():
            ck = _sanitize_card_key(k)
            if not ck:
                continue
            num = _safe_float(v, 0.0)
            cur_val = _safe_float(clean_ratings.get(ck), 0.0)
            best = max(cur_val, num)
            clean_ratings[ck] = int(best) if best.is_integer() else best
        s['cardRatings'] = clean_ratings

    if isinstance(s.get('completedNoteSteps'), dict):
        clean_steps: dict[str, bool] = {}
        for k, v in s['completedNoteSteps'].items():
            ks = str(k)
            m = _PAIR_NUM_RE.search(ks)
            if m:
                ck = f'К-{m.group(1).zfill(3)}:{m.group(2)}'
            elif _CTRL_JUNK_RE.search(ks):
                continue
            else:
                ck = ks
            clean_steps[ck] = bool(clean_steps.get(ck) or v)
        s['completedNoteSteps'] = clean_steps

    if isinstance(s.get('unlockedChunks'), dict):
        clean_chunks: dict[str, bool] = {}
        for k, v in s['unlockedChunks'].items():
            ks = str(k)
            m = _CHUNK_KEY_RE.match(ks)
            if m:
                ck = f'skill:К-{m.group(1).zfill(3)}:{m.group(2)}:{m.group(3)}'
            elif _CTRL_JUNK_RE.search(ks):
                continue
            else:
                ck = ks
            clean_chunks[ck] = bool(clean_chunks.get(ck) or v)
        s['unlockedChunks'] = clean_chunks

    if isinstance(s.get('readingPositions'), dict):
        for pos in s['readingPositions'].values():
            if not isinstance(pos, dict):
                continue
            if pos.get('kId'):
                pos['kId'] = _sanitize_academy_key(pos['kId'], 'К-')
            if pos.get('fId'):
                pos['fId'] = _sanitize_academy_key(pos['fId'], 'Ф-')
            if pos.get('deckId'):
                pos['deckId'] = _sanitize_academy_key(pos['deckId'], 'Ф-')
            if isinstance(pos.get('deckPositions'), dict):
                clean_dp: dict[str, Any] = {}
                for dp_k, dp_v in pos['deckPositions'].items():
                    cdp_k = _sanitize_academy_key(dp_k, 'Ф-')
                    if not cdp_k:
                        continue
                    if cdp_k not in clean_dp or (
                        isinstance(dp_v, dict)
                        and _safe_int(dp_v.get('sessionLearned'))
                        > _safe_int((clean_dp[cdp_k] or {}).get('sessionLearned'))
                    ):
                        clean_dp[cdp_k] = dp_v
                pos['deckPositions'] = clean_dp

    if isinstance(s.get('cardsHubPos'), dict):
        chp = s['cardsHubPos']
        if chp.get('deckId'):
            chp['deckId'] = _sanitize_academy_key(chp['deckId'], 'Ф-')
        if isinstance(chp.get('dueQueue'), list):
            clean_dq: list[dict[str, Any]] = []
            seen_dq: set[str] = set()
            for item in chp['dueQueue']:
                if not isinstance(item, dict):
                    continue
                did = _sanitize_academy_key(item.get('deckId'), 'Ф-')
                cidx = _safe_int(item.get('cardIdx'))
                ckey = f'{did}:{cidx}'
                if ckey not in seen_dq:
                    seen_dq.add(ckey)
                    clean_dq.append({**item, 'deckId': did, 'cardIdx': cidx})
            chp['dueQueue'] = clean_dq

    if isinstance(s.get('bugReports'), list):
        s['bugReports'] = _sanitize_bug_reports(s['bugReports'])

    if isinstance(s.get('taskSrs'), dict):
        clean_tasks: dict[str, Any] = {}
        for k, v in s['taskSrs'].items():
            if not isinstance(v, dict):
                continue
            try:
                tid_int = int(str(k).strip())
            except (TypeError, ValueError):
                continue
            if tid_int <= 0:
                continue
            tk = str(tid_int)
            interval_val = max(0.0, _safe_float(v.get('interval'), 0.0))
            ease_val = max(1.3, _safe_float(v.get('ease'), 2.5))
            reps_val = max(0, _safe_int(v.get('reps'), 0))
            lapses_val = max(0, _safe_int(v.get('lapses'), 0))
            clean_entry: dict[str, Any] = {
                'interval': int(interval_val) if interval_val.is_integer() else round(interval_val, 2),
                'ease': round(ease_val, 2),
                'reps': reps_val,
                'lapses': lapses_val,
                'due': _CTRL_JUNK_RE.sub('', str(v.get('due') or '')).strip()[:32],
                'lastReviewed': _CTRL_JUNK_RE.sub('', str(v.get('lastReviewed') or '')).strip()[:32],
                'lastOutcome': _CTRL_JUNK_RE.sub('', str(v.get('lastOutcome') or '')).strip()[:16],
                'neededHelp': bool(v.get('neededHelp', False)),
                'skillId': _CTRL_JUNK_RE.sub('', str(v.get('skillId') or '')).strip()[:32],
            }
            cur = clean_tasks.get(tk)
            if cur is None:
                clean_tasks[tk] = clean_entry
            else:
                v_rank = (clean_entry['lastReviewed'], clean_entry['reps'], clean_entry['interval'])
                c_rank = (cur['lastReviewed'], cur['reps'], cur['interval'])
                if v_rank > c_rank:
                    clean_tasks[tk] = clean_entry
        s['taskSrs'] = clean_tasks

    if 'practiceDailyLimit' in s:
        lim = _safe_int(s['practiceDailyLimit'], 0)
        s['practiceDailyLimit'] = lim if lim in (0, 3, 5, 10) else 0

    _sanitize_non_finite_json(s)
    return s


def state_epoch(state: Any) -> int:
    """Возвращает максимальную эпоху сброса или отката ревизии для состояния."""
    if not isinstance(state, dict):
        return 0
    return max(_safe_int(state.get('resetEpoch'), 0), _safe_int(state.get('restoreEpoch'), 0))


def _merge_note_srs(base_map: Any, incoming_map: Any) -> dict[str, Any]:
    a = base_map if isinstance(base_map, dict) else {}
    b = incoming_map if isinstance(incoming_map, dict) else {}
    merged: dict[str, Any] = {}
    for k in list(dict.fromkeys(list(a.keys()) + list(b.keys()))):
        ea = a.get(k)
        eb = b.get(k)
        if isinstance(ea, dict) and isinstance(eb, dict):
            rev_a = str(ea.get('lastReview') or '')
            rev_b = str(eb.get('lastReview') or '')
            cnt_a = _safe_int(ea.get('reviewCount'), 0)
            cnt_b = _safe_int(eb.get('reviewCount'), 0)
            sig_a = _safe_int(ea.get('lastSignalAt'), 0)
            sig_b = _safe_int(eb.get('lastSignalAt'), 0)
            step_a = _safe_int(ea.get('step'), 0)
            step_b = _safe_int(eb.get('step'), 0)
            pick_b = rev_b > rev_a or (
                rev_b == rev_a
                and (cnt_b > cnt_a or (cnt_b == cnt_a and (sig_b > sig_a if sig_b != sig_a else step_b >= step_a)))
            )
            merged[k] = dict(eb if pick_b else ea)
        elif isinstance(eb, dict):
            merged[k] = dict(eb)
        elif isinstance(ea, dict):
            merged[k] = dict(ea)
    return merged


def _merge_lesson_drafts(base_map: Any, incoming_map: Any) -> dict[str, Any]:
    a = base_map if isinstance(base_map, dict) else {}
    b = incoming_map if isinstance(incoming_map, dict) else {}
    merged: dict[str, Any] = dict(a)
    for lid, db in b.items():
        da = merged.get(lid)
        if not isinstance(da, dict):
            merged[lid] = dict(db) if isinstance(db, dict) else db
        elif isinstance(db, dict):
            pick_b = _safe_int(db.get('updatedAt'), 0) >= _safe_int(da.get('updatedAt'), 0)
            comb = {**da, **(db if pick_b else da)}
            for ck in ('practiceCode', 'taskCode', 'practice2Code', 'task2Code', 'debugCode'):
                if db.get(ck) and (not da.get(ck) or pick_b):
                    comb[ck] = db[ck]
                elif da.get(ck):
                    comb[ck] = da[ck]
            merged[lid] = comb
    return merged


def _merge_timestamped_map(base_map: Any, incoming_map: Any) -> dict[str, Any]:
    a = base_map if isinstance(base_map, dict) else {}
    b = incoming_map if isinstance(incoming_map, dict) else {}
    merged: dict[str, Any] = dict(a)
    for k, nxt in b.items():
        prev = merged.get(k)
        if (
            not isinstance(prev, dict)
            or not isinstance(nxt, dict)
            or _safe_int(nxt.get('updatedAt'), 0) >= _safe_int(prev.get('updatedAt'), 0)
        ):
            merged[k] = nxt
    return merged


def merge_tech_interview_states(
    stored_ti: dict[str, Any] | None,
    incoming_ti: dict[str, Any] | None,
) -> dict[str, Any]:
    """Слияние состояния подготовки к техсобесу (паритет с mergeTechInterviewStates на фронте)."""
    a = stored_ti if isinstance(stored_ti, dict) else {}
    b = incoming_ti if isinstance(incoming_ti, dict) else {}
    if not a:
        return dict(b)
    if not b:
        return dict(a)
    b_newer = _safe_int(b.get('updatedAt'), 0) >= _safe_int(a.get('updatedAt'), 0)
    merged: dict[str, Any] = dict(b if b_newer else a)
    rev_a = _safe_int(a.get('theoryRev'), 0)
    rev_b = _safe_int(b.get('theoryRev'), 0)
    max_rev = max(rev_a, rev_b)
    use_a = rev_a == max_rev
    use_b = rev_b == max_rev
    merged['theoryRev'] = max_rev
    for field in ('completedStages', 'readNotes', 'readTheorySections'):
        out: dict[str, bool] = {}
        if use_a and isinstance(a.get(field), dict):
            for k, v in a[field].items():
                if v:
                    out[k] = True
        if use_b and isinstance(b.get(field), dict):
            for k, v in b[field].items():
                if v:
                    out[k] = True
        merged[field] = out
    read_steps: dict[str, bool] = {}
    if isinstance(a.get('readSteps'), dict):
        for k, v in a['readSteps'].items():
            if v and (use_a or ':theory:' not in str(k)):
                read_steps[k] = True
    if isinstance(b.get('readSteps'), dict):
        for k, v in b['readSteps'].items():
            if v and (use_b or ':theory:' not in str(k)):
                read_steps[k] = True
    merged['readSteps'] = read_steps
    xp_a = a.get('xpAwardedTheory')
    xp_b = b.get('xpAwardedTheory')
    merged['xpAwardedTheory'] = {
        **(xp_a if isinstance(xp_a, dict) else {}),
        **(xp_b if isinstance(xp_b, dict) else {}),
    }
    srs: dict[str, Any] = {}
    if isinstance(a.get('srs'), dict):
        srs.update({k: v for k, v in a['srs'].items() if use_a or not str(k).startswith('theory:')})
    if isinstance(b.get('srs'), dict):
        srs.update({k: v for k, v in b['srs'].items() if use_b or not str(k).startswith('theory:')})
    merged['srs'] = srs
    kc_a = a.get('knownCards')
    kc_b = b.get('knownCards')
    merged['knownCards'] = {
        **(kc_a if isinstance(kc_a, dict) else {}),
        **(kc_b if isinstance(kc_b, dict) else {}),
    }
    cr_a = a.get('cardRatings')
    cr_b = b.get('cardRatings')
    merged['cardRatings'] = {
        **(cr_a if isinstance(cr_a, dict) else {}),
        **(cr_b if isinstance(cr_b, dict) else {}),
    }
    merged['updatedAt'] = max(_safe_int(a.get('updatedAt'), 0), _safe_int(b.get('updatedAt'), 0))
    _sanitize_non_finite_json(merged)
    return merged


def merge_academy_states(
    stored_state: dict[str, Any] | None,
    incoming_state: dict[str, Any] | None,
) -> dict[str, Any]:
    """Глубокое монотонное слияние состояния прогресса между устройствами (с поддержкой resetEpoch/restoreEpoch)."""
    a = stored_state if isinstance(stored_state, dict) else {}
    b = incoming_state if isinstance(incoming_state, dict) else {}
    epoch_a = state_epoch(a)
    epoch_b = state_epoch(b)
    if epoch_b > epoch_a:
        return sanitize_academy_state(dict(b))
    if epoch_a > epoch_b:
        return sanitize_academy_state(dict(a))
    merged: dict[str, Any] = {**a, **b}
    if epoch_a > 0:
        merged['resetEpoch'] = max(_safe_int(a.get('resetEpoch'), 0), _safe_int(b.get('resetEpoch'), 0))
        merged['restoreEpoch'] = max(_safe_int(a.get('restoreEpoch'), 0), _safe_int(b.get('restoreEpoch'), 0))

    for num_key in ('xp', 'streak', 'bestStreak', 'streakFreezes', 'mockCompletedCount', 'diagScore', 'diagTotal'):
        if num_key in a or num_key in b:
            merged[num_key] = max(_safe_int(a.get(num_key), 0), _safe_int(b.get(num_key), 0))
    if 'bestStreak' in merged or 'streak' in merged:
        merged['bestStreak'] = max(_safe_int(merged.get('bestStreak'), 0), _safe_int(merged.get('streak'), 0))
    if 'diagCompleted' in a or 'diagCompleted' in b:
        merged['diagCompleted'] = bool(a.get('diagCompleted') or b.get('diagCompleted'))

    for key in _UNION_LIST_KEYS:
        if key in a or key in b:
            merged[key] = _unique_union_list(a.get(key), b.get(key))

    for key in _MAX_NUMERIC_MAP_KEYS:
        raw_a = a.get(key)
        raw_b = b.get(key)
        if isinstance(raw_a, dict) or isinstance(raw_b, dict):
            map_a: dict[str, Any] = raw_a if isinstance(raw_a, dict) else {}
            map_b: dict[str, Any] = raw_b if isinstance(raw_b, dict) else {}
            combined: dict[str, Any] = {**map_a, **map_b}
            for sub_key in set(map_a.keys()).intersection(map_b.keys()):
                val_a = _safe_float(map_a[sub_key], 0.0)
                val_b = _safe_float(map_b[sub_key], 0.0)
                best_val = max(val_a, val_b)
                combined[sub_key] = int(best_val) if best_val.is_integer() else best_val
            merged[key] = combined

    if isinstance(a.get('noteSrs'), dict) or isinstance(b.get('noteSrs'), dict):
        merged['noteSrs'] = _merge_note_srs(a.get('noteSrs'), b.get('noteSrs'))

    if isinstance(a.get('taskSrs'), dict) or isinstance(b.get('taskSrs'), dict):
        merged['taskSrs'] = _merge_srs_entries(a.get('taskSrs'), b.get('taskSrs'), 'reps')

    if 'practiceDailyLimit' in a or 'practiceDailyLimit' in b:
        b_newer = _safe_int(b.get('updatedAt')) >= _safe_int(a.get('updatedAt'))
        if b_newer and 'practiceDailyLimit' in b:
            merged['practiceDailyLimit'] = b['practiceDailyLimit']
        elif 'practiceDailyLimit' in a:
            merged['practiceDailyLimit'] = a['practiceDailyLimit']
        elif 'practiceDailyLimit' in b:
            merged['practiceDailyLimit'] = b['practiceDailyLimit']

    if isinstance(a.get('cardSrs'), dict) or isinstance(b.get('cardSrs'), dict):
        merged['cardSrs'] = _merge_srs_entries(a.get('cardSrs'), b.get('cardSrs'), 'reps')
        if not isinstance(merged.get('cardRatings'), dict):
            merged['cardRatings'] = {}
        for ck, srs_item in merged['cardSrs'].items():
            if isinstance(srs_item, dict):
                lg = _safe_float(srs_item.get('lastGrade'), 0.0)
                if lg > 0:
                    merged['cardRatings'][ck] = int(lg)

    for bool_key in ('completedNoteSteps', 'unlockedChunks'):
        raw_bool_a = a.get(bool_key)
        raw_bool_b = b.get(bool_key)
        if isinstance(raw_bool_a, dict) or isinstance(raw_bool_b, dict):
            bool_map_a: dict[str, Any] = raw_bool_a if isinstance(raw_bool_a, dict) else {}
            bool_map_b: dict[str, Any] = raw_bool_b if isinstance(raw_bool_b, dict) else {}
            merged_bool: dict[str, bool] = {}
            for src in (bool_map_a, bool_map_b):
                for bk, bv in src.items():
                    merged_bool[bk] = bool(merged_bool.get(bk) or bv)
            merged[bool_key] = merged_bool

    if isinstance(a.get('lessonDrafts'), dict) or isinstance(b.get('lessonDrafts'), dict):
        merged['lessonDrafts'] = _merge_lesson_drafts(a.get('lessonDrafts'), b.get('lessonDrafts'))

    for ts_field in ('readingPositions', 'unitTestDrafts'):
        if isinstance(a.get(ts_field), dict) or isinstance(b.get(ts_field), dict):
            merged[ts_field] = _merge_timestamped_map(a.get(ts_field), b.get(ts_field))

    for single_ts_field in ('diagDraft', 'cardsHubPos', 'practiceHubPos'):
        va = a.get(single_ts_field)
        vb = b.get(single_ts_field)
        if isinstance(va, dict) and isinstance(vb, dict):
            merged[single_ts_field] = vb if _safe_int(vb.get('updatedAt'), 0) >= _safe_int(va.get('updatedAt'), 0) else va
        elif va is not None or vb is not None:
            merged[single_ts_field] = vb if vb is not None else va

    for dict_union_key in ('starDrafts', 'celebratedEchelons'):
        da = a.get(dict_union_key)
        db = b.get(dict_union_key)
        if isinstance(da, dict) or isinstance(db, dict):
            merged[dict_union_key] = {
                **(da if isinstance(da, dict) else {}),
                **(db if isinstance(db, dict) else {}),
            }

    bugs_a = a.get('bugReports')
    bugs_b = b.get('bugReports')
    if isinstance(bugs_a, list) or isinstance(bugs_b, list):
        merged['bugReports'] = _sanitize_bug_reports(
            (bugs_a if isinstance(bugs_a, list) else []) + (bugs_b if isinstance(bugs_b, list) else [])
        )

    b_newer = _safe_int(b.get('updatedAt')) >= _safe_int(a.get('updatedAt'))

    # Версия схемы, лимиты и настройки дня
    if 'schemaVersion' in a or 'schemaVersion' in b:
        merged['schemaVersion'] = max(_safe_int(a.get('schemaVersion'), 1), _safe_int(b.get('schemaVersion'), 1))
    if 'dailyGoal' in a or 'dailyGoal' in b:
        merged['dailyGoal'] = max(_safe_int(a.get('dailyGoal'), 0), _safe_int(b.get('dailyGoal'), 0))
    if 'dailyXp' in a or 'dailyXp' in b:
        merged['dailyXp'] = max(_safe_int(a.get('dailyXp'), 0), _safe_int(b.get('dailyXp'), 0))
    if 'dayCutoffHour' in a or 'dayCutoffHour' in b:
        chosen_cutoff = b.get('dayCutoffHour') if b_newer and 'dayCutoffHour' in b else a.get('dayCutoffHour', b.get('dayCutoffHour'))
        merged['dayCutoffHour'] = max(0, min(23, _safe_int(chosen_cutoff, 4)))

    # Даты последнего визита / активности (лексикографически более свежая)
    for dt_key in ('lastVisit', 'lastActiveDate'):
        va_dt = a.get(dt_key)
        vb_dt = b.get(dt_key)
        if va_dt or vb_dt:
            sa_dt = str(va_dt) if isinstance(va_dt, str) else ''
            sb_dt = str(vb_dt) if isinstance(vb_dt, str) else ''
            if sa_dt and sb_dt:
                merged[dt_key] = sb_dt if sb_dt >= sa_dt else sa_dt
            else:
                merged[dt_key] = sb_dt or sa_dt or None

    # UI-предпочтения (выбираются от более свежего updatedAt)
    for pref_key in (
        'theme',
        'selectedEchelon',
        'unitSortMode',
        'pathViewMode',
        'pathNodeStyle',
        'dashAccordionOpen',
        'showHotkeyHints',
        'zenRailCollapsed',
        'srsIntensiveMode',
        'soundEnabled',
        'utShowExplanations',
        'utSkipStartModal',
    ):
        if pref_key in a or pref_key in b:
            if b_newer and pref_key in b and b[pref_key] is not None:
                merged[pref_key] = b[pref_key]
            elif pref_key in a and a[pref_key] is not None:
                merged[pref_key] = a[pref_key]
            elif pref_key in b and b[pref_key] is not None:
                merged[pref_key] = b[pref_key]

    if 'sandboxDraft' in a or 'sandboxDraft' in b:
        sa_dr = str(a.get('sandboxDraft') or '')
        sb_dr = str(b.get('sandboxDraft') or '')
        merged['sandboxDraft'] = (sb_dr if b_newer and sb_dr else (sa_dr or sb_dr))

    if 'lastRoute' in a or 'lastRoute' in b:
        ra = str(a.get('lastRoute') or '')
        rb = str(b.get('lastRoute') or '')
        if b_newer and rb and rb != '/':
            merged['lastRoute'] = rb
        elif ra and ra != '/':
            merged['lastRoute'] = ra
        else:
            merged['lastRoute'] = rb or '/'

    # Монотонные словари/коллекции прогресса
    if isinstance(a.get('completedLessonSteps'), dict) or isinstance(b.get('completedLessonSteps'), dict):
        cls_a: dict[str, Any] = a['completedLessonSteps'] if isinstance(a.get('completedLessonSteps'), dict) else {}
        cls_b: dict[str, Any] = b['completedLessonSteps'] if isinstance(b.get('completedLessonSteps'), dict) else {}
        merged_cls: dict[str, Any] = {**cls_a}
        for ck, cv in cls_b.items():
            if isinstance(cv, list) and isinstance(merged_cls.get(ck), list):
                merged_cls[ck] = _unique_union_list(merged_cls[ck], cv)
            elif cv:
                merged_cls[ck] = cv
        merged['completedLessonSteps'] = merged_cls

    if isinstance(a.get('activityLog'), list) or isinstance(b.get('activityLog'), list):
        merged['activityLog'] = _unique_union_list(a.get('activityLog'), b.get('activityLog'))

    for obj_key in ('cards', 'diag'):
        oa = a.get(obj_key)
        ob = b.get(obj_key)
        if isinstance(oa, dict) or isinstance(ob, dict):
            merged[obj_key] = (ob if b_newer and isinstance(ob, dict) else (oa if isinstance(oa, dict) else ob))

    # Удаление устаревших полей
    merged.pop('funnelPreset', None)
    merged.pop('stackBranch', None)

    merged['srsQueueResetAt'] = max(
        _safe_int(a.get('srsQueueResetAt')),
        _safe_int(b.get('srsQueueResetAt')),
        1796922700000,
    )

    # 17 полей HR-трека, расписания и флагов посева (паритет со state_merge.js)
    if 'srsSolvedResetAt' in a or 'srsSolvedResetAt' in b:
        merged['srsSolvedResetAt'] = max(_safe_int(a.get('srsSolvedResetAt'), 0), _safe_int(b.get('srsSolvedResetAt'), 0))
    for seed_key in ('stage1Unit11CardsSeeded', 'stage1Unit11TasksSeeded'):
        if seed_key in a or seed_key in b:
            merged[seed_key] = bool(a.get(seed_key) or b.get(seed_key))
    for hr_bool_key in ('hrReadNotes', 'hrXpAwardedNotes', 'hrReadNoteSections', 'hrKnownTerms', 'hrSolvedTasks'):
        raw_ha = a.get(hr_bool_key)
        raw_hb = b.get(hr_bool_key)
        if isinstance(raw_ha, dict) or isinstance(raw_hb, dict):
            ha_map: dict[str, Any] = raw_ha if isinstance(raw_ha, dict) else {}
            hb_map: dict[str, Any] = raw_hb if isinstance(raw_hb, dict) else {}
            merged_hbool: dict[str, bool] = {}
            for src in (ha_map, hb_map):
                for hk, hv in src.items():
                    merged_hbool[hk] = bool(merged_hbool.get(hk) or hv)
            merged[hr_bool_key] = merged_hbool
    for hr_num_key in ('hrNoteChunkPos', 'hrNoteSectionPos', 'hrTermRatings'):
        raw_na = a.get(hr_num_key)
        raw_nb = b.get(hr_num_key)
        if isinstance(raw_na, dict) or isinstance(raw_nb, dict):
            na_map: dict[str, Any] = raw_na if isinstance(raw_na, dict) else {}
            nb_map: dict[str, Any] = raw_nb if isinstance(raw_nb, dict) else {}
            combined_h: dict[str, Any] = {**na_map, **nb_map}
            for sub_key in set(na_map.keys()).intersection(nb_map.keys()):
                best_val = max(_safe_float(na_map[sub_key], 0.0), _safe_float(nb_map[sub_key], 0.0))
                combined_h[sub_key] = int(best_val) if best_val.is_integer() else best_val
            merged[hr_num_key] = combined_h
    if isinstance(a.get('hrQDrafts'), dict) or isinstance(b.get('hrQDrafts'), dict):
        qa: dict[str, Any] = a['hrQDrafts'] if isinstance(a.get('hrQDrafts'), dict) else {}
        qb: dict[str, Any] = b['hrQDrafts'] if isinstance(b.get('hrQDrafts'), dict) else {}
        merged['hrQDrafts'] = {**qa, **qb} if b_newer else {**qb, **qa}
    for hr_str_key in ('hrPitchGender', 'hrPitchDraft', 'hrPitchText'):
        if hr_str_key in a or hr_str_key in b:
            first_v = b.get(hr_str_key) if b_newer else a.get(hr_str_key)
            second_v = a.get(hr_str_key) if b_newer else b.get(hr_str_key)
            merged[hr_str_key] = first_v if first_v is not None else second_v
    for sched_key in ('hrScheduledEvents', 'scheduledEvents'):
        la = a.get(sched_key) if isinstance(a.get(sched_key), list) else None
        lb = b.get(sched_key) if isinstance(b.get(sched_key), list) else None
        if la is not None or lb is not None:
            merged[sched_key] = (lb if lb is not None else (la or [])) if b_newer else (la if la is not None else (lb or []))

    return sanitize_academy_state(merged)
