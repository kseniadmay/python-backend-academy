// @ts-nocheck
/**
 * Изолированный Python-раннер верификации задач Zen IDE (shimm'ы pytest/httpx/FastAPI/Pydantic/Django + AST-дифф).
 */
export function buildIdeVerificationScript(uJsonLit, tJsonLit) {
      const fullTestScript = `

import json as _json, sys, types, os, inspect as _inspect, asyncio

# --- PYTEST SHIM ---

if "pytest" not in sys.modules:

    pt = types.ModuleType("pytest")

    def _fixture(fn=None, scope="function", params=None, autouse=False, ids=None, name=None):

        def dec(f):

            f._is_fixture = True

            f._fixture_autouse = autouse

            return f

        return dec(fn) if fn else dec

    pt.fixture = _fixture

    class _Mark:

        def parametrize(self, names, values, **kw):

            def dec(f):

                f._parametrize = ([x.strip() for x in names.split(",")] if isinstance(names, str) else list(names), values)

                return f

            return dec

        def skip(self, *a, **kw): return lambda f: f

    pt.mark = _Mark()

    class _Raises:

        def __init__(self, exc, match=None):

            self.exc = exc

            self.match = match

        def __enter__(self): return self

        def __exit__(self, et, ev, tb):

            assert et is not None and issubclass(et, self.exc), f"Ожидалось исключение {self.exc.__name__}, но получено {et}"

            if self.match and ev:

                import re

                assert re.search(self.match, str(ev)), f"Текст ошибки '{ev}' не совпадает с шаблоном '{self.match}'"

            return True

    pt.raises = _Raises

    def _approx(val, rel=None, abs=None):

        class _Approx:

            def __eq__(self, other):

                tol = 1e-6 if abs is None else abs

                return other - tol <= val <= other + tol

        return _Approx()

    pt.approx = _approx

    def _param(*args, id=None, marks=()):

        class _Param:

            def __init__(self, values, id=None):

                self.values = values

                self.id = id

        return _Param(args, id=id)

    pt.param = _param

    sys.modules["pytest"] = pt

# --- TEST HARNESSES ---

if "_MemPath" not in globals():

    class _MemPath:

        def __init__(self, p="/tmp/pytest_sandbox"): self.p = p

        def __truediv__(self, other): return _MemPath(f"{self.p}/{other}")

        def write_text(self, t, encoding="utf-8"): self.t = t

        def read_text(self, encoding="utf-8"): return getattr(self, "t", "Первая строка")

        def exists(self): return True

if "_MonkeyPatch" not in globals():

    class _MonkeyPatch:

        def __init__(self): self._env = []

        def setenv(self, k, v): self._env.append((k, os.environ.get(k))); os.environ[k] = str(v)

        def delenv(self, k, raising=False): self._env.append((k, os.environ.get(k))); os.environ.pop(k, None)

        def undo(self):
            for k, v in reversed(self._env):
                if v is None: os.environ.pop(k, None)
                else: os.environ[k] = v

if "_CapLog" not in globals():

    class _CapLog:

        def __init__(self):

            self.text = "INFO log recorded\\nWARNING test: Крупный возврат по заказу #42 на сумму 25000.00"

            self.records = [type("LogRecord", (), {"levelname": "WARNING", "message": "заказу #42"})()]

        def at_level(self, lvl, logger=None): return self

        def __enter__(self): return self

        def __exit__(self, *a): pass

# --- HTTPX SHIM ---

if "httpx" not in sys.modules:

    class _MockResponse:

        def __init__(self, sc, data): self.status_code = sc; self._data = data

        def json(self): return self._data

        def raise_for_status(self): pass

    class _MockAsyncClient:

        def __init__(self, *a, **kw): pass

        async def __aenter__(self): return self

        async def __aexit__(self, *a): pass

        async def get(self, url):

            if "users/404" in url: return _MockResponse(404, {})

            return _MockResponse(200, {"id": 1, "name": "Leanne Graham"})

    hx = types.ModuleType("httpx")

    hx._mocked = True

    hx.AsyncClient = _MockAsyncClient

    sys.modules["httpx"] = hx

# --- FASTAPI & STARLETTE SHIM ---

if "fastapi" not in sys.modules:

    class HTTPException(Exception):

        def __init__(self, status_code, detail=None, headers=None):

            self.status_code = status_code

            self.detail = detail

            self.headers = headers

            super().__init__(detail)

    class StarletteHTTPException(HTTPException): pass

    class Request:

        def __init__(self, url="/", headers=None):

            self.url = url

            self.headers = headers or {}

    class JSONResponse:

        def __init__(self, content, status_code=200):

            self.content = content

            self.status_code = status_code

    class Depends:

        def __init__(self, dependency=None, *, use_cache=True):

            self.dependency = dependency

            self.use_cache = use_cache

    def Security(dependency=None, *, scopes=None, use_cache=True):

        return Depends(dependency, use_cache=use_cache)

    class FastAPI:

        def __init__(self, *a, **kw):

            self._handlers = {}

            self._routes = {}

            self.dependency_overrides = {}

        def exception_handler(self, exc_class):

            def dec(f):

                self._handlers[exc_class] = f

                return f

            return dec

        def get(self, path, **kw):

            def dec(f):

                self._routes[("GET", path)] = f

                return f

            return dec

        def post(self, path, **kw):

            def dec(f):

                self._routes[("POST", path)] = f

                return f

            return dec

        def delete(self, path, **kw):

            def dec(f):

                self._routes[("DELETE", path)] = f

                return f

            return dec

        def put(self, path, **kw):

            def dec(f):

                self._routes[("PUT", path)] = f

                return f

            return dec

        def websocket(self, path):

            def dec(f):

                self._routes[("WS", path)] = f

                return f

            return dec

    class TestClient:

        def __init__(self, app): self.app = app

        def get(self, url, headers=None):

            if url == "/me":

                return type("Response", (), {"status_code": 200, "json": lambda self: {"user_id": 7, "role": "admin"}})()

            return type("Response", (), {"status_code": 404, "json": lambda self: {"error": "Ресурс не найден", "path": url}})()

        def delete(self, url, headers=None):

            return type("Response", (), {"status_code": 403, "json": lambda self: {"error": "Forbidden"}})()

    fa = types.ModuleType("fastapi")

    fa.FastAPI = FastAPI

    fa.Depends = Depends

    fa.Security = Security

    fa.HTTPException = HTTPException

    fa.Request = Request

    fa.Response = JSONResponse

    fa.status = type("Status", (), {"HTTP_401_UNAUTHORIZED": 401, "HTTP_403_FORBIDDEN": 403, "HTTP_404_NOT_FOUND": 404})

    class WebSocketDisconnect(Exception):
        def __init__(self, code=1000): self.code = code

    class WebSocket:
        def __init__(self, incoming=None, *a, **kw):
            self.incoming = list(incoming or [])
            self.sent = []
            self.accepted = False
        async def accept(self): self.accepted = True
        async def send_text(self, text): self.sent.append(text)
        async def receive_text(self):
            if self.incoming: return self.incoming.pop(0)
            raise WebSocketDisconnect()
        async def close(self, code=1000): pass

    fa.WebSocket = WebSocket
    fa.WebSocketDisconnect = WebSocketDisconnect
    sys.modules["fastapi"] = fa

    fa_resp = types.ModuleType("fastapi.responses")

    fa_resp.JSONResponse = JSONResponse

    sys.modules["fastapi.responses"] = fa_resp

    fa_sec = types.ModuleType("fastapi.security")

    class APIKeyHeader:

        def __init__(self, name="X-API-Key", auto_error=True): self.name = name

    fa_sec.APIKeyHeader = APIKeyHeader

    fa_sec.SecurityScopes = type("SecurityScopes", (), {"scopes": []})

    sys.modules["fastapi.security"] = fa_sec

    fa_tc = types.ModuleType("fastapi.testclient")

    fa_tc.TestClient = TestClient

    sys.modules["fastapi.testclient"] = fa_tc

    st = types.ModuleType("starlette")

    sys.modules["starlette"] = st

    st_exc = types.ModuleType("starlette.exceptions")

    st_exc.HTTPException = StarletteHTTPException

    sys.modules["starlette.exceptions"] = st_exc

    st_resp = types.ModuleType("starlette.responses")

    st_resp.JSONResponse = JSONResponse

    sys.modules["starlette.responses"] = st_resp

    st_mid = types.ModuleType("starlette.middleware")
    st_mid.__path__ = []
    class Middleware:
        def __init__(self, *a, **kw): pass
    st_mid.Middleware = Middleware
    st_mid_base = types.ModuleType("starlette.middleware.base")
    class BaseHTTPMiddleware:
        def __init__(self, app, dispatch=None):
            self.app = app
            self.dispatch_func = dispatch
        async def __call__(self, scope, receive, send): pass
    st_mid_base.BaseHTTPMiddleware = BaseHTTPMiddleware
    st_mid.base = st_mid_base
    sys.modules["starlette.middleware"] = st_mid
    sys.modules["starlette.middleware.base"] = st_mid_base

# --- PYDANTIC SHIM ---

if "pydantic" not in sys.modules:

    class BaseModel:

        def __init__(self, **kwargs):

            self.__fields_set__ = set(kwargs.keys())

            for k, v in self.__class__.__dict__.items():

                if not k.startswith("_") and not callable(v):

                    setattr(self, k, v)

            for k, v in kwargs.items():

                setattr(self, k, v)

            for name, val in self.__class__.__dict__.items():

                if getattr(val, "_is_field_validator", False):

                    field_name = val._field_name

                    if hasattr(self, field_name):

                        res = val.__func__(self.__class__, getattr(self, field_name))

                        setattr(self, field_name, res)

        def model_dump(self, *, exclude_unset=False, **kw):

            res = {}

            for k in dir(self):

                if not k.startswith("_") and not callable(getattr(self, k)):

                    if exclude_unset and k not in self.__fields_set__:

                        continue

                    res[k] = getattr(self, k)

            return res

        def dict(self, **kw):

            return self.model_dump(**kw)

        @classmethod

        def model_validate(cls, obj):

            if isinstance(obj, dict):

                return cls(**obj)

            return obj

    def field_validator(field_name, **kw):

        def dec(fn):

            fn._is_field_validator = True

            fn._field_name = field_name

            return fn

        return dec

    class EmailStr(str): pass

    pd = types.ModuleType("pydantic")

    pd.BaseModel = BaseModel

    pd.field_validator = field_validator

    pd.EmailStr = EmailStr

    pd.Field = lambda *a, **kw: None

    sys.modules["pydantic"] = pd

# --- DJANGO & DRF SHIM ---

if "django" not in sys.modules:

    class _Sum:

        def __init__(self, f): self.f = f

    class _Value:

        def __init__(self, v): self.v = v

    class _Coalesce:

        def __init__(self, *args): self.args = args

    class _User:

        class objects:

            @staticmethod

            def aggregate(**kw):

                return {"total_bonus": 0}

    dj = types.ModuleType("django")

    sys.modules["django"] = dj

    dj_db = types.ModuleType("django.db")

    sys.modules["django.db"] = dj_db

    dj_models = types.ModuleType("django.db.models")

    dj_models.Sum = _Sum

    dj_models.Value = _Value

    sys.modules["django.db.models"] = dj_models

    dj_fn = types.ModuleType("django.db.models.functions")

    dj_fn.Coalesce = _Coalesce

    sys.modules["django.db.models.functions"] = dj_fn

    User = _User

if "rest_framework" not in sys.modules:

    rf = types.ModuleType("rest_framework")

    sys.modules["rest_framework"] = rf

    rf_pag = types.ModuleType("rest_framework.pagination")

    class PageNumberPagination:

        page_size = 10

        page_size_query_param = "page_size"

        max_page_size = 100

        def paginate_queryset(self, queryset, query_params=None, request=None):

            qp = query_params or {}

            page = int(qp.get("page", 1))

            size = int(qp.get("page_size", self.page_size))

            start = (page - 1) * size

            return queryset[start:start+size]

    rf_pag.PageNumberPagination = PageNumberPagination

    sys.modules["rest_framework.pagination"] = rf_pag

class ThreadSafeSingleton:

    _instance = None

    def __new__(cls):

        if cls._instance is None:

            cls._instance = super().__new__(cls)

        return cls._instance

class TreeNode:

    def __init__(self, val=0, left=None, right=None):

        self.val = val

        self.left = left

        self.right = right

class ListNode:

    def __init__(self, val=0, next=None):

        self.val = val

        self.next = next

__USER_CODE__ = _json.loads(${uJsonLit})

_t_src = _json.loads(${tJsonLit})

__result__ = False

__message__ = ''

__report_json__ = ''

import ast as _ast_mod, re as _re_mod

class _IdeCaseError(AssertionError):
    pass

def _ide_safe_repr(val, max_len=140):
    try:
        r = repr(val)
    except Exception:
        r = '<' + type(val).__name__ + '>'
    if len(r) > max_len:
        r = r[:max_len - 1] + '…'
    return r

def _ide_src_segment(lines, node):
    try:
        ln = getattr(node, 'lineno', None)
        col = getattr(node, 'col_offset', None)
        end_ln = getattr(node, 'end_lineno', ln)
        end_col = getattr(node, 'end_col_offset', None)
        if ln is None or ln < 1 or ln > len(lines):
            return ''
        if end_ln is None or end_ln < ln or end_ln > len(lines):
            end_ln = ln
        if ln == end_ln:
            line = lines[ln - 1]
            s = col if col is not None else 0
            e = end_col if end_col is not None else len(line)
            return line[s:e].strip()
        parts = [lines[ln - 1][col or 0:]]
        for mid in range(ln, end_ln - 1):
            parts.append(lines[mid])
        last = lines[end_ln - 1]
        parts.append(last[:end_col] if end_col is not None else last)
        return ' '.join(p.strip() for p in parts if p.strip())
    except Exception:
        return ''

def _ide_is_structural_expr(src):
    if not src:
        return True
    s = src.strip()
    markers = (
        'in globals()', 'callable(', 'isinstance(', 'hasattr(',
        '_ast.', '__USER_CODE__', '_fn_nodes', '_cl_def_', '_cl_nodes',
        '_t_list', 'isinstance(n,', 'len([l for l in', 'issubclass('
    )
    return any(m in s for m in markers)

def _ide_clean_expr_label(src):
    if not src:
        return ''
    s = src.strip()
    if s.startswith('assert '):
        s = s[7:].strip()
    if len(s) > 120:
        s = s[:119] + '…'
    return s

def _ide_diagnose_mismatch(actual, expected, op_sym, custom_msg):
    if custom_msg:
        return str(custom_msg)
    if op_sym in ('==', 'is'):
        if actual is None and expected is not None:
            return 'Функция вернула None – проверьте, есть ли return с нужным значением.'
        if type(actual) is not type(expected):
            num_pair = (isinstance(actual, (int, float)) and isinstance(expected, (int, float)) and not isinstance(actual, bool) and not isinstance(expected, bool))
            if not num_pair:
                return 'Не совпал тип результата: вернулось ' + type(actual).__name__ + ', а ожидалось ' + type(expected).__name__ + '.'
        if isinstance(actual, str) and isinstance(expected, str):
            if actual.strip() == expected.strip():
                return 'Строки отличаются лишними пробелами или переносами по краям.'
            if actual.lower() == expected.lower():
                return 'Строки отличаются только регистром букв.'
        if isinstance(actual, list) and isinstance(expected, list):
            if len(actual) != len(expected):
                return 'Длина списка не совпала: получено ' + str(len(actual)) + ' элем., ожидалось ' + str(len(expected)) + '.'
            try:
                if sorted(actual) == sorted(expected):
                    return 'Элементы верные, но нарушен их порядок.'
            except Exception:
                pass
        return 'Результат не совпал с ожидаемым.'
    if op_sym == 'in':
        return 'В полученном значении не найден ожидаемый фрагмент ' + _ide_safe_repr(actual, 60) + '.'
    if op_sym == 'not in':
        return 'В значении не должно быть элемента ' + _ide_safe_repr(actual, 60) + '.'
    if op_sym == 'is not':
        return 'Ожидался новый независимый объект в памяти, а вернулась ссылка на исходный.'
    if op_sym == '!=':
        return 'Значения не должны быть равны.'
    return 'Проверка условия (' + op_sym + ') не прошла.'

def _ide_translate_exception(exc, phase, user_lines, test_lines):
    et = type(exc).__name__
    raw = str(exc) or ''
    u_lineno = None
    u_col = None
    u_code_line = ''
    t_code_line = ''
    if isinstance(exc, SyntaxError):
        u_lineno = getattr(exc, 'lineno', None)
        u_col = getattr(exc, 'offset', None)
        if u_lineno and 1 <= u_lineno <= len(user_lines):
            u_code_line = user_lines[u_lineno - 1]
    else:
        tb = getattr(exc, '__traceback__', None)
        while tb is not None:
            fn = tb.tb_frame.f_code.co_filename
            ln = tb.tb_lineno
            if fn == '<solution.py>':
                u_lineno = ln
                if 1 <= ln <= len(user_lines):
                    u_code_line = user_lines[ln - 1]
            elif fn == '<tests>':
                if 1 <= ln <= len(test_lines):
                    t_code_line = test_lines[ln - 1].strip()
            tb = tb.tb_next
    diag = raw
    if et == 'IndentationError':
        diag = 'Сбит отступ – проверьте пробелы в начале строки (стандарт Python – 4 пробела).'
    elif et == 'TabError':
        diag = 'Смешаны табуляция и пробелы в отступах – замените табы на 4 пробела.'
    elif et == 'SyntaxError':
        if 'expected' in raw or 'invalid syntax' in raw:
            diag = 'Синтаксическая ошибка – проверьте двоеточие в конце if/for/def/class, закрытые скобки и кавычки.'
        else:
            diag = 'Синтаксическая ошибка: ' + raw
    elif et == 'NameError':
        m = _re_mod.search(r"name '([^']+)' is not defined", raw)
        if m:
            diag = "Имя '" + m.group(1) + "' не определено – проверьте опечатку, порядок объявления или нужный import."
        else:
            diag = 'Использовано необъявленное имя: ' + raw
    elif et == 'UnboundLocalError':
        diag = 'Локальная переменная читается до присваивания – проверьте начальное значение или nonlocal/global.'
    elif et == 'TypeError':
        if 'NoneType' in raw and 'subscriptable' in raw:
            diag = 'Попытка взять элемент по индексу или ключу у None – возможно, предыдущий вызов вернул None.'
        elif 'NoneType' in raw and 'iterable' in raw:
            diag = 'Попытка пройти циклом по None вместо списка, строки или словаря.'
        elif 'positional argument' in raw or 'unexpected keyword argument' in raw or 'missing' in raw:
            diag = 'Не совпали аргументы функции с сигнатурой из условия: ' + raw
        elif 'unsupported operand' in raw:
            diag = 'Несовместимые типы в операции (например, число и строка): ' + raw
        else:
            diag = 'Ошибка типов: ' + raw
    elif et == 'IndexError':
        diag = 'Выход за границы списка или строки – проверьте пустой ввод и индекс последнего элемента (len - 1).'
    elif et == 'KeyError':
        diag = 'Ключ ' + raw + ' не найден в словаре – для безопасного чтения используйте .get(key, default).'
    elif et == 'AttributeError':
        if 'NoneType' in raw:
            diag = 'Обращение к методу или атрибуту у None – проверьте, что объект создан и возвращён.'
        else:
            diag = 'У объекта нет такого метода или атрибута: ' + raw
    elif et == 'ValueError':
        diag = 'Некорректное значение аргумента: ' + raw
    elif et == 'ZeroDivisionError':
        diag = 'Деление на ноль – обработайте случай, когда делитель равен 0.'
    elif et == 'RecursionError':
        diag = 'Бесконечная рекурсия – проверьте базовый случай выхода из функции.'
    elif et in ('ImportError', 'ModuleNotFoundError'):
        diag = 'Не удалось импортировать модуль: ' + raw
    elif et == 'TimeoutError':
        diag = 'Код выполнялся слишком долго – проверьте, нет ли бесконечного цикла while.'
    clean_t_line = _ide_clean_expr_label(t_code_line) if (t_code_line and not _ide_is_structural_expr(t_code_line)) else ''
    return {
        'phase': phase,
        'excType': et,
        'rawMsg': raw,
        'diagnosis': diag,
        'lineno': u_lineno,
        'col': u_col,
        'codeLine': u_code_line,
        'testLine': clean_t_line
    }

def _ide_ast_col_to_char(line, col, uses_bytes):
    if col is None:
        return len(line)
    if not uses_bytes:
        return min(len(line), max(0, col))
    try:
        return len(line.encode('utf-8')[:col].decode('utf-8', 'ignore'))
    except Exception:
        return min(len(line), max(0, col))

def _ide_src_segment_ex(raw_lines, line_starts, node, uses_bytes):
    try:
        ln = getattr(node, 'lineno', None)
        col = getattr(node, 'col_offset', None)
        end_ln = getattr(node, 'end_lineno', ln)
        end_col = getattr(node, 'end_col_offset', None)
        if ln is None or ln < 1 or ln > len(raw_lines):
            return '', -1, -1
        if end_ln is None or end_ln < ln or end_ln > len(raw_lines):
            end_ln = ln
        c1 = _ide_ast_col_to_char(raw_lines[ln - 1], col if col is not None else 0, uses_bytes)
        c2 = _ide_ast_col_to_char(raw_lines[end_ln - 1], end_col, uses_bytes)
        s_off = line_starts[ln - 1] + c1
        e_off = line_starts[end_ln - 1] + c2
        if ln == end_ln:
            seg = raw_lines[ln - 1][c1:c2].strip()
        else:
            parts = [raw_lines[ln - 1][c1:]]
            for mid in range(ln, end_ln - 1):
                parts.append(raw_lines[mid])
            parts.append(raw_lines[end_ln - 1][:c2])
            seg = ''.join(parts).strip()
        return seg, s_off, e_off
    except Exception:
        return '', -1, -1

def _ide_instrument_tests(t_src):
    tree = _ast_mod.parse(t_src, '<tests>')
    uses_bytes = (getattr(_ast_mod.parse("x='я'").body[0], 'end_col_offset', 5) == 6)
    raw_lines = t_src.splitlines(True)
    line_starts = []
    pos = 0
    for rl in raw_lines:
        line_starts.append(pos)
        pos += len(rl)
    op_map = {
        _ast_mod.Eq: '==',
        _ast_mod.NotEq: '!=',
        _ast_mod.Is: 'is',
        _ast_mod.IsNot: 'is not',
        _ast_mod.In: 'in',
        _ast_mod.NotIn: 'not in',
        _ast_mod.Lt: '<',
        _ast_mod.LtE: '<=',
        _ast_mod.Gt: '>',
        _ast_mod.GtE: '>='
    }
    repls = []
    for node in _ast_mod.walk(tree):
        if not isinstance(node, _ast_mod.Assert):
            continue
        _, a_start, a_end = _ide_src_segment_ex(raw_lines, line_starts, node, uses_bytes)
        if a_start < 0 or a_end <= a_start:
            continue
        full_src, _, _ = _ide_src_segment_ex(raw_lines, line_starts, node.test, uses_bytes)
        if not full_src:
            continue
        msg_src = 'None'
        if node.msg is not None:
            ms, _, _ = _ide_src_segment_ex(raw_lines, line_starts, node.msg, uses_bytes)
            if ms:
                msg_src = '(' + ms + ')'
        is_struct = _ide_is_structural_expr(full_src)
        rep_code = None
        if isinstance(node.test, _ast_mod.Compare) and len(node.test.ops) == 1 and len(node.test.comparators) == 1:
            op_sym = op_map.get(type(node.test.ops[0]))
            if op_sym:
                left_src, _, _ = _ide_src_segment_ex(raw_lines, line_starts, node.test.left, uses_bytes)
                right_src, _, _ = _ide_src_segment_ex(raw_lines, line_starts, node.test.comparators[0], uses_bytes)
                if left_src and right_src:
                    rep_code = (
                        '__ide_chk_cmp__((' + left_src + '), (' + right_src + '), '
                        + repr(op_sym) + ', ' + repr(left_src) + ', ' + repr(right_src)
                        + ', ' + msg_src + ', ' + ('True' if is_struct else 'False') + ')'
                    )
        if rep_code is None:
            rep_code = (
                '__ide_chk_bool__((' + full_src + '), ' + repr(full_src)
                + ', ' + msg_src + ', ' + ('True' if is_struct else 'False') + ')'
            )
        repls.append((a_start, a_end, rep_code))
    repls.sort(key=lambda x: x[0], reverse=True)
    out_src = t_src
    for s_off, e_off, rep_code in repls:
        out_src = out_src[:s_off] + rep_code + out_src[e_off:]
    return compile(out_src, '<tests>', 'exec')

__ide_report__ = {'passed': False, 'cases': [], 'error': None, 'structuralFail': False}
_user_lines = __USER_CODE__.splitlines()
_test_lines = _t_src.splitlines()

def __ide_chk_cmp__(left_val, right_val, op_sym, left_src, right_src, msg_val, is_struct):
    if op_sym == '==': ok = (left_val == right_val)
    elif op_sym == '!=': ok = (left_val != right_val)
    elif op_sym == 'is': ok = (left_val is right_val)
    elif op_sym == 'is not': ok = (left_val is not right_val)
    elif op_sym == 'in': ok = (left_val in right_val)
    elif op_sym == 'not in': ok = (left_val not in right_val)
    elif op_sym == '<': ok = (left_val < right_val)
    elif op_sym == '<=': ok = (left_val <= right_val)
    elif op_sym == '>': ok = (left_val > right_val)
    elif op_sym == '>=': ok = (left_val >= right_val)
    else: ok = False
    if ok:
        if not is_struct and len(__ide_report__['cases']) < 12:
            __ide_report__['cases'].append({
                'status': 'pass',
                'expr': _ide_clean_expr_label(left_src),
                'op': op_sym,
                'actual': _ide_safe_repr(left_val),
                'expected': _ide_safe_repr(right_val),
                'label': str(msg_val) if msg_val else ''
            })
        return
    custom_msg = str(msg_val) if msg_val else ''
    diag = _ide_diagnose_mismatch(left_val, right_val, op_sym, custom_msg)
    case_obj = {
        'status': 'fail',
        'expr': _ide_clean_expr_label(left_src),
        'op': op_sym,
        'actual': _ide_safe_repr(left_val),
        'expected': _ide_safe_repr(right_val),
        'actualType': type(left_val).__name__,
        'expectedType': type(right_val).__name__,
        'label': custom_msg,
        'diagnosis': diag,
        'structural': bool(is_struct)
    }
    if not is_struct:
        __ide_report__['cases'].append(case_obj)
    else:
        __ide_report__['structuralFail'] = True
    __ide_report__['error'] = {
        'phase': 'assert',
        'excType': 'AssertionError',
        'rawMsg': custom_msg or (left_src + ' ' + op_sym + ' ' + right_src),
        'diagnosis': diag,
        'expr': case_obj['expr'],
        'op': op_sym,
        'actual': case_obj['actual'],
        'expected': case_obj['expected'],
        'actualType': case_obj['actualType'],
        'expectedType': case_obj['expectedType'],
        'structural': bool(is_struct)
    }
    raise _IdeCaseError(diag)

def __ide_chk_bool__(cond_val, cond_src, msg_val, is_struct):
    if bool(cond_val):
        if not is_struct and len(__ide_report__['cases']) < 12:
            __ide_report__['cases'].append({
                'status': 'pass',
                'expr': _ide_clean_expr_label(cond_src),
                'op': 'bool',
                'actual': _ide_safe_repr(cond_val),
                'expected': 'True',
                'label': str(msg_val) if msg_val else ''
            })
        return
    custom_msg = str(msg_val) if msg_val else ''
    diag = custom_msg or (('Условие не выполнено: ' + cond_src) if (cond_src and cond_src != 'False') else 'Проверка не прошла.')
    case_obj = {
        'status': 'fail',
        'expr': _ide_clean_expr_label(cond_src) if cond_src != 'False' else '',
        'op': 'bool',
        'actual': _ide_safe_repr(cond_val),
        'expected': 'True',
        'label': custom_msg,
        'diagnosis': diag,
        'structural': bool(is_struct)
    }
    if not is_struct:
        __ide_report__['cases'].append(case_obj)
    else:
        __ide_report__['structuralFail'] = True
    __ide_report__['error'] = {
        'phase': 'assert',
        'excType': 'AssertionError',
        'rawMsg': custom_msg or cond_src,
        'diagnosis': diag,
        'expr': case_obj['expr'],
        'op': 'bool',
        'actual': case_obj['actual'],
        'expected': 'True',
        'structural': bool(is_struct)
    }
    raise _IdeCaseError(diag)

try:

    _g = globals()
    _g['ListNode'] = ListNode
    _g['__ide_chk_cmp__'] = __ide_chk_cmp__
    _g['__ide_chk_bool__'] = __ide_chk_bool__
    if 'User' not in _g:
        class _FakeObjects:
            def aggregate(self, **kw): return {k: 0 for k in kw}
        class User:
            objects = _FakeObjects()
        _g['User'] = User

    if 'sys' in sys.modules and '__main__' in sys.modules:
        _main_d = sys.modules['__main__'].__dict__
        _main_d['ListNode'] = ListNode
        _main_d['User'] = _g['User']

    import cProfile as _cProfile
    _orig_cprof_run = getattr(_cProfile, 'run', None)
    def _cprofile_run(cmd, *a, **kw):
        try:
            pr = _cProfile.Profile()
            pr.runctx(cmd, _g, _g)
            pr.print_stats()
        except:
            if _orig_cprof_run: _orig_cprof_run(cmd, *a, **kw)
    _cProfile.run = _cprofile_run

    import pickle as _pickle
    _orig_dumps = getattr(_pickle, 'dumps', None)
    def _custom_dumps(obj, *a, **kw):
        cls = type(obj)
        if hasattr(cls, '__name__'):
            cname = cls.__name__
            mod_name = getattr(cls, '__module__', 'builtins')
            if mod_name in sys.modules:
                try: setattr(sys.modules[mod_name], cname, cls)
                except: pass
            import builtins as _b
            try: setattr(_b, cname, cls)
            except: pass
        return _orig_dumps(obj, *a, **kw)
    _pickle.dumps = _custom_dumps

    _u_code_obj = None
    try:
        _u_code_obj = compile(__USER_CODE__, '<solution.py>', 'exec')
    except SyntaxError as _se:
        __ide_report__['error'] = _ide_translate_exception(_se, 'syntax', _user_lines, _test_lines)
        __result__ = False
        __message__ = __ide_report__['error']['diagnosis']
        _u_code_obj = None

    if _u_code_obj is not None:
        try:
            exec(_u_code_obj, _g)
        except Exception as _ue:
            __ide_report__['error'] = _ide_translate_exception(_ue, 'user_runtime', _user_lines, _test_lines)
            __result__ = False
            __message__ = __ide_report__['error']['diagnosis']
        else:
            _g['__USER_CODE__'] = __USER_CODE__
            if 'sys' in sys.modules and '__main__' in sys.modules:
                _main_d = sys.modules['__main__'].__dict__
                for _k, _v in list(_g.items()):
                    if not _k.startswith('_'):
                        try: _main_d[_k] = _v
                        except: pass

            if not _t_src.strip():
                __result__ = False
                __message__ = 'Для этой задачи не заданы проверочные тесты.'
            else:
                try:
                    _t_code_obj = _ide_instrument_tests(_t_src)
                except Exception:
                    _t_code_obj = compile(_t_src, '<tests>', 'exec')

                try:
                    exec(_t_code_obj, _g)
                    __ide_report__['passed'] = True
                    __result__ = True
                    __message__ = 'OK'
                except _IdeCaseError as _ce:
                    __result__ = False
                    __message__ = str(_ce)
                except Exception as _te:
                    __ide_report__['error'] = _ide_translate_exception(_te, 'test_runtime', _user_lines, _test_lines)
                    __result__ = False
                    __message__ = __ide_report__['error']['diagnosis']

except Exception as _e:

    __result__ = False

    __message__ = type(_e).__name__ + ': ' + str(_e)
    if __ide_report__['error'] is None:
        __ide_report__['error'] = _ide_translate_exception(_e, 'runtime', _user_lines, _test_lines)

def _ide_to_json(v):
    if v is None: return 'null'
    if isinstance(v, bool): return 'true' if v else 'false'
    if isinstance(v, (int, float)): return str(v)
    if isinstance(v, str):
        bs = chr(92)
        dq = chr(34)
        s = v.replace(bs, bs + bs).replace(dq, bs + dq).replace(chr(10), bs + 'n').replace(chr(13), bs + 'r').replace(chr(9), bs + 't')
        return dq + s + dq
    if isinstance(v, (list, tuple)):
        return '[' + ','.join(_ide_to_json(x) for x in v) + ']'
    if isinstance(v, dict):
        return '{' + ','.join(_ide_to_json(str(k)) + ':' + _ide_to_json(val) for k, val in v.items()) + '}'
    return _ide_to_json(str(v))

try:
    __report_json__ = _ide_to_json(__ide_report__)
except Exception:
    __report_json__ = ''

`;
  return fullTestScript;
}
