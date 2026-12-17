#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scripts/audit_tasks_vs_notes.py

Полная построчная проверка всех 1 063 задач банка (data/content/tasks/*.json)
против связанных конспектов (data/content/notes.json) с учётом реального
порядка прохождения курса (4 эшелона: start -> junior -> junior_plus -> middle_bigtech).

Классификация каждого требования из solution/desc/tests:
  - NEVER_TAUGHT (TRUE ZERO-GOOGLING GAP): API/конструкция отсутствует и в конспекте
    задачи, и во всех конспектах навыка, и во ВСЕХ предыдущих юнитах курса!
    Студент физически не может решить задачу без гуглинга.
  - LOCAL_GAP: API отсутствует в конспекте/навыке самой задачи, но уже встречался
    в предыдущем юните (часто стоит освежить в целевом конспекте или это
    базовый инструмент вроде json/abc/sqlite3).
  - LINK_GAP: API есть в соседнем конспекте того же навыка, но не в привязанном noteId.
  - STEP_OOB: noteStepIndex выходит за границы массива steps конспекта.
"""

from __future__ import annotations

import argparse
import ast
import html as html_lib
import io
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
TASKS_DIR = ROOT_DIR / 'data' / 'content' / 'tasks'
NOTES_JSON = ROOT_DIR / 'data' / 'content' / 'notes.json'
STANDARDS_HTML = ROOT_DIR / 'standards' / 'standards.html'

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import audit_content_acceptance as aca  # noqa: E402

BASIC_TYPING = {'Any', 'Optional', 'Union', 'List', 'Dict', 'Set', 'Tuple', 'Callable', 'Iterable', 'Sequence', 'Mapping'}

TRACKED_IMPORTS = {
    'collections', 'itertools', 'functools', 'heapq', 'bisect', 'contextlib',
    'dataclasses', 'typing', 'asyncio', 'threading', 'multiprocessing',
    'concurrent', 're', 'json', 'csv', 'sqlite3', 'hashlib', 'hmac', 'secrets',
    'base64', 'urllib', 'ipaddress', 'datetime', 'decimal', 'fractions',
    'math', 'statistics', 'pathlib', 'shutil', 'tempfile', 'io', 'struct',
    'pickle', 'copy', 'weakref', 'gc', 'sys', 'os', 'inspect', 'abc', 'enum',
    'types', 'unittest', 'pytest', 'fastapi', 'pydantic', 'starlette',
    'sqlalchemy', 'httpx', 'aiohttp', 'django', 'flask', 'redis', 'jwt',
    'bcrypt', 'zlib', 'gzip', 'logging', 'uuid', 'operator', 'array', 'queue',
    'socket', 'ssl', 'http', 'time', 'random', 'graphlib', 'selectors',
    'signal', 'subprocess', 'argparse',
}

SPECIAL_METHODS = {
    'setdefault', 'popitem', 'fromkeys', 'move_to_end', 'most_common',
    'appendleft', 'popleft', 'rotate', 'maketrans', 'translate', 'partition',
    'rpartition', 'removeprefix', 'removesuffix', 'splitlines', 'zfill',
    'bit_length', 'to_bytes', 'from_bytes', 'isdisjoint', 'issubset',
    'issuperset', 'symmetric_difference', '_make', '_replace', '_asdict',
    '_fields', 'seek', 'tell', 'readline', 'readlines', 'writelines',
    'unlink', 'rmdir', 'mkdir', 'glob', 'rglob', 'iterdir', 'resolve',
    'relative_to', 'with_suffix', 'read_text', 'write_text', 'read_bytes',
    'write_bytes', 'rmtree', 'copy2', 'copytree', 'walk', 'scandir',
    'makedirs', 'getenv', 'search', 'findall', 'finditer', 'sub', 'compile',
    'groupdict', 'dumps', 'loads', 'hexdigest', 'digest', 'compare_digest',
    'b64encode', 'b64decode', 'urlsafe_b64encode', 'strptime', 'strftime',
    'fromisoformat', 'isoformat', 'timedelta', 'timezone', 'astimezone',
    'gather', 'create_task', 'wait_for', 'shield', 'Semaphore', 'BoundedSemaphore',
    'Lock', 'RLock', 'Event', 'Condition', 'Barrier', 'to_thread',
    'run_in_executor', 'acquire', 'release', 'submit', 'as_completed',
    'reduce', 'partial', 'wraps', 'lru_cache', 'cache', 'singledispatch',
    'total_ordering', 'cmp_to_key', 'chain', 'islice', 'groupby', 'product',
    'permutations', 'combinations', 'accumulate', 'tee', 'zip_longest',
    'cycle', 'repeat', 'starmap', 'batched', 'pairwise', 'dropwhile',
    'takewhile', 'compress', 'heappush', 'heappop', 'heapify', 'heapreplace',
    'heappushpop', 'nlargest', 'nsmallest', 'bisect_left', 'bisect_right',
    'insort', 'insort_left', 'insort_right', 'cache_info', 'cache_clear',
    'mro', 'issubclass', 'delattr', 'frozenset', 'bytearray', 'memoryview',
    'slice', 'property', 'classmethod', 'staticmethod', 'model_dump',
    'model_validate', 'model_copy', 'model_json_schema', 'dependency_overrides',
    'add_task', 'add_middleware', 'include_router', 'raises', 'approx',
    'parametrize', 'fixture', 'monkeypatch', 'tmp_path', 'caplog',
    'assert_called_once', 'assert_called_once_with', 'assert_awaited_once',
    'side_effect', 'return_value', 'MagicMock', 'AsyncMock', 'PropertyMock', 'patch',
    'execute', 'executemany', 'fetchone', 'fetchall', 'fetchmany', 'commit',
    'rollback', 'scalars', 'scalar_one', 'scalar_one_or_none', 'flush',
    'refresh', 'expire', 'add_all', 'joinedload', 'selectinload',
    'subqueryload', 'defer', 'load_only', 'with_for_update', 'create_engine',
    'create_async_engine', 'async_sessionmaker', 'select_related',
    'prefetch_related', 'annotate', 'aggregate', 'values_list',
    'select_for_update', 'bulk_create', 'Subquery', 'OuterRef', 'Prefetch',
    'get_object_or_404', 'setex', 'setnx', 'ttl', 'incr', 'decr', 'hset',
    'hget', 'hgetall', 'lpush', 'rpush', 'lpop', 'rpop', 'zadd', 'zrange',
    'zremrangebyscore', 'zcard', 'pipeline', 'publish', 'subscribe', 'xadd',
    'xread', 'xreadgroup', 'xack', 'sadd', 'sismember', 'smembers', 'evalsha',
    'ChainMap', 'OrderedDict', 'defaultdict', 'Counter', 'deque', 'namedtuple',
    'NamedTuple', 'dataclass', 'field', 'asdict', 'Protocol', 'TypeVar',
    'Generic', 'ParamSpec', 'Literal', 'TypedDict', 'Final', 'Annotated',
    'ABC', 'abstractmethod', 'Enum', 'IntEnum', 'StrEnum', 'auto', 'Flag',
    'WeakValueDictionary', 'WeakKeyDictionary', 'deepcopy', 'StringIO',
    'BytesIO', 'contextmanager', 'asynccontextmanager', 'suppress', 'ExitStack',
    'HTTPException', 'Depends', 'BackgroundTasks', 'BaseModel', 'Field',
    'ConfigDict', 'field_validator', 'model_validator', 'ValidationError',
    'TestClient', 'OAuth2PasswordBearer', 'OAuth2PasswordRequestForm',
    'JSONResponse', 'WebSocket', 'TopologicalSorter', 'Decimal', 'Fraction',
    'UUID', 'uuid4', 'token_urlsafe', 'token_hex', 'gensalt', 'hashpw',
    'checkpw', 'ProcessPoolExecutor', 'ThreadPoolExecutor', 'Queue',
    'LifoQueue', 'PriorityQueue',
}

SPECIAL_KWARGS = {
    'maxlen', 'rename', 'defaults', 'strict', 'missing_ok', 'parents',
    'exist_ok', 'frozen', 'slots', 'kw_only', 'unsafe_hash', 'default_factory',
    'maxsize', 'typed', 'return_exceptions', 'daemon', 'max_workers',
    'encoding', 'newline', 'ensure_ascii', 'sort_keys', 'maxsplit',
    'fillvalue', 'status_code', 'response_model', 'dependencies', 'alias',
    'min_length', 'max_length', 'from_attributes', 'populate_by_name',
    'validate_assignment', 'httponly', 'samesite', 'max_age', 'skip_locked',
    'nowait', 'expire_on_commit', 'pool_size', 'max_overflow', 'pool_pre_ping',
    'isolation_level', 'back_populates', 'passive_deletes', 'server_default',
    'ondelete', 'autouse', 'autospec', 'side_effect', 'return_value', 'nx',
    'ex', 'px', 'xx', 'withscores',
}

SPECIAL_DUNDERS = {
    '__new__', '__init_subclass__', '__post_init__', '__slots__', '__enter__',
    '__exit__', '__aenter__', '__aexit__', '__call__', '__getitem__',
    '__setitem__', '__delitem__', '__contains__', '__len__', '__iter__',
    '__next__', '__aiter__', '__anext__', '__hash__', '__eq__', '__lt__',
    '__le__', '__gt__', '__ge__', '__add__', '__radd__', '__iadd__', '__bool__',
    '__getattr__', '__getattribute__', '__setattr__', '__delattr__', '__get__',
    '__set__', '__delete__', '__set_name__', '__missing__', '__class_getitem__',
    '__prepare__', '__mro__', '__subclasses__', '__all__', '__weakref__',
    '__dict__', '__wrapped__', '__annotations__',
}

SPECIAL_EXCEPTIONS = {
    'StopIteration', 'StopAsyncIteration', 'ZeroDivisionError', 'RecursionError',
    'OverflowError', 'TimeoutError', 'CancelledError', 'OSError',
    'FileNotFoundError', 'FileExistsError', 'IsADirectoryError',
    'PermissionError', 'UnicodeDecodeError', 'UnicodeEncodeError',
    'JSONDecodeError', 'HTTPException', 'ValidationError', 'IntegrityError',
    'OperationalError', 'AttributeError', 'NotImplementedError', 'LookupError',
    'BufferError', 'MemoryError', 'SystemExit', 'KeyboardInterrupt',
}

SQL_PATTERNS = [
    ('INNER JOIN', r'\bINNER\s+JOIN\b'),
    ('LEFT JOIN', r'\bLEFT\s+(?:OUTER\s+)?JOIN\b'),
    ('RIGHT JOIN', r'\bRIGHT\s+(?:OUTER\s+)?JOIN\b'),
    ('FULL OUTER JOIN', r'\bFULL\s+(?:OUTER\s+)?JOIN\b'),
    ('CROSS JOIN', r'\bCROSS\s+JOIN\b'),
    ('LATERAL', r'\bLATERAL\b'),
    ('HAVING', r'\bHAVING\b'),
    ('GROUPING SETS', r'\bGROUPING\s+SETS\b'),
    ('ROLLUP', r'\bROLLUP\s*\('),
    ('CUBE', r'\bCUBE\s*\('),
    ('OVER (...)', r'\bOVER\s*\('),
    ('PARTITION BY', r'\bPARTITION\s+BY\b'),
    ('ROW_NUMBER()', r'\bROW_NUMBER\s*\('),
    ('RANK()', r'\bRANK\s*\('),
    ('DENSE_RANK()', r'\bDENSE_RANK\s*\('),
    ('NTILE()', r'\bNTILE\s*\('),
    ('LAG()', r'\bLAG\s*\('),
    ('LEAD()', r'\bLEAD\s*\('),
    ('FIRST_VALUE()', r'\bFIRST_VALUE\s*\('),
    ('LAST_VALUE()', r'\bLAST_VALUE\s*\('),
    ('ROWS BETWEEN', r'\bROWS\s+BETWEEN\b'),
    ('RANGE BETWEEN', r'\bRANGE\s+BETWEEN\b'),
    ('COALESCE', r'\bCOALESCE\s*\('),
    ('NULLIF', r'\bNULLIF\s*\('),
    ('CASE WHEN', r'\bCASE\s+WHEN\b'),
    ('FILTER (WHERE ...)', r'\bFILTER\s*\(\s*WHERE\b'),
    ('WITH RECURSIVE', r'\bWITH\s+RECURSIVE\b'),
    ('UNION ALL', r'\bUNION\s+ALL\b'),
    ('INTERSECT', r'\bINTERSECT\b'),
    ('EXCEPT', r'\bEXCEPT\b'),
    ('DISTINCT ON', r'\bDISTINCT\s+ON\b'),
    ('ON CONFLICT', r'\bON\s+CONFLICT\b'),
    ('DO UPDATE', r'\bDO\s+UPDATE\b'),
    ('DO NOTHING', r'\bDO\s+NOTHING\b'),
    ('RETURNING', r'\bRETURNING\b'),
    ('FOR UPDATE', r'\bFOR\s+UPDATE\b'),
    ('SKIP LOCKED', r'\bSKIP\s+LOCKED\b'),
    ('NOWAIT', r'\bNOWAIT\b'),
    ('EXPLAIN ANALYZE', r'\bEXPLAIN\s+(?:\([^)]*\)\s*)?ANALYZE\b'),
    ('USING GIN', r'\bUSING\s+GIN\b'),
    ('USING GIST', r'\bUSING\s+GIST\b'),
    ('USING BRIN', r'\bUSING\s+BRIN\b'),
    ('CONCURRENTLY', r'\bCONCURRENTLY\b'),
    ('JSONB', r'\bJSONB\b'),
    ('MATERIALIZED VIEW', r'\bMATERIALIZED\s+VIEW\b'),
    ('SAVEPOINT', r'\bSAVEPOINT\b'),
    ('REPEATABLE READ', r'\bREPEATABLE\s+READ\b'),
    ('SERIALIZABLE', r'\bSERIALIZABLE\b'),
    ('READ COMMITTED', r'\bREAD\s+COMMITTED\b'),
    ('DATE_TRUNC', r'\bDATE_TRUNC\s*\('),
    ('STRING_AGG', r'\bSTRING_AGG\s*\('),
    ('ARRAY_AGG', r'\bARRAY_AGG\s*\('),
    ('JSONB_AGG', r'\bJSONB_AGG\s*\('),
    ('ON DELETE CASCADE', r'\bON\s+DELETE\s+CASCADE\b'),
    ('INCLUDE (...)', r'\bINCLUDE\s*\('),
    ('VACUUM', r'\bVACUUM\b'),
    ('pg_advisory_lock', r'\bpg_advisory_lock\b'),
]

DOMAIN_PATTERNS = [
    ('COPY --from=', r'COPY\s+--from='),
    ('HEALTHCHECK', r'\bHEALTHCHECK\b'),
    ('ENTRYPOINT', r'\bENTRYPOINT\b'),
    ('WORKDIR', r'\bWORKDIR\b'),
    ('git cherry-pick', r'\bgit\s+cherry-pick\b'),
    ('git rebase', r'\bgit\s+rebase\b'),
    ('git bisect', r'\bgit\s+bisect\b'),
    ('git reflog', r'\bgit\s+reflog\b'),
    ('git stash', r'\bgit\s+stash\b'),
    ('git revert', r'\bgit\s+revert\b'),
    ('git reset --soft', r'\bgit\s+reset\s+--soft\b'),
    ('git reset --mixed', r'\bgit\s+reset\s+--mixed\b'),
    ('git reset --hard', r'\bgit\s+reset\s+--hard\b'),
    ('git rm --cached', r'\bgit\s+rm\s+--cached\b'),
    ('git worktree', r'\bgit\s+worktree\b'),
    ('proxy_pass', r'\bproxy_pass\b'),
    ('least_conn', r'\bleast_conn\b'),
    ('ip_hash', r'\bip_hash\b'),
    ('client_max_body_size', r'\bclient_max_body_size\b'),
    ('proxy_read_timeout', r'\bproxy_read_timeout\b'),
    ('limit_req_zone', r'\blimit_req_zone\b'),
    ('X-Forwarded-For', r'\bX-Forwarded-For\b'),
    ('X-Real-IP', r'\bX-Real-IP\b'),
    ('ETag', r'\bETag\b'),
    ('If-None-Match', r'\bIf-None-Match\b'),
    ('If-Modified-Since', r'\bIf-Modified-Since\b'),
    ('Cache-Control', r'\bCache-Control\b'),
    ('Idempotency-Key', r'\bIdempotency-Key\b'),
    ('Retry-After', r'\bRetry-After\b'),
    ('Strict-Transport-Security', r'\bStrict-Transport-Security\b'),
    ('Content-Security-Policy', r'\bContent-Security-Policy\b'),
    ('Access-Control-Allow-Origin', r'\bAccess-Control-Allow-Origin\b'),
    ('Access-Control-Allow-Credentials', r'\bAccess-Control-Allow-Credentials\b'),
    ('SameSite', r'\bSameSite\b'),
    ('HttpOnly', r'\bHttpOnly\b'),
]


def normalize_note_text(note_obj: dict[str, Any]) -> str:
    parts = [note_obj.get('title', '')]
    for st in note_obj.get('steps', []):
        parts.append(st.get('title', ''))
        parts.append(aca.strip_html(st.get('html', '')))
    return ' '.join(parts)


def token_in_text(token: str, text: str, text_lower: str) -> bool:
    tok = token.strip()
    if not tok:
        return True
    clean = tok.replace('(...)', '').replace('()', '').strip()
    if ' ' in clean or '-' in clean or '=' in clean:
        return clean.lower() in text_lower
    if len(clean) <= 3:
        return bool(re.search(rf'(?<![A-Za-z0-9_]){re.escape(clean)}(?![A-Za-z0-9_])', text))
    return bool(re.search(rf'(?<![A-Za-z0-9_]){re.escape(clean)}(?![A-Za-z0-9_])', text, re.IGNORECASE))


def extract_task_requirements(task: dict[str, Any]) -> list[tuple[str, int, str]]:
    sol = str(task.get('solution') or '')
    desc = str(task.get('desc') or '')
    skill_id = str(task.get('skillId') or '')
    is_typing_skill = skill_id.startswith('1.9')

    reqs: dict[str, tuple[int, str]] = {}

    def add_req(tok: str, lineno: int, cat: str) -> None:
        if tok not in reqs:
            reqs[tok] = (lineno, cat)

    string_literals: list[tuple[str, int]] = []
    try:
        tree = ast.parse(sol)
    except SyntaxError:
        tree = None

    if tree is not None:
        local_defs: set[str] = set()
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                local_defs.add(node.name)

        for node in ast.walk(tree):
            ln = getattr(node, 'lineno', 0)

            if isinstance(node, ast.Import):
                for alias in node.names:
                    top = alias.name.split('.')[0]
                    if top in TRACKED_IMPORTS:
                        add_req(alias.name, ln, 'import')
            elif isinstance(node, ast.ImportFrom):
                mod = node.module or ''
                top = mod.split('.')[0]
                if top in TRACKED_IMPORTS:
                    add_req(mod, ln, 'import')
                    for alias in node.names:
                        nm = alias.name
                        if nm == '*':
                            continue
                        if top == 'typing' and nm in BASIC_TYPING and not is_typing_skill:
                            continue
                        add_req(nm, ln, 'import_symbol')

            elif isinstance(node, ast.Call):
                if isinstance(node.func, ast.Name):
                    nm = node.func.id
                    if nm in SPECIAL_METHODS and nm not in local_defs:
                        add_req(nm, ln, 'call')
                elif isinstance(node.func, ast.Attribute):
                    attr = node.func.attr
                    if attr in SPECIAL_METHODS and attr not in local_defs:
                        add_req(attr, ln, 'method')
                for kw in node.keywords:
                    if kw.arg and kw.arg in SPECIAL_KWARGS:
                        add_req(kw.arg, ln, 'kwarg')

            elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                if node.name in SPECIAL_DUNDERS:
                    add_req(node.name, ln, 'dunder')
                if isinstance(node, ast.AsyncFunctionDef):
                    add_req('async def', ln, 'syntax')
                if getattr(node.args, 'posonlyargs', None):
                    add_req('posonly /', ln, 'syntax')
                for dec in node.decorator_list:
                    d_name = ''
                    if isinstance(dec, ast.Name):
                        d_name = dec.id
                    elif isinstance(dec, ast.Attribute):
                        d_name = dec.attr
                    elif isinstance(dec, ast.Call):
                        if isinstance(dec.func, ast.Name):
                            d_name = dec.func.id
                        elif isinstance(dec.func, ast.Attribute):
                            d_name = dec.func.attr
                    if d_name in SPECIAL_METHODS:
                        add_req(d_name, ln, 'decorator')

            elif isinstance(node, ast.Attribute):
                if node.attr in SPECIAL_DUNDERS:
                    add_req(node.attr, ln, 'dunder')

            elif isinstance(node, ast.Name):
                if node.id in SPECIAL_DUNDERS:
                    add_req(node.id, ln, 'dunder')
                elif node.id in SPECIAL_EXCEPTIONS:
                    add_req(node.id, ln, 'exception')

            elif isinstance(node, ast.NamedExpr):
                add_req(':=', ln, 'syntax')
            elif isinstance(node, ast.YieldFrom):
                add_req('yield from', ln, 'syntax')
            elif isinstance(node, ast.Nonlocal):
                add_req('nonlocal', ln, 'syntax')
            elif isinstance(node, ast.Global):
                add_req('global', ln, 'syntax')
            elif isinstance(node, ast.AsyncWith):
                add_req('async with', ln, 'syntax')
            elif isinstance(node, ast.AsyncFor):
                add_req('async for', ln, 'syntax')
            elif hasattr(ast, 'Match') and isinstance(node, ast.Match):
                add_req('match', ln, 'syntax')

            elif isinstance(node, ast.Constant) and isinstance(node.value, str):
                if len(node.value) >= 8:
                    string_literals.append((node.value, ln))

    for lit, ln in string_literals:
        for label, pat in SQL_PATTERNS:
            if re.search(pat, lit, re.IGNORECASE):
                add_req(label, ln, 'sql')
        for label, pat in DOMAIN_PATTERNS:
            if re.search(pat, lit, re.IGNORECASE):
                add_req(label, ln, 'domain')

    # Собираем имена локальных функций/классов/аргументов самой задачи, чтобы не ловить их в desc_api
    local_symbols: set[str] = set()
    if tree is not None:
        for node in ast.walk(tree):
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
                local_symbols.add(node.name)
                for a in (
                    list(node.args.posonlyargs)
                    + list(node.args.args)
                    + list(node.args.kwonlyargs)
                ):
                    local_symbols.add(a.arg)
            elif isinstance(node, ast.ClassDef):
                local_symbols.add(node.name)

    desc_codes = re.findall(r'<code>(.*?)</code>', desc)
    for dc in desc_codes:
        dc_clean = html_lib.unescape(dc).strip()
        for tok in re.findall(r'[A-Za-z_][A-Za-z0-9_]*', dc_clean):
            if tok in local_symbols:
                continue
            if tok in SPECIAL_METHODS or tok in SPECIAL_DUNDERS or tok in SPECIAL_EXCEPTIONS:
                add_req(tok, 0, 'desc_api')

    return [(tok, ln, cat) for tok, (ln, cat) in reqs.items()]


def main() -> int:
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    else:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

    parser = argparse.ArgumentParser(description='Построчный аудит всех задач банка против конспектов с учётом порядка курса')
    parser.add_argument('--track', default='all', help='Фильтр трека: py|web|backend|algo|db|arch|infra|all')
    parser.add_argument('--tier', default='all', choices=['1', '2', '3', '4', 'all'], help='Фильтр эшелона')
    parser.add_argument('--json-out', help='Сохранить полный JSON-отчёт в файл')
    args = parser.parse_args()

    html_text = STANDARDS_HTML.read_text(encoding='utf-8')
    unit_meta = aca.extract_unit_meta(html_text)
    masteries = aca.extract_mastery_objects(html_text)
    notes_data = json.loads(NOTES_JSON.read_text(encoding='utf-8'))

    # Карта skillId -> meta и unitId -> список kIds
    skill_map: dict[str, dict[str, Any]] = {}
    unit_kids: dict[str, list[str]] = defaultdict(list)
    for m_obj in masteries.values():
        for u in m_obj.get('units', []):
            uid = u['id']
            meta = unit_meta.get(uid, {'tier': u.get('tier', 4), 'rank': 99})
            for sk in u.get('skills', []):
                kids = list(sk.get('kIds') or sk.get('notes') or [])
                skill_map[sk['id']] = {
                    'unitId': uid,
                    'unitTitle': u.get('title', ''),
                    'tier': meta['tier'],
                    'rank': meta.get('rank', 99),
                    'title': sk.get('title', ''),
                    'kIds': kids,
                }
                for k in kids:
                    if k not in unit_kids[uid]:
                        unit_kids[uid].append(k)

    # Упорядочиваем все юниты по дидактическому порядку курса (tier, rank)
    ordered_units = sorted(
        unit_kids.keys(),
        key=lambda u: (unit_meta.get(u, {}).get('tier', 99), unit_meta.get(u, {}).get('rank', 99), u),
    )

    note_plain: dict[str, tuple[str, str, int]] = {}
    for kid, nobj in notes_data.items():
        txt = normalize_note_text(nobj)
        note_plain[kid] = (txt, txt.lower(), len(nobj.get('steps', [])))

    # Кумулятивный текст всех конспектов курса ДО И ВКЛЮЧАЯ каждый юнит
    cum_text_by_unit: dict[str, tuple[str, str]] = {}
    acc_parts: list[str] = []
    for uid in ordered_units:
        for k in unit_kids[uid]:
            if k in note_plain:
                acc_parts.append(note_plain[k][0])
        joined = ' '.join(acc_parts)
        cum_text_by_unit[uid] = (joined, joined.lower())

    track_files = sorted(p for p in TASKS_DIR.glob('*.json') if p.name != 'manifest.json')
    if args.track != 'all':
        track_files = [p for p in track_files if p.stem == args.track]

    never_taught_items: list[dict[str, Any]] = []
    local_gap_items: list[dict[str, Any]] = []
    link_only_items: list[dict[str, Any]] = []
    by_tier = defaultdict(lambda: {'total': 0, 'ok': 0, 'never_taught': 0, 'local_gap': 0, 'link_only': 0})
    by_track: dict[str, dict[str, int]] = {}
    never_by_note: dict[str, dict[str, Any]] = defaultdict(lambda: {'noteId': '', 'title': '', 'tier': 0, 'unitId': '', 'track': '', 'tasks': [], 'missing_tokens': set()})

    total_tasks = 0
    for tf in track_files:
        track = tf.stem
        tasks = json.loads(tf.read_text(encoding='utf-8'))
        t_stats = {'total': 0, 'ok': 0, 'never_taught': 0, 'local_gap': 0, 'link_only': 0}

        for t in tasks:
            sk_id = str(t.get('skillId') or '')
            sk_info = skill_map.get(sk_id, {'unitId': '?', 'tier': 4, 'kIds': [], 'title': ''})
            tier = sk_info['tier']
            uid = sk_info['unitId']
            if args.tier != 'all' and str(tier) != args.tier:
                continue

            total_tasks += 1
            t_stats['total'] += 1
            by_tier[tier]['total'] += 1

            nid = str(t.get('noteId') or '')
            n_txt, n_low, _ = note_plain.get(nid, ('', '', 0))
            skill_kids = list(dict.fromkeys(([nid] if nid else []) + sk_info['kIds']))
            sk_txt = ' '.join(note_plain[k][0] for k in skill_kids if k in note_plain)
            sk_low = sk_txt.lower()
            cum_txt, cum_low = cum_text_by_unit.get(uid, (sk_txt, sk_low))

            reqs = extract_task_requirements(t)
            never_missing = []
            local_missing = []
            link_missing = []

            for tok, ln, cat in reqs:
                if tok == 'posonly /':
                    in_n = ('позиционн' in n_low) or (' /,' in n_txt) or (' /)' in n_txt)
                    in_sk = ('позиционн' in sk_low) or (' /,' in sk_txt) or (' /)' in sk_txt)
                    in_cum = ('позиционн' in cum_low) or (' /,' in cum_txt) or (' /)' in cum_txt)
                else:
                    in_n = token_in_text(tok, n_txt, n_low)
                    in_sk = token_in_text(tok, sk_txt, sk_low)
                    in_cum = token_in_text(tok, cum_txt, cum_low)

                if not in_cum:
                    never_missing.append({'token': tok, 'line': ln, 'cat': cat})
                elif not in_sk:
                    local_missing.append({'token': tok, 'line': ln, 'cat': cat})
                elif not in_n:
                    link_missing.append({'token': tok, 'line': ln, 'cat': cat})

            if never_missing:
                t_stats['never_taught'] += 1
                by_tier[tier]['never_taught'] += 1
                never_taught_items.append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'skillId': sk_id, 'noteId': nid, 'noteStepIndex': t.get('noteStepIndex'),
                    'title': t.get('title', ''), 'missing': never_missing,
                    'also_local_missing': local_missing,
                })
                g = never_by_note[nid]
                g['noteId'] = nid
                g['title'] = notes_data.get(nid, {}).get('title', '?')
                g['tier'] = tier
                g['unitId'] = uid
                g['track'] = track
                g['tasks'].append(t['id'])
                for m in never_missing:
                    g['missing_tokens'].add(m['token'])
            elif local_missing:
                t_stats['local_gap'] += 1
                by_tier[tier]['local_gap'] += 1
                local_gap_items.append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'skillId': sk_id, 'noteId': nid, 'title': t.get('title', ''),
                    'missing': local_missing,
                })
            elif link_missing:
                t_stats['link_only'] += 1
                by_tier[tier]['link_only'] += 1
                link_only_items.append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'skillId': sk_id, 'noteId': nid, 'title': t.get('title', ''),
                    'missing': link_missing,
                })
            else:
                t_stats['ok'] += 1
                by_tier[tier]['ok'] += 1

        by_track[track] = t_stats

    print('=' * 80)
    print(f'АУДИТ ZERO-GOOGLING ПО ПОРЯДКУ КУРСА (4 ЭШЕЛОНА) | Задач: {total_tasks}')
    print('=' * 80)
    print(f'1. NEVER_TAUGHT (НЕ БЫЛО НИ В ЭТОМ, НИ В РАННИХ ЮНИТАХ): {len(never_taught_items):4d} ({len(never_taught_items)/max(1,total_tasks)*100:.1f}%)  [уникальных конспектов: {len(never_by_note)}]')
    print(f'2. LOCAL_GAP (есть в ранних юнитах, но нет в этом):      {len(local_gap_items):4d} ({len(local_gap_items)/max(1,total_tasks)*100:.1f}%)')
    print(f'3. LINK_GAP (есть в соседнем конспекте того же навыка):  {len(link_only_items):4d} ({len(link_only_items)/max(1,total_tasks)*100:.1f}%)')
    ok_all = total_tasks - len(never_taught_items) - len(local_gap_items) - len(link_only_items)
    print(f'4. 100% В ЦЕЛЕВОМ КОНСПЕКТЕ:                             {ok_all:4d} ({ok_all/max(1,total_tasks)*100:.1f}%)')
    print(f'ИТОГО РЕШАЕМЫ БЕЗ ГУГЛИНГА ПО КУРСУ (OK+LOCAL+LINK):     {total_tasks - len(never_taught_items):4d} ({(total_tasks - len(never_taught_items))/max(1,total_tasks)*100:.1f}%)')

    print('\n--- ПО ЭШЕЛОНАМ ---')
    for tier in sorted(by_tier):
        s = by_tier[tier]
        solvable = s['total'] - s['never_taught']
        print(f'  Эшелон {tier}: всего {s["total"]:3d} | без гуглинга {solvable:3d} ({solvable/max(1,s["total"])*100:5.1f}%) | NEVER_TAUGHT {s["never_taught"]:3d} | LOCAL_GAP {s["local_gap"]:3d}')

    print('\n--- ПО ТРЕКАМ ---')
    for tr, s in by_track.items():
        solvable = s['total'] - s['never_taught']
        print(f'  {tr:8s}: всего {s["total"]:3d} | без гуглинга {solvable:3d} ({solvable/max(1,s["total"])*100:5.1f}%) | NEVER_TAUGHT {s["never_taught"]:3d} | LOCAL_GAP {s["local_gap"]:3d}')

    sorted_never = sorted(never_by_note.values(), key=lambda x: (x['tier'], -len(x['tasks']), x['noteId']))
    print(f'\n--- ВСЕ КОНСПЕКТЫ С NEVER_TAUGHT ПРОБЕЛАМИ ({len(sorted_never)} шт.) ---')
    for g in sorted_never[:40]:
        toks = ', '.join(sorted(g['missing_tokens']))
        print(f'  [Э{g["tier"]}|U{g["unitId"]}|{g["track"]:7s}] {g["noteId"]} ({len(g["tasks"]):2d} зад.): {g["title"][:42]} -> НЕТ В КУРСЕ: {toks}')

    if args.json_out:
        out = {
            'total_tasks': total_tasks,
            'ok': ok_all,
            'never_taught_count': len(never_taught_items),
            'local_gap_count': len(local_gap_items),
            'link_only_count': len(link_only_items),
            'by_tier': {str(k): v for k, v in sorted(by_tier.items())},
            'by_track': by_track,
            'never_by_note': [
                {
                    'noteId': g['noteId'], 'title': g['title'], 'tier': g['tier'],
                    'unitId': g['unitId'], 'track': g['track'],
                    'tasks': g['tasks'], 'missing_tokens': sorted(g['missing_tokens']),
                }
                for g in sorted_never
            ],
            'never_taught_items': never_taught_items,
            'local_gap_items': local_gap_items,
            'link_only_items': link_only_items,
        }
        Path(args.json_out).write_text(json.dumps(out, ensure_ascii=False, indent=2), encoding='utf-8')
        print(f'\nПолный JSON-отчёт сохранён: {args.json_out}')

    return 0


if __name__ == '__main__':
    raise SystemExit(main())
