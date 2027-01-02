import math
import re
from typing import Any

MAX_JSON_DEPTH = 16
MAX_DICT_KEYS = 20_000
MAX_LIST_LEN = 20_000

_BUG_JUNK_RE = re.compile(r'[\ufffd\x00-\x08\x0b\x0c\x0e-\x1f]+')
_CTRL_JUNK_RE = re.compile(r'[\ufffd\x00-\x1f]+')
_DIGITS_RE = re.compile(r'\d+')
_PAIR_NUM_RE = re.compile(r'(\d+):(\d+)')
_CHUNK_KEY_RE = re.compile(r'^skill:.*?(\d+):(\d+):(\d+)$')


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
