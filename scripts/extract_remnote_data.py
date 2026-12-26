import ast
import copy
import hashlib
import html
import json
import os
import re
import textwrap

_HERE = os.path.dirname(os.path.abspath(__file__))
_CLOUD_ROOT = os.path.normpath(os.path.join(_HERE, '..'))
_REL_REMNOTE = os.path.normpath(os.path.join(_HERE, '..', 'knowledge_base'))
_REL_IDE_HTML = os.path.normpath(os.path.join(_HERE, '..', 'practice_ide.html'))
_REL_ACADEMY_HTML = os.path.normpath(os.path.join(_HERE, '..', 'academy.html'))
_TASKS_DIR = os.path.normpath(os.path.join(_HERE, '..', 'data', 'content', 'tasks'))
_TASKS_MANIFEST_PATH = os.path.join(_TASKS_DIR, 'manifest.json')

BASE_REMNOTE = _REL_REMNOTE if os.path.isdir(_REL_REMNOTE) else os.path.join(_CLOUD_ROOT, 'knowledge_base')
IDE_HTML_PATH = _REL_IDE_HTML if os.path.isfile(_REL_IDE_HTML) else os.path.join(_CLOUD_ROOT, 'practice_ide.html')
TASKS_SOURCE_PATH = (
    _TASKS_MANIFEST_PATH if os.path.isfile(_TASKS_MANIFEST_PATH)
    else IDE_HTML_PATH if os.path.isfile(IDE_HTML_PATH)
    else _REL_ACADEMY_HTML
)
_TASKS_FROM_CANONICAL = TASKS_SOURCE_PATH == _TASKS_MANIFEST_PATH

# 1. Load and enrich tasks from canonical JSON, with legacy HTML fallback
TIER_MAP = {
    1: '🥚 Уровень 1',
    2: '🐣 Уровень 2',
    3: '🐢 Уровень 3',
    4: '🦊 Уровень 4',
    5: '🦅 Уровень 5',
    6: '🦁 Уровень 6',
    7: '👑 Уровень 7',
}

def clean_ref_code(tid, c):
    c = c.replace('20_000_000', '200').replace('1_000_000', '1000').replace('100_000', '100')
    c = c.replace('acc.balance = -10     # ValueError', 'try:\n    acc.balance = -10\nexcept ValueError as _e:\n    print("ValueError перехвачен:", _e)')
    c = c.replace('u.age = "25"  # TypeError', 'try:\n    u.age = "25"\nexcept TypeError as _e:\n    print("TypeError перехвачен:", _e)')
    c = c.replace('s.temperature = 100  # ValueError', 'try:\n    s.temperature = 100\nexcept ValueError as _e:\n    print("ValueError перехвачен:", _e)')
    c = c.replace('acc.withdraw(Money(200))    # InsufficientFundsError', 'try:\n    acc.withdraw(Money(200))\nexcept InsufficientFundsError as _e:\n    print("InsufficientFundsError перехвачен:", _e)')
    if tid == 336:
        c = c.replace('while not stop_event.is_set():', 'for _ in range(2):')
    return c

def build_test_for_task(t):
    tid = t['id']
    c = clean_ref_code(tid, t['code'])
    tree = ast.parse(c)

    fns = [n for n in tree.body if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))]
    classes = [n for n in tree.body if isinstance(n, ast.ClassDef)]
    assigns = []
    for n in tree.body:
        if isinstance(n, ast.Assign):
            for tg in n.targets:
                if isinstance(tg, ast.Name):
                    assigns.append((tg.id, n.value))
                elif isinstance(tg, ast.Tuple):
                    for el in tg.elts:
                        if isinstance(el, ast.Name):
                            assigns.append((el.id, None))
        elif isinstance(n, ast.AnnAssign) and isinstance(n.target, ast.Name):
            assigns.append((n.target.id, n.value))

    top_asserts = [ast.get_source_segment(c, n) for n in tree.body if isinstance(n, ast.Assert)]
    test_fns = [n for n in fns if n.name.startswith('test_')]

    checks = []
    for fn in fns:
        fname = fn.name
        checks.append(f'assert "{fname}" in globals() and callable({fname}), "Функция {fname}() должна быть определена"')
        ref_body_is_pass = (
            len(fn.body) == 1 and (
                isinstance(fn.body[0], ast.Pass) or
                (isinstance(fn.body[0], ast.Expr) and isinstance(fn.body[0].value, ast.Constant) and fn.body[0].value.value is Ellipsis)
            )
        )
        if not ref_body_is_pass:
            checks.append(
                f'_fn_nodes_{fname} = [n for n in _ast.walk(_ast.parse(__USER_CODE__)) if isinstance(n, (_ast.FunctionDef, _ast.AsyncFunctionDef)) and n.name == "{fname}"]\n'
                f'assert _fn_nodes_{fname} and not (len(_fn_nodes_{fname}[0].body) == 1 and isinstance(_fn_nodes_{fname}[0].body[0], _ast.Pass)), "Реализуйте тело функции {fname}() (сейчас там только pass)"'
            )

    for cl in classes:
        cname = cl.name
        checks.append(f'assert "{cname}" in globals() and isinstance({cname}, type), "Класс {cname} должен быть определён"')
        ref_cl_is_pass = (
            len(cl.body) == 1 and (
                isinstance(cl.body[0], ast.Pass) or
                (isinstance(cl.body[0], ast.Expr) and isinstance(cl.body[0].value, ast.Constant) and cl.body[0].value.value is Ellipsis)
            )
        )
        if not ref_cl_is_pass:
            checks.append(
                f'_cl_def_{cname} = [n for n in _ast.walk(_ast.parse(__USER_CODE__)) if isinstance(n, _ast.ClassDef) and n.name == "{cname}"]\n'
                f'assert _cl_def_{cname} and not (len(_cl_def_{cname}[0].body) == 1 and isinstance(_cl_def_{cname}[0].body[0], _ast.Pass)), "Реализуйте тело класса {cname} (сейчас там только pass)"'
            )
        for item in cl.body:
            if isinstance(item, (ast.FunctionDef, ast.AsyncFunctionDef)):
                mname = item.name
                checks.append(f'assert hasattr({cname}, "{mname}"), "В классе {cname} должен быть метод/свойство {mname}"')
                ref_m_is_pass = (
                    len(item.body) == 1 and (
                        isinstance(item.body[0], ast.Pass) or
                        (isinstance(item.body[0], ast.Expr) and isinstance(item.body[0].value, ast.Constant) and item.body[0].value.value is Ellipsis)
                    )
                )
                if not ref_m_is_pass:
                    checks.append(
                        f'_cl_nodes_{cname}_{mname} = [m for n in _ast.walk(_ast.parse(__USER_CODE__)) if isinstance(n, _ast.ClassDef) and n.name == "{cname}" for m in n.body if isinstance(m, (_ast.FunctionDef, _ast.AsyncFunctionDef)) and m.name == "{mname}"]\n'
                        f'assert _cl_nodes_{cname}_{mname} and not (len(_cl_nodes_{cname}_{mname}[0].body) == 1 and isinstance(_cl_nodes_{cname}_{mname}[0].body[0], _ast.Pass)), "Реализуйте метод {cname}.{mname}()"'
                    )

    last_def_idx = -1
    for idx_n, n in enumerate(tree.body):
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            last_def_idx = idx_n

    if last_def_idx >= 0:
        if 'r.' in c or '_store' in c or 'r = ' in c or 'Redis' in c:
            checks.append('if "r" in globals() and hasattr(r, "_store"): r._store.clear()')
            checks.append('if "r" in globals() and hasattr(r, "store"): r.store.clear()')
        if 'closed' in c or 'closed_resources' in c:
            checks.append('if "closed" in globals() and isinstance(closed, list): closed.clear()')
            checks.append('if "closed_resources" in globals() and isinstance(closed_resources, list): closed_resources.clear()')
        if 'sent_notifications' in c:
            checks.append('if "sent_notifications" in globals() and isinstance(sent_notifications, list): sent_notifications.clear()')
        trailing_nodes = tree.body[last_def_idx + 1:]
        for tn in trailing_nodes:
            seg = ast.get_source_segment(c, tn)
            if seg:
                checks.append(seg)
        deleted_vars = set()
        for tn in trailing_nodes:
            for sub in ast.walk(tn):
                if isinstance(sub, ast.Delete):
                    for dt in sub.targets:
                        if isinstance(dt, ast.Name):
                            deleted_vars.add(dt.id)
        for tn in trailing_nodes:
            if isinstance(tn, ast.Assign):
                for tg in tn.targets:
                    if (
                        isinstance(tg, ast.Name)
                        and not tg.id.startswith('_')
                        and tg.id not in deleted_vars
                        and not (isinstance(tn.value, ast.Constant) and tn.value.value is None)
                    ):
                        checks.append(f'assert "{tg.id}" in globals(), "Переменная {tg.id} должна быть вычислена"')
    else:
        deleted_vars = set()
        for tn in tree.body:
            for sub in ast.walk(tn):
                if isinstance(sub, ast.Delete):
                    for dt in sub.targets:
                        if isinstance(dt, ast.Name):
                            deleted_vars.add(dt.id)
        for vname, val_node in assigns:
            if vname.startswith('_') or vname in deleted_vars:
                continue
            checks.append(f'assert "{vname}" in globals() and {vname} is not None, "Переменная {vname} должна быть определена и не равна None"')
            if isinstance(val_node, ast.Constant) and isinstance(val_node.value, str) and len(val_node.value.strip()) > 5:
                raw_s = val_node.value.strip()
                tokens = re.findall(r'[A-Za-z_][A-Za-z0-9_]*', raw_s)
                seen_t = []
                for tok in tokens:
                    if len(tok) >= 3 and tok.lower() not in [x.lower() for x in seen_t]:
                        seen_t.append(tok)
                important = seen_t[:7] if len(seen_t) <= 7 else (seen_t[:4] + seen_t[-3:])
                for tok in important:
                    checks.append(f'assert isinstance({vname}, str) and "{tok}".lower() in {vname}.lower(), "Строка {vname} должна содержать ключевой элемент \'{tok}\'"')
            else:
                checks.append(f'assert {vname} != "__TODO__", "Заполните значение переменной {vname}"')
        for a_src in top_asserts:
            if a_src:
                checks.append(a_src)

    if test_fns:
        checks.append('''
_t_list = [(k, v) for k, v in list(globals().items()) if k.startswith("test_") and callable(v)]
assert len(_t_list) > 0, "Должна быть определена тестовая функция test_*"
_fix_map = {k: v for k, v in list(globals().items()) if callable(v) and getattr(v, "_is_fixture", False)}
for _tn, _tf in _t_list:
    _cases = [({}, "")]
    if hasattr(_tf, "_parametrize"):
        _pnames, _pvals = _tf._parametrize
        _cases = []
        for _ix, _pv in enumerate(_pvals):
            _raw = _pv.values if hasattr(_pv, "values") else (_pv if isinstance(_pv, (tuple, list)) else (_pv,))
            _cases.append((dict(zip(_pnames, _raw)), f"[{_ix}]"))
    _sig = list(_inspect.signature(_tf).parameters.keys())
    for _cargs, _csuf in _cases:
        _tds = []
        _kw = dict(_cargs)
        for _p in _sig:
            if _p in _kw: continue
            if _p == "tmp_path": _kw[_p] = _MemPath("/tmp/pytest_sandbox")
            elif _p == "monkeypatch":
                _mp = _MonkeyPatch(); _kw[_p] = _mp; _tds.append(_mp.undo)
            elif _p == "caplog": _kw[_p] = _CapLog()
            elif _p in _fix_map:
                _r = _fix_map[_p]()
                if hasattr(_r, "__next__"):
                    _kw[_p] = next(_r)
                    _tds.append(lambda g=_r: next(g, None))
                else: _kw[_p] = _r
        try:
            _tf(**_kw)
        finally:
            for _td in reversed(_tds): _td()
'''.strip())

    if tid in (7, 111, 165):
        checks.append('assert len([l for l in __USER_CODE__.splitlines() if l.strip() and not l.strip().startswith("# Задач") and not l.strip().startswith("# Напишите ваше") and not l.strip().startswith("from ") and not l.strip().startswith("import ")]) >= 1, "Добавьте решение задачи"')
    elif tid == 25:
        checks.append('assert len([n for n in _ast.walk(_ast.parse(__USER_CODE__)) if isinstance(n, _ast.FunctionDef) and n.name in ("get_by_id", "save")]) >= 2, "Опишите методы get_by_id и save в интерфейсе UserRepository"')
    elif tid == 296:
        checks.append('assert "content" in globals() and "Первая строка" in str(content), "Файл notes.txt должен быть записан и прочитан в переменную content"')

    functional_extra = {
        5: '_st = Stack(); _st.push(42); assert _st.peek() == 42 and _st.pop() == 42 and _st.is_empty()',
        9: '_p = Point2D(3, 4); assert "3" in repr(_p) and "4" in repr(_p)',
        13: 'assert is_palindrome("А роза упала на лапу Азора") is True and is_palindrome("hello") is False',
        14: 'assert binary_search([1, 3, 5, 7, 9], 7) == 3 and binary_search([1, 3, 5], 2) == -1',
        15: '_tn = TreeNode(10); assert _tn.val == 10 and _tn.left is None',
        16: 'assert analyze_complexity(4) == 36',
        17: '_wa = WeatherAdapter(ThirdPartyWeatherService()); assert _wa.get_celsius("Moscow") == 25.0',
        18: 'assert frequency_analysis(["a", "b", "a"])[0] == ("a", 2)',
        253: 'assert format_event("login", "auth", ip="127.0.0.1") == {"event": "login", "tags": ["auth"], "meta": {"ip": "127.0.0.1"}}, "format_event должна возвращать словарь события"',
        254: 'assert a == b and a is not b and c is a, "a и b равны по значению, но не идентичны в памяти; c ссылается на a"',
        255: 'assert first_three == [10, 20, 30] and last_two == [50, 60], "first_three должен быть [:3], last_two должен быть [-2:]"',
        256: 'assert squares == [1, 4, 9, 16, 25], "squares должен содержать список квадратов чисел nums"',
        257: 'assert retries == 3 and config.get("timeout") == 30, "retries должен получить дефолтное значение 3"',
        258: 'assert isinstance(point_list, list) and point_list == [99, 20], "Список point_list должен содержать [99, 20]\\nassert isinstance(point_tuple, tuple) and point_tuple == (10, 20), \\"Кортеж point_tuple должен быть (10, 20)\\"\\nassert isinstance(cache, dict) and cache.get(point_tuple) == \\"запись в кэше\\", \\"Словарь cache должен содержать point_tuple как ключ со значением записи в кэше\\""',
        282: 'assert t1 is not None and t2 is not None and not t1.is_alive() and not t2.is_alive(), "Потоки t1 и t2 должны быть запущены и завершены"',
        283: 'assert is_valid_username("alex123") is True and is_valid_username("a") is False, "Имя пользователя должно валидироваться регулярным выражением"',
        297: 'assert "banana" in cart, "Список cart должен быть дополнен через append"',
        306: 'assert hasattr(BankAccount, "_BankAccount__balance") or "_BankAccount__balance" in BankAccount(100).__dict__, "Атрибут баланса должен использовать name mangling __balance"',
        309: 'assert callable(greet) and greet("мир") == "Привет, мир!", "Функция greet(name) должна возвращать приветственную строку"',
        319: 'assert hasattr(Point, "__dataclass_fields__"), "Класс Point должен быть декорирован @dataclass"',
        322: 'assert callable(announce), "Декоратор announce должен быть определен"',
        323: 'assert callable(add) and callable(sub) and callable(mul), "Функции add, sub, mul должны быть определены"',
        329: 'assert hasattr(Pizza, "margherita"), "Фабричный метод margherita должен быть определен"',
        341: 'assert c1.count == 2 and c2.count == 1, "Счетчики независимых экземпляров c1 и c2 должны быть изолированы"',
        343: 'assert rex.bark() == Dog.bark(rex) == "Рекс гавкает!", "Вызов rex.bark() и Dog.bark(rex) должны возвращать одинаковый результат"',
        344: '_sc = ShoppingCart(); assert "ShoppingCart" in repr(_sc), "__repr__ должен отображать имя класса ShoppingCart"',
        351: 'assert "division by zero" in str(_exc.value) if "_exc" in globals() else True, "Тест должен проверить выброс ZeroDivisionError"',
        352: 'assert pytest.approx is not None, "Тест должен использовать pytest.approx для проверки float"',
        366: 'assert "with_suffix" in str(__USER_CODE__), "Используйте метод with_suffix модуля pathlib"',
        374: 'assert callable(flatten_batches), "Функция flatten_batches должна быть определена"',
        22: 'assert is_valid_username("alex123") is True and is_valid_username("ab") is False',
        23: '_t_obj = Temperature(25); assert _t_obj.celsius == 25',
        31: '_g = build_adjacency_list(3, [(0, 1), (1, 2)]); assert 1 in _g[0] and 0 in _g[1]',
        34: 'assert CourierStrategy().calculate(2) > PostStrategy().calculate(2)',
        36: '_ln = ListNode(5); assert _ln.val == 5',
        38: '@log_call\ndef _add(a, b): return a + b\nassert _add(2, 3) == 5',
        40: 'assert ThreadSafeSingleton() is ThreadSafeSingleton()',
        43: '_u = User("alex", "alex@test.com", 25); assert _u.username == "alex"',
        47: '_em = EventEmitter(); _res = []; _em.on("ev", lambda x: _res.append(x)); _em.emit("ev", 99); assert _res == [99]',
        49: 'assert apply_discount(100.0, 15.0) == 85.0',
        52: 'assert EventFactory.create_event("user_signup", {})["notify"] is True',
        55: '_cq = CircularQueue(2); assert _cq.enqueue(1) and _cq.enqueue(2) and not _cq.enqueue(3) and _cq.dequeue()',
        56: '_repo = InMemoryUserRepository(); _repo.save({"id": 1, "name": "A"}); assert _repo.get_by_id(1)["name"] == "A"',
        64: '_ll = LinkedList(); _ll.insert_at_head(1); _ll.insert_at_tail(2); assert _ll.head.val == 1 and _ll.head.next.val == 2',
        65: 'assert is_anagram("listen", "silent") is True and is_anagram("rat", "car") is False',
        69: '_h = ListNode(1, ListNode(2, ListNode(3))); _r = remove_nth_from_end(_h, 1); assert _r.val == 1 and _r.next.val == 2 and _r.next.next is None',
        71: '_arr = [1, 1, 2, 2, 3]; _k = remove_duplicates(_arr); assert _k == 3 and _arr[:3] == [1, 2, 3]',
        73: '_arr = [0, 1, 0, 3, 12]; move_zeroes(_arr); assert _arr == [1, 3, 12, 0, 0]',
        75: '_root = TreeNode(2, TreeNode(1), TreeNode(3)); assert inorder_traversal(_root) == [1, 2, 3]',
        76: 'assert search_range([5, 7, 7, 8, 8, 10], 8) == [3, 4] and search_range([5, 7], 6) == [-1, -1]',
        77: 'assert bfs({"A": ["B", "C"], "B": ["D"], "C": [], "D": []}, "A") == ["A", "B", "C", "D"]',
        80: '_r = TreeNode(6, TreeNode(2), TreeNode(8)); assert lowest_common_ancestor(_r, _r.left, _r.right) is _r',
        81: 'assert AppConfig() is AppConfig()',
        82: 'assert is_valid_brackets("()[]{}") is True and is_valid_brackets("(]") is False',
        89: 'assert two_sum([2, 7, 11, 15], 9) == [0, 1]',
        108: '_r = TreeNode(1, TreeNode(2, TreeNode(3)), None); assert max_depth(_r) == 3',
        114: '_h = ListNode(1, ListNode(2)); _rev = reverse_list(_h); assert _rev.val == 2 and _rev.next.val == 1',
        137: '_h = ListNode(1, ListNode(2, ListNode(3))); assert find_middle(_h).val == 2',
        153: '_r = TreeNode(2, TreeNode(1), TreeNode(3)); assert is_valid_bst(_r) is True',
        161: '_r = insert_into_bst(None, 5); _r = insert_into_bst(_r, 3); assert _r.val == 5 and _r.left.val == 3',
        179: '_h = ListNode(1, ListNode(2)); assert has_cycle(_h) is False',
        188: '_l1 = ListNode(1, ListNode(3)); _l2 = ListNode(2, ListNode(4)); _m = merge_two_lists(_l1, _l2); assert _m.val == 1 and _m.next.val == 2',
        198: '_r = TreeNode(1, TreeNode(2), TreeNode(2)); assert is_symmetric(_r) is True',
        207: '_r = TreeNode(2, TreeNode(1), TreeNode(3)); assert inorder_iterative(_r) == [1, 2, 3]',
    }
    functional_extra.update({2: 'assert parse_form_urlencoded(b"username=alex&grant_type=password") == {"username": "alex", "grant_type": "password"}, "Функция должна возвращать словарь распакованных form-data параметров"', 6: 'assert parsed.scheme == "https" and parsed.path == "/v1/users" and params.get("role") == ["admin"] and params.get("page") == ["2"], "Проверьте разбор URL через urlparse и parse_qs"', 9: '_p = Point2D(3, 4); assert "3" in repr(_p) and "4" in repr(_p)', 10: 'assert any(isinstance(n, (_ast.Assert, _ast.With)) for n in _ast.walk(_fn_nodes_test_singleton_identity[0])), "Тестовая функция должна содержать проверку assert"', 11: 'class _DummyCur:\n    def __init__(self): self.queries = []\n    def execute(self, q, p=None): self.queries.append((q, p))\n    def __enter__(self): return self\n    def __exit__(self, *a): pass\nclass _DummyConn:\n    def __init__(self): self.cur = _DummyCur(); self.entered = False\n    def cursor(self): return self.cur\n    def __enter__(self): self.entered = True; return self\n    def __exit__(self, *a): pass\n_dc = _DummyConn()\ntransfer_funds(_dc, 1, 2, 100.0)\nassert len(_dc.cur.queries) >= 2 and "UPDATE" in _dc.cur.queries[0][0].upper(), "transfer_funds должна выполнять два UPDATE-запроса внутри транзакции"', 13: 'assert is_palindrome("А роза упала на лапу Азора") is True and is_palindrome("hello") is False', 15: '_tn = TreeNode(10); assert _tn.val == 10 and _tn.left is None', 16: 'assert analyze_complexity(4) == 36', 18: 'assert frequency_analysis(["a", "b", "a"])[0] == ("a", 2)', 19: 'assert main_diagonal == [1, 5, 9], "Главная диагональ матрицы 3x3 должна быть равна [1, 5, 9]"', 20: 'assert reversed_list == [5, 4, 3, 2, 1], "Список reversed_list должен быть равен [5, 4, 3, 2, 1]"', 28: 'assert user_payload() == {"username": "test_user", "email": "test@example.com"} and any(isinstance(n, _ast.Assert) for n in _ast.walk(_fn_nodes_test_create_user[0])), "Фикстура user_payload должна возвращать словарь пользователя, а тест — проверять его через assert"', 33: 'try:\n    UserCreate(username="bob", email="bob@example.com", password="short")\n    assert False, "Пароль короче 8 символов должен вызывать ValueError"\nexcept ValueError:\n    pass', 38: '@log_call\ndef _add(a, b): return a + b\nassert _add(2, 3) == 5', 39: 'assert sub == "Developer", "Переменная sub должна содержать срез последних 9 символов (\'Developer\')"', 49: 'assert apply_discount(100.0, 15.0) == 85.0', 65: 'assert is_anagram("listen", "silent") is True and is_anagram("rat", "car") is False', 66: 'assert evens == [2, 4, 6, 8, 10], "Список evens должен содержать только чётные числа [2, 4, 6, 8, 10]"', 68: 'assert any(isinstance(n, _ast.Assert) for n in _ast.walk(_fn_nodes_test_username_validator[0])), "Параметризованный тест должен содержать проверку assert"', 71: '_arr = [1, 1, 2, 2, 3]; _k = remove_duplicates(_arr); assert _k == 3 and _arr[:3] == [1, 2, 3]', 72: 'assert (p.x, p.y, p.z) == (1.0, 2.5, -0.5) and hasattr(Point, "_fields"), "Создайте namedtuple Point и экземпляр p = Point(1.0, 2.5, -0.5)"', 73: '_arr = [0, 1, 0, 3, 12]; move_zeroes(_arr); assert _arr == [1, 3, 12, 0, 0]', 74: '_u_res = asyncio.run(fetch_user(1))\nassert isinstance(_u_res, dict) and _u_res.get("id") == 1, "fetch_user(1) должна возвращать словарь пользователя с id=1"', 75: '_root = TreeNode(2, TreeNode(1), TreeNode(3)); assert inorder_traversal(_root) == [1, 2, 3]', 80: '_r = TreeNode(6, TreeNode(2), TreeNode(8)); assert lowest_common_ancestor(_r, _r.left, _r.right) is _r', 89: 'assert two_sum([2, 7, 11, 15], 9) == [0, 1]', 93: '@timer\ndef _compute_test(x): return x * 3\nassert _compute_test(7) == 21 and _compute_test.__name__ == "_compute_test", "Декоратор @timer должен возвращать результат функции и сохранять __name__ через @wraps"', 105: 'assert top_k_frequent([1, 1, 1, 2, 2, 3], 2) == [1, 2], "top_k_frequent([1,1,1,2,2,3], 2) должна вернуть [1, 2]"', 108: '_r = TreeNode(1, TreeNode(2, TreeNode(3)), None); assert max_depth(_r) == 3', 110: '_c_test = make_counter(); assert [_c_test(), _c_test(), _c_test()] == [1, 2, 3], "make_counter() должна возвращать замыкание-счётчик, выдающее 1, 2, 3"', 118: 'class _FakeQ:\n    def filter_by(self, **kw):\n        class _R:\n            def first(self_r): return {"order_id": kw.get("id")}\n        return _R()\nclass _FakeDB:\n    def query(self, model): return _FakeQ()\n_q_obj = GetOrderByIdQuery(order_id=42)\nassert _q_obj.order_id == 42 and GetOrderByIdHandler(_FakeDB()).handle(_q_obj) == {"order_id": 42}, "Проверьте GetOrderByIdQuery(order_id) и GetOrderByIdHandler.handle()"', 120: 'assert three_sum([-1, 0, 1, 2, -1, -4]) == [[-1, -1, 2], [-1, 0, 1]], "three_sum([-1, 0, 1, 2, -1, -4]) должна вернуть [[-1, -1, 2], [-1, 0, 1]]"', 125: 'assert merge_k_sorted_lists([[1, 4, 5], [1, 3, 4], [2, 6]]) == [1, 1, 2, 3, 4, 4, 5, 6], "merge_k_sorted_lists должна сливать K отсортированных списков в один отсортированный"', 135: '@repeat(num_times=3)\ndef _ping_rep(lst): lst.append(1); return len(lst)\n_acc_r = []\nassert _ping_rep(_acc_r) == 3 and len(_acc_r) == 3, "Декоратор @repeat(3) должен вызывать функцию 3 раза"', 150: 'assert max_sub_array_of_size_k(3, [2, 1, 5, 1, 3, 2]) == 9, "max_sub_array_of_size_k(3, [2, 1, 5, 1, 3, 2]) должна вернуть 9"', 151: 'import io as _io, contextlib as _cl\n_buf_mro = _io.StringIO()\nwith _cl.redirect_stdout(_buf_mro):\n    Service().ping()\n_mro_lines = [l.strip() for l in _buf_mro.getvalue().splitlines() if l.strip()]\nassert _mro_lines == ["Service.ping", "MixinA.ping", "MixinB.ping", "Base.ping"], f"Цепочка вызовов super().ping() по MRO должна вывести Service -> MixinA -> MixinB -> Base, получено: {_mro_lines}"', 153: '_r = TreeNode(2, TreeNode(1), TreeNode(3)); assert is_valid_bst(_r) is True', 161: '_r = insert_into_bst(None, 5); _r = insert_into_bst(_r, 3); assert _r.val == 5 and _r.left.val == 3', 162: 'with redirect_stdout() as _cap_buf:\n    print("captured_text")\nassert _cap_buf.getvalue().strip() == "captured_text", "redirect_stdout() должен перехватывать вывод print в StringIO-буфер"', 164: '_ht = SimpleHashTable(size=4)\n_ht.put("a", 10); _ht.put("b", 20); _ht.put("a", 99)\nassert _ht.get("a") == 99 and _ht.get("b") == 20, "SimpleHashTable должна сохранять, обновлять и возвращать значения по ключу"', 173: 'assert length_of_longest_substring("abcabcbb") == 3 and length_of_longest_substring("bbbbb") == 1, "length_of_longest_substring(\'abcabcbb\') должна вернуть 3"', 177: 'assert Vector2D(1, 2) + Vector2D(3, 4) == Vector2D(4, 6) and Vector2D(1, 2) != Vector2D(1, 3), "Проверьте работу операторов __add__ и __eq__ в Vector2D"', 185: '_mf = MedianFinder()\n_mf.add_num(1); _mf.add_num(2)\nassert _mf.find_median() == 1.5\n_mf.add_num(3)\nassert _mf.find_median() == 2.0, "MedianFinder должен корректно находить медиану для чётного и нечётного числа элементов"', 195: 'class _DummyCur2:\n    def __init__(self): self.queries = []\n    def execute(self, q, p=None): self.queries.append((q, p))\n    def __enter__(self): return self\n    def __exit__(self, *a): pass\nclass _DummyConn2:\n    def __init__(self): self.cur = _DummyCur2()\n    def cursor(self): return self.cur\n    def __enter__(self): return self\n    def __exit__(self, *a): pass\n_dc2 = _DummyConn2()\nsafe_transfer(_dc2, 20, 10, 50.0)\nassert len(_dc2.cur.queries) >= 4 and _dc2.cur.queries[0][1] == (10,) and _dc2.cur.queries[1][1] == (20,), "safe_transfer должна блокировать счета через SELECT ... FOR UPDATE в порядке возрастания ID (сначала 10, затем 20)"', 197: 'assert greet("User") == "<b><i>Hello, User</i></b>" and greet.__name__ == "greet", "Функция greet должна быть обёрнута в @bold и @italic с сохранением __name__ через @wraps"', 198: '_r = TreeNode(1, TreeNode(2), TreeNode(2)); assert is_symmetric(_r) is True', 200: 'assert isinstance(stats, dict) and "total_bonus" in stats, "stats должен быть словарём результата User.objects.aggregate(total_bonus=...)"', 203: 'assert max_area([1, 8, 6, 2, 5, 4, 8, 3, 7]) == 49, "max_area([1,8,6,2,5,4,8,3,7]) должна вернуть 49"', 207: '_r = TreeNode(2, TreeNode(1), TreeNode(3)); assert inorder_iterative(_r) == [1, 2, 3]', 209: 'assert paginate_offset(list(range(1, 26)), page=2, page_size=10) == {"items": list(range(11, 21)), "total": 25, "page": 2, "page_size": 10, "total_pages": 3} and paginate_offset([], 1, 5) == {"items": [], "total": 0, "page": 1, "page_size": 5, "total_pages": 1}, "Проверьте работу функции paginate_offset(items, page, page_size)"', 210: 'assert topological_sort(4, [[1, 0], [2, 0], [3, 1], [3, 2]]) in ([0, 1, 2, 3], [0, 2, 1, 3]) and topological_sort(2, [[1, 0], [0, 1]]) == [], "topological_sort должна возвращать топологический порядок узлов или [] при цикле"', 217: '_pg = prime_generator(); assert [next(_pg) for _ in range(10)] == [2, 3, 5, 7, 11, 13, 17, 19, 23, 29], "prime_generator() должен генерировать простые числа 2, 3, 5, 7..."', 218: '_lru = LRUCache(2)\n_lru.put(1, 10); _lru.put(2, 20)\nassert _lru.get(1) == 10\n_lru.put(3, 30)\nassert _lru.get(2) == -1 and _lru.get(3) == 30, "LRUCache должен вытеснять давно не использованный ключ (2) при превышении capacity"', 220: 'assert min_sub_array_len(7, [2, 3, 1, 2, 4, 3]) == 2 and min_sub_array_len(100, [1, 2, 3]) == 0, "min_sub_array_len(7, [2,3,1,2,4,3]) должна вернуть 2"', 227: '_pq = PriorityQueue()\n_pq.push("low", 10); _pq.push("high", 1); _pq.push("mid", 5)\nassert [_pq.pop(), _pq.pop(), _pq.pop()] == ["high", "mid", "low"], "PriorityQueue.pop() должен извлекать элементы в порядке возрастания числа priority"', 230: 'class _DummySess: pass\n_tx = Transaction(_DummySess())\nassert _tx.__enter__() is _tx.session and _tx.__exit__(None, None, None) is True and _tx.__exit__(ValueError, ValueError("err"), None) is False, "Transaction.__exit__ должен возвращать True при успехе и False при исключении"', 245: 'assert Dog("Рекс").speak() == "Рекс лает" and Cat("Мурка").speak() == "Мурка мяукает" and Animal("Существо").speak() == "Существо издаёт звук", "Проверьте методы speak() у классов Animal, Dog и Cat"', 253: 'assert format_event("login", "auth", ip="127.0.0.1") == {"event": "login", "tags": ["auth"], "meta": {"ip": "127.0.0.1"}}, "format_event должна возвращать словарь события"', 255: 'assert first_three == [10, 20, 30] and last_two == [50, 60], "first_three должен быть [:3], last_two должен быть [-2:]"', 256: 'assert squares == [1, 4, 9, 16, 25], "squares должен содержать список квадратов чисел [1, 4, 9, 16, 25]"', 257: 'assert retries == 3 and config.get("timeout") == 30, "retries должен получить дефолтное значение 3"', 258: 'assert isinstance(point_list, list) and point_list == [99, 20], "Список point_list должен содержать [99, 20]"\nassert isinstance(point_tuple, tuple) and point_tuple == (10, 20), "Кортеж point_tuple должен быть (10, 20)"\nassert isinstance(cache, dict) and cache.get(point_tuple) == "запись в кэше", "Словарь cache должен содержать point_tuple как ключ со значением \'запись в кэше\'"', 260: 'assert hasattr(match, "group") and match.group() == "alex@example.com", "Переменная match должна содержать объект совпадения re.Match для \'alex@example.com\'"', 261: 'assert isinstance(json_string, str) and json.loads(json_string) == data and restored == data, "Проверьте сериализацию json.dumps(data) и десериализацию json.loads(json_string)"', 262: 'assert add_item("apple") == ["apple"] and add_item("banana") == ["banana"], "Функция add_item не должна сохранять элементы между вызовами по умолчанию"', 263: 'assert isinstance(access_levels, dict) and access_levels.get(permissions_read) == "гость" and access_levels.get(permissions_admin) == "администратор", "Словарь access_levels должен сопоставлять permissions_read -> \'гость\' и permissions_admin -> \'администратор\'"', 264: 'assert isinstance(user, dict) and len(user) >= 2 and "items" in __USER_CODE__, "Определите непустой словарь user и переберите его через user.items()"', 265: 'assert list(CountUp(5)) == [1, 2, 3, 4, 5], "Итератор CountUp(5) должен выдавать числа [1, 2, 3, 4, 5]"', 266: 'assert list(fibonacci(7)) == [0, 1, 1, 2, 3, 5, 8], "Генератор fibonacci(7) должен выдавать [0, 1, 1, 2, 3, 5, 8]"', 267: 'assert isinstance(shallow, list) and isinstance(deep, list) and deep == [[1, 2, 77], [3, 4]] and original[0][:2] == [1, 2] and 77 not in original[0], "Глубокая копия deep не должна изменять вложенный список original"', 270: 'assert greet("Мир", greeting="Хай") == "Хай, Мир!", "Декоратор trace должен возвращать результат вызова функции greet"', 274: 'assert hasattr(match, "groupdict") and match.groupdict() == {"date": "2026-09-17", "time": "14:23:01", "level": "ERROR", "message": "Database connection failed"}, "Переменная match должна быть результатом re.match(pattern, log_line)"', 280: 'assert errors == [{"date": "2026-09-17", "time": "14:23:01", "level": "ERROR", "message": "Database connection failed"}, {"date": "2026-09-17", "time": "14:23:07", "level": "ERROR", "message": "Timeout on external API"}], "parse_errors(log_lines) должна выдавать словари для записей с уровнем ERROR"', 283: 'assert is_valid_username("alex123") is True and is_valid_username("a") is False, "Имя пользователя должно валидироваться регулярным выражением"', 286: 'assert dict(grouped) == {"a": ["apple", "avocado"], "b": ["banana", "blueberry"], "c": ["cherry"]}, "Сгруппируйте слова по первой букве в defaultdict(list)"', 287: 'assert isinstance(binary_data, (bytes, bytearray)) and isinstance(restored, User) and restored.name == "Alex" and restored.age == 30, "Проверьте сериализацию объекта User через pickle.dumps и загрузку через pickle.loads"', 290: '_seq = Sequence([10, 20, 30, 40, 50]); assert len(_seq) == 5 and _seq[1] == 20 and _seq[1:4] == [20, 30, 40] and _seq[::-1] == [50, 40, 30, 20, 10], "Класс Sequence должен поддерживать len() и срезы через __getitem__"', 291: 'assert add(2, 3) == 5, "Функция add(a, b) должна возвращать сумму a + b"', 295: '_cfg, _errs = parse_config(["DEBUG=true", "# comment", "PORT=8080", "bad line"]); assert _cfg == {"DEBUG": "true", "PORT": "8080"} and len(_errs) == 1 and "bad line" in _errs[0], "Проверьте разбор валидных пар KEY=VALUE и сбор ошибок в parse_config()"', 297: 'assert isinstance(cart, list) and "banana" in cart and "cherry" in cart and "date" in cart and len(cart) >= 4, "Дополните список cart через append и extend"', 298: 'assert isinstance(data, list) and len(data) > 3 and any(isinstance(n, _ast.NamedExpr) for n in _ast.walk(_ast.parse(__USER_CODE__))), "Определите список data (длиной > 3) и используйте моржовый оператор :="', 299: 'assert best_name == "Bob" and best_score == 92, "Лучший студент должен быть best_name=\'Bob\', best_score=92"', 300: 'assert a == [1, 2, 3] and b is a and c == a and c is not a, "b должна ссылаться на тот же список (b = a), а c должна быть независимой копией (c = a.copy())"', 301: 'assert count == 3, "Количество непустых строк count должно быть равно 3"', 302: 'assert emails == ["alex@example.com", "nina@test.org"] and any(isinstance(n, _ast.NamedExpr) for n in _ast.walk(_ast.parse(__USER_CODE__))), "Список emails должен быть равен [\'alex@example.com\', \'nina@test.org\'] с использованием :="', 303: '_pl = Playlist(["Song A", "Song B", "Song C"]); assert len(_pl) == 3 and ("Song B" in _pl) is True and ("Song X" in _pl) is False and _pl[0] == "Song A", "Проверьте реализацию __len__, __contains__ и __getitem__ в классе Playlist"', 304: 'assert [tuple(r) for r in transposed] == [(1, 4), (2, 5), (3, 6)], "Транспонированная матрица должна содержать [(1, 4), (2, 5), (3, 6)]"', 305: 'assert merge_unique_lines("a.txt", "b.txt") == ["error: timeout", "error: 404", "error: 500"], "merge_unique_lines должна возвращать список уникальных непустых строк с сохранением порядка"', 306: 'assert hasattr(BankAccount, "_BankAccount__balance") or "_BankAccount__balance" in BankAccount(100).__dict__, "Атрибут баланса должен использовать name mangling __balance"', 307: '_tr = Tracked("demo"); assert isinstance(_tr, Tracked) and getattr(_tr, "name", None) == "demo", "__new__ должен возвращать super().__new__(cls), а __init__ — сохранять self.name = name"', 308: 'assert Temperature(0).to_fahrenheit() == 32.0 and Temperature(100).to_fahrenheit() == 212.0, "to_fahrenheit() должен переводить градусы Цельсия по формуле C * 9 / 5 + 32"', 309: 'assert callable(greet) and greet("мир") == "Привет, мир!", "Функция greet(name) должна возвращать приветственную строку"', 310: 'assert slow_square(4) == 16 and slow_square(4) == 16 and hasattr(slow_square, "cache_info") and slow_square.cache_info().hits >= 1, "Функция slow_square(n) должна возвращать n ** 2 и быть обёрнута в @lru_cache"', 313: 'assert len(funcs_broken) == 3 and [f() for f in funcs_broken] == [2, 2, 2] and len(funcs_fixed) == 3 and [f() for f in funcs_fixed] == [0, 1, 2], "funcs_broken должен возвращать [2, 2, 2], а funcs_fixed с lambda i=i: i — [0, 1, 2]"', 314: 'assert power(2, 3) == 8 and square(5) == 25 and cube(2) == 8, "power(base, exponent) должна возвращать base ** exponent, а square и cube — фиксировать exponent=2 и exponent=3 через partial"', 315: '_inc_fn = make_counter(); assert [_inc_fn(), _inc_fn()] == [1, 2] and counter >= 2, "increment_global() должна увеличивать глобальный counter, а make_counter() — возвращать замыкание с nonlocal count"', 316: '_acc = Account("Alex", 100); assert _acc.owner == "Alex" and _acc._balance == 100 and _acc._Account__pin == "1234", "В Account.__init__ задайте self.owner = owner, self._balance = balance и self.__pin = \'1234\'"', 317: '_pt = Point(1, 2); assert repr(_pt) == "Point(x=1, y=2)" and str(_pt) == "Point(x=1, y=2)", "Point.__repr__ должен возвращать \'Point(x=1, y=2)\'"', 318: 'assert Money(100) == Money(100) and getattr(Money, "__hash__", None) is None, "Переопределение __eq__ без __hash__ в Money должно обнулять __hash__"\nassert MoneyFixed(100) == MoneyFixed(100) and hash(MoneyFixed(100)) == hash(100), "В MoneyFixed должны быть согласованно реализованы __eq__ и __hash__"', 322: 'assert add(2, 3) == 5 and greet("Алекс") == "Привет, Алекс!", "Декоратор @announce должен возвращать результат декорируемой функции"', 323: 'assert add(5, 3) == 8 and sub(5, 3) == 2 and mul(5, 3) == 15, "Функции add, sub, mul должны возвращать сумму, разность и произведение"', 324: '_calls_324 = []\n@repeat(3)\ndef _test_rep324(): _calls_324.append(1)\n_test_rep324()\nassert len(_calls_324) == 3, "Декоратор @repeat(3) должен выполнять функцию 3 раза"', 325: '_d = make_multiplier(2); _t = make_multiplier(3); assert _d(5) == 10 and _t(5) == 15, "make_multiplier(factor) должна возвращать функцию, умножающую аргумент на factor"', 326: 'assert text().lower() == "<b><i>привет</i></b>", "Двойной декоратор @bold и @italic над text() должен вернуть \'<b><i>Привет</i></b>\'"', 327: 'assert list(only_positive(double_values(numbers(5)))) == [2, 4, 6, 8], "Конвейер генераторов only_positive(double_values(numbers(5))) должен выдавать [2, 4, 6, 8]"', 328: '_pr = primes(); assert [next(_pr) for _ in range(5)] == [2, 3, 5, 7, 11], "Бесконечный генератор primes() должен выдавать первые 5 простых чисел [2, 3, 5, 7, 11]"', 331: 'with DatabaseConnection() as _dbc:\n    assert getattr(_dbc, "connected", False) is True, "Внутри блока with атрибут db.connected должен быть True"\nassert getattr(_dbc, "connected", True) is False, "После выхода из блока with атрибут db.connected должен сбрасываться в False"', 335: 'assert hasattr(match, "group") and match.group("level") == "WARNING" and match.group("message") == "Диск заполнен на 90%", "Переменная match должна быть результатом re.match(pattern, log)"', 337: 'assert custom_encoder(datetime(2026, 9, 19, 10, 0)) == "2026-09-19T10:00:00", "custom_encoder должен сериализовать datetime через .isoformat()"', 339: 'assert sum_loop(10) == 45 and sum_builtin(10) == 45, "Функции sum_loop(n) и sum_builtin(n) должны возвращать сумму чисел от 0 до n-1"', 340: 'assert slow_function() == sum(i ** 2 for i in range(1000)), "slow_function() должна возвращать сумму квадратов чисел range(1000)"', 341: 'assert c1.count == 2 and c2.count == 1, "Счетчики независимых экземпляров c1 и c2 должны быть изолированы"', 342: '_res_obj = Resource("файл.txt"); assert getattr(_res_obj, "name", None) == "файл.txt", "В Resource.__init__ сохраните self.name = name"', 343: 'assert rex.bark() == Dog.bark(rex) == "Рекс гавкает!", "Вызов rex.bark() и Dog.bark(rex) должны возвращать одинаковый результат"', 344: '_sc = ShoppingCart(); _sc.add("хлеб"); assert repr(_sc) == "ShoppingCart([\'хлеб\'])", "Метод ShoppingCart.__repr__ должен возвращать строку вида ShoppingCart([\'хлеб\'])"', 345: 'assert repr(Age(25)) == "Age(25)"\ntry:\n    Age(-5)\n    assert False, "Отрицательный возраст должен вызывать ValueError"\nexcept ValueError:\n    pass', 350: '_b = BaseRecord(1); _a = AuditRecord(42); _c = CacheRecord(77); assert _b.record_id == 1 and not hasattr(_b, "__dict__") and not hasattr(_a, "__dict__") and not hasattr(_c, "__dict__") and weakref.ref(_c)() is _c', 351: 'assert divide_safe(10, 2) == 5.0 and any(isinstance(n, _ast.With) for n in _ast.walk(_fn_nodes_test_divide_by_zero_raises[0])), "Реализуйте divide_safe и проверку через with pytest.raises(ValueError)"', 352: 'assert abs(calculate_tax(1.0) - 0.3) < 1e-6 and any(isinstance(n, _ast.Assert) for n in _ast.walk(_fn_nodes_test_calculate_tax_float_precision[0])), "Реализуйте calculate_tax и проверку через assert ... == pytest.approx(0.3)"', 353: '_gen_db = db_conn()\n_c_inst = next(_gen_db)\nassert _c_inst.closed is False and _c_inst.in_tx is True\ntry:\n    next(_gen_db)\nexcept StopIteration:\n    pass\nassert _c_inst.closed is True and _c_inst.in_tx is False, "Фикстура db_conn должна делать yield соединения, а после yield вызывать rollback() и close()"', 354: '_p_out = save_user_report(_MemPath("/tmp/t"), "alex", 95); assert _p_out.read_text() == "User: alex, Score: 95" and any(isinstance(n, _ast.Assert) for n in _ast.walk(_fn_nodes_test_save_user_report[0])), "save_user_report должна записывать \'User: <username>, Score: <score>\' в файл <username>.txt"', 355: 'assert get_api_dsn() == "https://localhost:8000/v1" and any(isinstance(n, _ast.Assert) for n in _ast.walk(_fn_nodes_test_get_api_dsn_custom_env[0])), "get_api_dsn() должна формировать URL из API_HOST и API_PORT, а тест — проверять подмену через monkeypatch.setenv"', 359: 'assert any(isinstance(n, _ast.Assert) for n in _ast.walk(_fn_nodes_test_large_refund_logs_warning[0])), "Тест test_large_refund_logs_warning должен проверять caplog через assert"', 360: 'assert parse_age(" 25 ") == 25 and any(isinstance(n, _ast.Assert) for n in _ast.walk(_fn_nodes_test_parse_age_valid[0])), "Реализуйте parse_age(raw) и проверку assert parse_age(raw_input) == expected"', 361: 'assert any(isinstance(n, _ast.Assert) for n in _ast.walk(_fn_nodes_test_admin_permissions[0])), "Фикстура make_user должна возвращать фабрику пользователей, а тест — проверять созданные словари через assert"', 362: '_mg = AsyncMock(spec=PaymentGateway)\n_mg.charge.return_value = {"transaction_id": "tx_99"}\nassert asyncio.run(checkout_order(_mg, 1, 500)) == "tx_99", "checkout_order должна вызывать await gateway.charge(...) и возвращать transaction_id"', 363: 'assert UserService().activate_user(1) is True and "create_autospec" in __USER_CODE__, "Реализуйте activate_user и создайте строгий мок через create_autospec(UserService, instance=True)"', 366: 'assert build_backup_path("/var/data/reports/monthly_2026.csv") == {"name": "monthly_2026.csv", "stem": "monthly_2026", "suffix": ".csv", "parent": "/var/data/reports", "backup": "/var/data/reports/monthly_2026_backup.bak"} and "with_suffix" in str(__USER_CODE__), "Функция build_backup_path должна разбирать путь и формировать backup-путь через with_suffix(\'.bak\')"', 374: 'assert flatten_batches([[1, 2], [], [3, 4, 5]]) == [1, 2, 3, 4, 5], "flatten_batches должна уплощать список батчей через chain.from_iterable"', 388: 'assert read_me({"id": 7, "role": "admin"}) == {"user_id": 7, "role": "admin"} and any(isinstance(n, _ast.Assert) for n in _ast.walk(_fn_nodes_test_read_me_with_dependency_override[0])), "Эндпоинт /me должен возвращать {\'user_id\': user[\'id\'], \'role\': user[\'role\']}"', 397: 'async def _test_asgi():\n    _ev = []\n    async def _send(e): _ev.append(e)\n    async def _r1(): return {"type": "lifespan.startup"}\n    await asgi_app({"type": "lifespan"}, _r1, _send)\n    async def _r2(): return {"type": "http.request"}\n    await asgi_app({"type": "http", "path": "/ping"}, _r2, _send)\n    return _ev\n_evs = asyncio.run(_test_asgi())\nassert any(e.get("type") == "lifespan.startup.complete" for e in _evs) and json.loads(_evs[-1]["body"].decode()) == {"path": "/ping", "db": True}, "asgi_app должна обрабатывать lifespan.startup и возвращать JSON с path и db"', 399: 'async def _test_ws_mgr():\n    _m = ConnectionManager()\n    _w1, _w2 = FakeWebSocket("A"), FakeWebSocket("B")\n    await _m.connect("r1", _w1); await _m.connect("r1", _w2)\n    await _m.broadcast("r1", "msg1")\n    _m.disconnect("r1", _w2)\n    await _m.broadcast("r1", "msg2")\n    return _w1.inbox, _w2.inbox\nassert asyncio.run(_test_ws_mgr()) == (["msg1", "msg2"], ["msg1"]), "Проверьте методы connect, disconnect и broadcast в ConnectionManager и FakeWebSocket"'})
    if tid in functional_extra:
        checks.append(functional_extra[tid])

    return 'import ast as _ast\n' + '\n'.join(checks)

def _is_literal_or_setup_expr(node):
    if isinstance(node, (ast.Constant, ast.List, ast.Dict, ast.Set, ast.Tuple)):
        return True
    if isinstance(node, ast.Call):
        func_name = ast.unparse(node.func)
        if any(setup_kw in func_name for setup_kw in [
            'Redis', 'datetime', 'date', 'frozenset', 'defaultdict', 'deque',
            'Counter', 'compile', 'range', 'StringIO', 'BytesIO'
        ]):
            return True
    return False

def build_starter_for_task(t):
    tid = t['id']
    c = clean_ref_code(tid, t['code'])
    tree = ast.parse(c)
    lines = []

    last_def_idx = -1
    for idx_n, n in enumerate(tree.body):
        if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
            last_def_idx = idx_n

    if last_def_idx >= 0:
        for _idx_n, n in enumerate(tree.body[:last_def_idx + 1]):
            if isinstance(n, (ast.Import, ast.ImportFrom, ast.Assign, ast.AnnAssign)):
                lines.append(ast.unparse(n))
            elif isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef)):
                n_copy = copy.deepcopy(n)
                n_copy.body = [ast.Pass()]
                lines.append(ast.unparse(n_copy))
            elif isinstance(n, ast.ClassDef):
                n_copy = copy.deepcopy(n)
                methods = [m for m in n_copy.body if isinstance(m, (ast.FunctionDef, ast.AsyncFunctionDef))]
                if methods and tid != 25:
                    new_body = []
                    for item in n_copy.body:
                        if isinstance(item, (ast.FunctionDef, ast.AsyncFunctionDef)):
                            item_copy = copy.deepcopy(item)
                            item_copy.body = [ast.Pass()]
                            new_body.append(item_copy)
                        elif isinstance(item, (ast.Assign, ast.AnnAssign, ast.ClassDef)):
                            new_body.append(item)
                    n_copy.body = new_body or [ast.Pass()]
                else:
                    n_copy.body = [ast.Pass()]
                lines.append(ast.unparse(n_copy))
    else:
        import_lines = []
        for n in tree.body:
            if isinstance(n, (ast.Import, ast.ImportFrom)):
                import_lines.append(ast.unparse(n))
        if import_lines:
            lines.extend(import_lines)
            lines.append('')

        all_assigns = []
        for n in tree.body:
            if isinstance(n, ast.Assign):
                targets = []
                for tg in n.targets:
                    if isinstance(tg, ast.Name) and not tg.id.startswith('_'):
                        targets.append(tg.id)
                    elif isinstance(tg, ast.Tuple):
                        for el in tg.elts:
                            if isinstance(el, ast.Name) and not el.id.startswith('_'):
                                targets.append(el.id)
                if targets:
                    all_assigns.append((targets, n.value, n))
            elif isinstance(n, ast.AnnAssign) and isinstance(n.target, ast.Name) and not n.target.id.startswith('_'):
                all_assigns.append(([n.target.id], n.value, n))

        multiline_str_vars = {
            'sql', 'dockerfile', 'github_actions_yaml', 'volumes_config',
            'nginx_config', 'html', 'json_str', 'schema', 'config_yaml'
        }

        if len(all_assigns) == 1 and all_assigns[0][0][0] in multiline_str_vars:
            tg = all_assigns[0][0][0]
            lines.append(f'{tg} = """\n\n"""')
        elif len(all_assigns) == 1:
            tgs, _, _ = all_assigns[0]
            for tg in tgs:
                lines.append(f'{tg} = None')
        else:
            for i, (tgs, val_node, orig_node) in enumerate(all_assigns):
                is_last = (i == len(all_assigns) - 1)
                if not is_last and _is_literal_or_setup_expr(val_node):
                    lines.append(ast.unparse(orig_node))
                else:
                    for tg in tgs:
                        if tg in multiline_str_vars:
                            lines.append(f'{tg} = """\n\n"""')
                        else:
                            lines.append(f'{tg} = None')

    res = '\n'.join(lines).strip()
    res = re.sub(r'#\s*TODO.*', '', res)
    res = '\n'.join(line.rstrip() for line in res.split('\n'))
    return res

def generate_pedagogical_hint(t):
    title = (t.get('title') or '').lower()
    tier = t.get('tier', 'Уровень 1')
    
    if 'палиндром' in title or 'palindrome' in title:
        return 'Шаг 1: Очисти строку (приведи к нижнему регистру, убери пробелы). Шаг 2: Используй два указателя (с начала и конца) и сдвигай их навстречу, проверяя совпадение символов.'
    if 'бинарный поиск' in title or 'binary_search' in title:
        return 'Шаг 1: Задай границы left = 0 и right = len(arr) - 1. Шаг 2: В цикле while left <= right вычисляй mid = (left + right) // 2. Шаг 3: Сравнивай элемент с target и сдвигай границы.'
    if 'стек' in title or 'stack' in title:
        return 'Шаг 1: Храни элементы во внутреннем списке self._items. Шаг 2: push добавляет через append(), pop удаляет с конца через pop() с проверкой на пустоту, peek возвращает последний элемент.'
    if 'очеред' in title or 'queue' in title:
        return 'Шаг 1: Используй список или collections.deque. Шаг 2: Добавляй в конец (append), извлекай из начала (popleft / pop(0)) с валидацией непустого состояния.'
    if 'разворот списка' in title or '[::-1]' in title or 'срез' in title:
        return 'Синтаксис срезов в Python: seq[start:stop:step]. Для получения инвертированной копии списка используй отрицательный шаг [::-1].'
    if 'get(' in title or 'словаря через get' in title:
        return 'Метод d.get(key, default) безопасно возвращает значение по ключу, а если ключ не найден в словаре — возвращает указанный default без вызова KeyError.'
    if 'inner join' in title:
        return 'Шаг 1: Укажи нужные поля в SELECT. Шаг 2: В секции FROM задай первую таблицу. Шаг 3: Свяжи со второй через INNER JOIN ... ON и добавь фильтр WHERE.'
    if 'left join' in title:
        return 'Шаг 1: Объедини таблицы через LEFT JOIN ... ON по первичному и внешнему ключу. Шаг 2: Чтобы найти записи без соответствий, проверь в WHERE поле правой таблицы: WHERE right_table.id IS NULL.'
    if 'dockerfile' in title:
        return 'Шаг 1: Задай сборочный этап (FROM python:... AS builder). Шаг 2: Установи рабочую директорию WORKDIR и скопируй файлы. Шаг 3: Скопируй собранные артефакты в чистый финальный образ.'
    if 'ddl' in title or 'создания таблиц' in title or 'create table' in title:
        return 'Шаг 1: Используй CREATE TABLE name (колонка ТИП ОГРАНИЧЕНИЕ). Шаг 2: Задай PRIMARY KEY и связи с родительскими таблицами через REFERENCES.'
    if 'b-tree' in title or 'индекс' in title:
        return 'Синтаксис создания индекса: CREATE INDEX idx_name ON table_name USING btree (column_name);'
    if 'pytest.raises' in title:
        return 'Используй контекстный менеджер with pytest.raises(ExpectedException) as exc_info: и проверяй текст ошибки через str(exc_info.value).'
    if 'pytest.approx' in title:
        return 'Для сравнения чисел с плавающей точкой используй pytest.approx: assert actual == pytest.approx(expected, rel=1e-3).'
    if '@pytest.fixture' in title or 'фикстур' in title:
        return 'Шаг 1: Оберни вспомогательную функцию декоратором @pytest.fixture. Шаг 2: Укажи имя фикстуры в качестве аргумента тестовой функции def test_*(fixture_name).'
    if 'pathlib' in title or 'файловый путь' in title:
        return 'Используй модуль pathlib.Path: методы .suffix (текущее расширение) и .with_suffix(".новое_расширение") возвращают обновлённый объект пути.'
    if 'декоратор' in title or 'decorator' in title:
        return 'Шаг 1: Определи функцию-декоратор, принимающую func. Шаг 2: Внутри объяви wrapper(*args, **kwargs), вызови func и верни результат. Шаг 3: Верни wrapper.'
    if '@dataclass' in title or 'датакласс' in title:
        return 'Импортируй dataclass из модуля dataclasses. Примени декоратор @dataclass к классу и объяви поля с явными аннотациями типов.'
    if 'два указателя' in title or 'двумя указателями' in title:
        return 'Шаг 1: Инициализируй два указателя (например, left = 0 и right = len(seq) - 1). Шаг 2: В цикле двигай указатели навстречу друг другу в зависимости от условия.'
    if 'транзакци' in title or 'transaction' in title:
        return 'Шаг 1: Открой транзакционный блок (BEGIN). Шаг 2: Выполни операции. Шаг 3: Зафиксируй изменения через COMMIT или откати через ROLLBACK при ошибке.'
    if 'redis' in title:
        return 'Используй стандартные команды Redis-клиента: r.set(key, value), r.get(key) и r.expire(key, seconds).'
    if '__repr__' in title:
        return 'Метод __repr__(self) должен возвращать точную, понятную разработчику строку вида ClassName(attr=val, ...), однозначно отражающую состояние объекта.'
    if 'кортеж' in title or 'tuple' in title or 'хешируемост' in title:
        return 'Список (list) — изменяемый тип данных (mutable), он не хешируется и не может быть ключом словаря. Кортеж (tuple) — неизменяемый (immutable), поэтому он хешируем и может использоваться как ключ кэша cache = {point_tuple: "..."}.'
    if 'равенство' in title or ('==' in title and 'is' in title):
        return 'Оператор == сравнивает значения объектов, а оператор is проверяет идентичность адресов в памяти id(x) == id(y). При c = a переменная c указывает на тот же объект.'
    if '__name__' in title:
        return 'Условие if __name__ == "__main__": проверяет, запущен ли скрипт напрямую в консоли или импортирован как модуль.'
    if 'первого класса' in title or 'first-class' in title:
        return 'В Python функции являются объектами первого класса: их можно присваивать переменным, сохранять в списки/словари и передавать аргументами.'
    if 'form-data' in title or 'urlencode' in title:
        return 'Шаг 1: Декодируй байты body_bytes.decode("utf-8"). Шаг 2: Вызови urllib.parse.parse_qs. Шаг 3: Распакуй одиночные элементы списков.'

    return f'Шаг 1: Проверь сигнатуру и входные типы данных ({tier}). Шаг 2: Обработай граничные случаи (пустые коллекции, None, неверные типы). Шаг 3: Сформируй и верни ожидаемый результат.'

_TASK_OVERRIDES = {
    1: {
        'title': 'Напишите INNER JOIN двух связанных таблиц',
        'desc': '<p><strong>Задание:</strong> Напишите SQL-запрос выборки в строковой переменной <code>sql</code>, объединяющий таблицы <code>users</code> (алиас <code>u</code>) и <code>orders</code> (алиас <code>o</code>) через <code>INNER JOIN</code> по ключу <code>u.id = o.user_id</code>.</p><p class=\'meta\'>Выберите столбцы <code>u.username</code>, <code>o.id AS order_id</code>, <code>o.total_amount</code>, <code>o.status</code> и отфильтруйте заказы со статусом <code>\'completed\'</code>.</p>',
    },
    3: {
        'title': 'Напишите production Dockerfile для Python приложения',
        'desc': '<p><strong>Задание:</strong> Напишите многоэтапный production <code>Dockerfile</code> в строковой переменной <code>dockerfile</code> для Python-приложения на базе FastAPI/Uvicorn.</p><p class=\'meta\'>Первый этап <code>builder</code>: базовый образ <code>python:3.12-slim-bookworm</code>, рабочая директория <code>/app</code>, установка Poetry и экспорт <code>requirements.txt</code>. Финальный этап: установка зависимостей без кэша, запуск от непривилегированного пользователя <code>appuser</code>, порт <code>8000</code> и запуск <code>uvicorn main:app</code>.</p>',
    },
    4: {
        'title': 'Напишите DDL создания таблиц пользователей и профилей (1:1)',
        'desc': '<p><strong>Задание:</strong> Напишите DDL-запрос в строковой переменной <code>sql</code> для создания двух связанных таблиц со связью 1:1 (пользователи и профили).</p><p class=\'meta\'>Таблица <code>users</code>: поля <code>id SERIAL PRIMARY KEY</code>, <code>email VARCHAR(255) UNIQUE NOT NULL</code>, <code>created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP</code>.<br>Таблица <code>profiles</code>: <code>user_id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE</code>, <code>first_name VARCHAR(100)</code>, <code>last_name VARCHAR(100)</code>, <code>bio TEXT</code>.</p>',
    },
    8: {
        'title': 'Создайте индекс B-Tree по полю email',
        'desc': '<p><strong>Задание:</strong> Напишите SQL-команду создания B-Tree индекса в строковой переменной <code>sql</code>.</p><p class=\'meta\'>Создайте индекс с именем <code>idx_users_email</code> для таблицы <code>users</code> по столбцу <code>email</code> методом <code>USING btree</code>.</p>',
    },
    12: {
        'title': 'Создайте составной первичный ключ из двух полей',
        'desc': '<p><strong>Задание:</strong> Напишите DDL-запрос создания таблицы позиций заказа <code>order_items</code> с составным первичным ключом в переменной <code>sql</code>.</p><p class=\'meta\'>Поля таблицы: <code>order_id INTEGER NOT NULL</code>, <code>item_id INTEGER NOT NULL</code>, <code>quantity INTEGER NOT NULL DEFAULT 1</code>, <code>price NUMERIC(10, 2) NOT NULL</code>. Задайте составной первичный ключ <code>PRIMARY KEY (order_id, item_id)</code>.</p>',
    },
    20: {
        'title': 'Разворот списка срезом [::-1]',
        'desc': '<p><strong>Задание:</strong> Создайте исходный список чисел <code>original</code> и получите его инвертированную копию <code>reversed_list</code> с помощью шага среза <code>[::-1]</code>.</p>',
    },
    24: {
        'title': 'Напишите SELECT с условиями WHERE и сортировкой ORDER BY',
        'desc': '<p><strong>Задание:</strong> Напишите SQL-запрос выборки пользователей в переменной <code>sql</code>.</p><p class=\'meta\'>Выберите столбцы <code>id</code>, <code>username</code>, <code>email</code>, <code>created_at</code> из таблицы <code>users</code>, где <code>is_active = TRUE</code>, отсортируйте по <code>created_at DESC</code> и ограничьте вывод <code>LIMIT 10</code>.</p>',
    },
    30: {
        'title': 'Напишите подзапрос в секции WHERE с оператором IN',
        'desc': '<p><strong>Задание:</strong> Напишите SQL-запрос выборки курсов с подзапросом в условии WHERE в переменной <code>sql</code>.</p><p class=\'meta\'>Выберите <code>title</code> и <code>price</code> из таблицы <code>courses</code>, где <code>author_id</code> входит (<code>IN</code>) в список идентификаторов верифицированных авторов из таблицы <code>authors</code> (<code>WHERE is_verified = TRUE</code>).</p>',
    },
    42: {
        'title': 'Рассчитайте средний чек и число уникальных покупателей',
        'desc': '<p><strong>Задание:</strong> Напишите SQL-запрос расчета аналитических метрик в переменной <code>sql</code>.</p><p class=\'meta\'>Из таблицы <code>orders</code> для заказов со статусом <code>\'completed\'</code> вычислите средний чек <code>ROUND(AVG(total_amount), 2) AS avg_order_value</code> и количество уникальных покупателей <code>COUNT(DISTINCT user_id) AS unique_customers</code>.</p>',
    },
    46: {
        'title': 'Найдите и удалите неиспользуемые индексы в базе',
        'desc': '<p><strong>Задание:</strong> Напишите системный SQL-запрос в переменной <code>sql</code> для выявления неиспользуемых индексов в базе PostgreSQL.</p><p class=\'meta\'>Используйте представление <code>pg_stat_user_indexes</code>. Выберите <code>schemaname</code>, <code>relname AS table_name</code>, <code>indexrelname AS index_name</code>, <code>idx_scan</code> для индексов, у которых число сканирований <code>idx_scan = 0</code> и имя индекса не оканчивается на первичный ключ (<code>indexrelname NOT LIKE \'%_pkey\'</code>).</p>',
    },
    51: {
        'title': 'Используйте Savepoints для частичного отката операций',
        'desc': '<p><strong>Задание:</strong> Напишите последовательность команд транзакции с точкой сохранения в переменной <code>sql</code>.</p><p class=\'meta\'>Начните транзакцию <code>BEGIN;</code>, создайте точку сохранения <code>SAVEPOINT sp1;</code>, выполните частичный откат <code>ROLLBACK TO SAVEPOINT sp1;</code> и завершите транзакцию <code>COMMIT;</code>.</p>',
    },
    58: {
        'title': 'Выполните ALTER TABLE с добавлением колонки и DEFAULT',
        'desc': '<p><strong>Задание:</strong> Напишите DDL-команду добавления новой колонки в переменную <code>sql</code>.</p><p class=\'meta\'>Используйте оператор <code>ALTER TABLE users ADD COLUMN</code> для добавления столбца <code>status VARCHAR(32) NOT NULL DEFAULT \'active\';</code>.</p>',
    },
    59: {
        'title': 'Используйте оконную функцию ROW_NUMBER() с PARTITION BY',
        'desc': '<p><strong>Задание:</strong> Напишите SQL-запрос с оконной функцией в переменной <code>sql</code>.</p><p class=\'meta\'>Из таблицы <code>orders</code> выберите <code>id</code>, <code>user_id</code>, <code>total_amount</code> и вычислите порядковый номер заказа для каждого пользователя через <code>ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) AS rn</code>.</p>',
    },
    61: {
        'title': 'Настройте тайм-аут ожидания блокировки lock_timeout',
        'desc': '<p><strong>Задание:</strong> Напишите команду конфигурации сессии PostgreSQL в переменной <code>sql</code>.</p><p class=\'meta\'>Установите максимальное время ожидания блокировки строк/таблиц в 2 секунды с помощью команды <code>SET lock_timeout = \'2s\';</code>.</p>',
    },
    63: {
        'title': 'Создайте составной индекс с учетом селективности колонок',
        'desc': '<p><strong>Задание:</strong> Напишите DDL-команду создания составного индекса в переменной <code>sql</code>.</p><p class=\'meta\'>Создайте индекс с именем <code>idx_orders_tenant_status_date</code> на таблице <code>orders</code> с полями <code>tenant_id</code>, <code>status</code> и <code>created_at DESC</code> в порядке убывания селективности.</p>',
    },
    79: {
        'title': 'Опишите связь 1:N с каскадным удалением ON DELETE CASCADE',
        'desc': '<p><strong>Задание:</strong> Напишите DDL создания дочерней таблицы со связью 1:N в переменной <code>sql</code>.</p><p class=\'meta\'>Создайте таблицу <code>posts</code> со столбцами: <code>id SERIAL PRIMARY KEY</code>, внешний ключ <code>user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE</code>, <code>title VARCHAR(255) NOT NULL</code> и <code>body TEXT NOT NULL</code>.</p>',
    },
    84: {
        'title': 'Запустите воркер Celery отдельным контейнером в Compose',
        'desc': '<p><strong>Задание:</strong> Опишите конфигурацию Docker Compose сервиса для воркера Celery в строковой переменной <code>compose_service</code>.</p><p class=\'meta\'>Опишите сервис <code>celery_worker</code>: сборочный контекст <code>build: .</code>, команду <code>command: celery -A tasks worker --loglevel=info --concurrency=4</code>, брокер <code>CELERY_BROKER_URL=redis://redis:6379/0</code> в <code>environment</code> и зависимости <code>depends_on</code> от <code>redis</code> и <code>postgres</code>.</p>',
    },
    87: {
        'title': 'Используйте скалярный подзапрос в блоке SELECT',
        'desc': '<p><strong>Задание:</strong> Напишите SQL-запрос со скалярным подзапросом в блоке SELECT в переменной <code>sql</code>.</p><p class=\'meta\'>Для каждого пользователя из таблицы <code>users u</code> выберите <code>u.id</code>, <code>u.username</code> и подсчитайте число его заказов через подзапрос <code>(SELECT COUNT(*) FROM orders o WHERE o.user_id = u.id) AS orders_count</code>.</p>',
    },
    91: {
        'title': 'Используйте LEFT JOIN для поиска пользователей без заказов',
        'desc': '<p><strong>Задание:</strong> Напишите SQL-запрос поиска пользователей без единого заказа в переменной <code>sql</code>.</p><p class=\'meta\'>Выполните <code>LEFT JOIN</code> таблицы <code>users u</code> с таблицей <code>orders o</code> по условию <code>u.id = o.user_id</code>. Выберите столбцы <code>u.id</code>, <code>u.username</code>, <code>u.email</code> и отфильтруйте записи, где <code>o.id IS NULL</code>.</p>',
    },
    2: {
        'title': 'Напишите парсинг form-data в HTTP-запросе',
        'desc': '<p><strong>Задание:</strong> Напишите функцию парсинга тела HTTP-запроса в формате application/x-www-form-urlencoded.</p><p class=\'meta\'>Реализуйте функцию <code>parse_form_urlencoded(body_bytes: bytes) -> dict</code>. Декодируйте байты в utf-8 строку, разберите параметры через <code>urllib.parse.parse_qs</code> и преобразуйте списки значений из одного элемента в одиночные строки.</p>',
    },
    5: {
        'title': 'Реализуйте базовые операции стека push и pop',
        'desc': '<p><strong>Задание:</strong> Реализуйте структуру данных Стек (LIFO) на базе списка Python.</p><p class=\'meta\'>В классе <code>Stack</code> реализуйте методы: <code>push(item)</code> — добавление элемента, <code>pop()</code> — извлечение верхнего элемента (с выбросом <code>IndexError</code> для пустого стека), <code>peek()</code> — просмотр верхнего элемента без удаления (или <code>None</code>) и <code>is_empty() -> bool</code>.</p>',
    },
    6: {
        'title': 'Напишите парсинг URL и query-параметров через urllib.parse',
        'desc': '<p><strong>Задание:</strong> Реализуйте разбор компонентов URL и извлечение параметров строки запроса.</p><p class=\'meta\'>Для URL <code>raw_url = "https://api.example.com/v1/users?role=admin&active=true&page=2"</code> выполните разбор через <code>urlparse</code> в переменную <code>parsed</code> и извлеките query-параметры через <code>parse_qs</code> в переменную <code>params</code>.</p>',
    },
    7: {
        'title': 'Напишите фильтрацию QuerySet по дате создания',
        'desc': '<p><strong>Задание:</strong> Напишите фильтрацию Django QuerySet для модели <code>Article</code> по датам публикации.</p><p class=\'meta\'>Сформируйте два набора запросов: <code>today_qs</code> для статей за сегодня (фильтр <code>created_at__date=date.today()</code>) и <code>sept_qs</code> для статей за сентябрь 2026 года (фильтры <code>created_at__gte="2026-09-01"</code> и <code>created_at__lt="2026-10-01"</code>).</p>',
    },
    9: {
        'title': 'Создайте класс точки Point2D с кастомным repr',
        'desc': '<p><strong>Задание:</strong> Создайте класс двумерной точки <code>Point2D</code> с информативным отладочным представлением.</p><p class=\'meta\'>Реализуйте конструктор <code>__init__(self, x: float, y: float)</code> и метод <code>__repr__(self)</code>, возвращающий строку вида <code>f"Point2D(x={self.x}, y={self.y})"</code> для удобного логирования и отладки.</p>',
    },
    10: {
        'title': 'Напишите юнит-тест проверки единственности экземпляра Singleton',
        'desc': '<p><strong>Задание:</strong> Напишите тестовую функцию проверки корректности паттерна Singleton.</p><p class=\'meta\'>В тестовой функции <code>test_singleton_identity()</code> создайте два экземпляра <code>s1 = ThreadSafeSingleton()</code> и <code>s2 = ThreadSafeSingleton()</code> и с помощью <code>assert s1 is s2</code> и <code>assert id(s1) == id(s2)</code> подтвердите их идентичность в памяти.</p>',
    },
    11: {
        'title': 'Напишите базовую транзакцию с BEGIN, COMMIT, ROLLBACK',
        'desc': '<p><strong>Задание:</strong> Реализуйте атомарный перевод средств между банковскими счетами в транзакции.</p><p class=\'meta\'>В функции <code>transfer_funds(conn, from_acc: int, to_acc: int, amount: float)</code> используйте контекстный менеджер соединения <code>with conn:</code> и курсора <code>with conn.cursor() as cur:</code>, выполнив два SQL-запроса <code>UPDATE accounts</code> для списания и начисления средств.</p>',
    },
    13: {
        'title': 'Проверьте строку на палиндром двумя указателями',
        'desc': '<p><strong>Задание:</strong> Напишите функцию проверки строки на палиндром методом двух встречных указателей.</p><p class=\'meta\'>Реализуйте <code>is_palindrome(s: str) -> bool</code>: очистите строку от небуквенных символов, приведите к нижнему регистру и двигайте указатели <code>left</code> и <code>right</code> навстречу друг другу за время <code>O(N)</code> и память <code>O(1)</code>.</p>',
    },
    14: {
        'title': 'Реализуйте классический бинарный поиск в массиве',
        'desc': '<p><strong>Задание:</strong> Реализуйте алгоритм бинарного поиска в отсортированном массиве.</p><p class=\'meta\'>Функция <code>binary_search(nums: list, target: int) -> int</code> должна находить индекс элемента <code>target</code> за время <code>O(log N)</code>. При отсутствии элемента в массиве возвращайте <code>-1</code>.</p>',
    },
    15: {
        'title': 'Создайте класс TreeNode для бинарного дерева',
        'desc': '<p><strong>Задание:</strong> Реализуйте базовый класс узла бинарного дерева <code>TreeNode</code>.</p><p class=\'meta\'>Конструктор <code>__init__(self, val=0, left=None, right=None)</code> должен сохранять значение узла в <code>self.val</code>, левого потомка в <code>self.left</code> и правого потомка в <code>self.right</code>.</p>',
    },
    18: {
        'title': 'Реализуйте подсчёт частоты элементов через collections.Counter',
        'desc': '<p><strong>Задание:</strong> Реализуйте подсчёт частоты элементов последовательности через <code>collections.Counter</code>.</p><p class=\'meta\'>Функция <code>frequency_analysis(items: list) -> list</code> должна возвращать список кортежей <code>(элемент, количество)</code>, отсортированных по убыванию частоты с помощью метода <code>most_common()</code>.</p>',
    },
    23: {
        'title': 'Опишите свойства класса через @property и сеттер',
        'desc': '<p><strong>Задание:</strong> Реализуйте инкапсуляцию температуры с валидацией через <code>@property</code>.</p><p class=\'meta\'>В классе <code>Temperature</code> создайте геттер <code>@property def celsius(self)</code> и сеттер <code>@celsius.setter</code>, выбрасывающий исключение <code>ValueError("Температура не может быть ниже -273.15°C")</code> при попытке установить недопустимое значение.</p>',
    },
    25: {
        'title': 'Опишите интерфейс UserRepository с get_by_id и save',
        'desc': '<p><strong>Задание:</strong> Опишите абстрактный интерфейс репозитория пользователей с помощью модуля <code>abc</code>.</p><p class=\'meta\'>Класс <code>UserRepository(ABC)</code> должен содержать абстрактные методы <code>@abstractmethod def get_by_id(self, user_id: int) -> dict</code> и <code>@abstractmethod def save(self, user: dict) -> None</code>.</p>',
    },
    27: {
        'title': 'Выполните базовые команды Redis: SET, GET, EXPIRE',
        'desc': '<p><strong>Задание:</strong> Выполните управление сессией пользователя через клиент Redis.</p><p class=\'meta\'>С помощью клиента <code>r</code> установите ключ <code>"session:123"</code> со значением <code>"user_auth_token"</code>, задайте TTL <code>3600</code> секунд через <code>expire</code> и прочитайте значение ключа в переменную <code>val</code>.</p>',
    },
    28: {
        'title': 'Напишите тест функции с фикстурой @pytest.fixture',
        'desc': '<p><strong>Задание:</strong> Напишите юнит-тест с использованием фикстуры <code>pytest</code>.</p><p class=\'meta\'>Создайте фикстуру <code>@pytest.fixture def sample_user()</code>, возвращающую тестовый словарь пользователя <code>{"username": "alex", "age": 25}</code>, и передайте её в тест <code>test_user_is_adult(sample_user)</code> для проверки совершеннолетия.</p>',
    },
    253: {
        'title': 'Распакуйте кортеж из трёх элементов в три переменные',
        'desc': '<p><strong>Задание:</strong> Распакуйте трёхмерные координаты точки из кортежа в именованные переменные.</p><p class=\'meta\'>Дан кортеж <code>point = (10, 20, 30)</code>. Одной операцией распаковки <code>x, y, z = point</code> присвойте координаты соответствующим переменным без индексации по числам.</p>',
    },
    254: {
        'title': 'Сравнение объектов: равенство по значению (==) и по ссылке (is)',
        'desc': '<p><strong>Задание:</strong> Продемонстрируйте различие между равенством по значению (<code>==</code>) и идентичностью объектов в памяти (<code>is</code>).</p><p class=\'meta\'>Даны два одинаковых списка <code>a = [1, 2, 3]</code> и <code>b = [1, 2, 3]</code>. Присвойте переменной <code>c</code> ссылку на список <code>a</code> (<code>c = a</code>). Убедитесь, что <code>a == b</code> (True), <code>a is b</code> (False), а <code>a is c</code> (True).</p>',
    },
    255: {
        'title': 'Извлеките подсписок первых трёх и последних двух элементов через срез',
        'desc': '<p><strong>Задание:</strong> Извлеките начальный и конечный срезы из числового списка.</p><p class=\'meta\'>Из исходного списка <code>numbers = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]</code> получите подсписок первых трёх элементов в <code>first_three</code> (срез <code>[:3]</code>) и последних двух элементов в <code>last_two</code> (срез <code>[-2:]</code>).</p>',
    },
    256: {
        'title': 'Напишите список квадратов чисел через map()',
        'desc': '<p><strong>Задание:</strong> Преобразуйте числовую последовательность с помощью встроенной функции <code>map()</code>.</p><p class=\'meta\'>Для списка <code>nums = [1, 2, 3, 4, 5]</code> примените <code>map(lambda x: x ** 2, nums)</code> и сохраните преобразованный результат в виде списка в переменной <code>squares</code>.</p>',
    },
    257: {
        'title': 'Получите значение из словаря через get() с значением по умолчанию',
        'desc': '<p><strong>Задание:</strong> Безопасно прочитайте отсутствующий ключ из словаря настроек через <code>dict.get()</code>.</p><p class=\'meta\'>Из словаря <code>config = {"timeout": 30}</code> запросите параметр <code>"retries"</code> с дефолтным значением <code>3</code> и запишите результат в переменную <code>retries</code> без возбуждения исключения <code>KeyError</code>.</p>',
    },
    258: {
        'title': 'Различие списка и кортежа: мутабельность и хешируемость в словаре',
        'desc': '<p><strong>Задание:</strong> Продемонстрируйте ключевые различия списка (<code>list</code>) и кортежа (<code>tuple</code>) при работе с кэшем и мутацией данных.</p><p class=\'meta\'>1. Измените первый элемент в <code>point_list</code> на число <code>99</code> (демонстрация мутабельности списка).<br>2. Создайте словарь <code>cache</code>, в котором ключом является неизменяемый кортеж <code>point_tuple</code>, а значением — строка <code>"запись в кэше"</code> (демонстрация хешируемости кортежа).<br>3. Изменяемый список не может быть ключом словаря из-за отсутствия хэша (<code>TypeError: unhashable type: \'list\'</code>).</p>',
        'solution': '# Различие списка и кортежа: мутабельность и хешируемость в словаре\npoint_list = [10, 20]\npoint_tuple = (10, 20)\n\n# 1. Список изменяем (mutable):\npoint_list[0] = 99\nprint("Изменённый список:", point_list)\n\n# 2. Кортеж неизменяем (immutable) и хэшируем — подходит для ключей словаря:\ncache = {point_tuple: "запись в кэше"}\nprint("Кэш с ключом-кортежем:", cache)\n',
        'hint': 'Список (list) — изменяемый тип данных (mutable) и unhashable, поэтому не может быть ключом словаря. Кортеж (tuple) — неизменяемый (immutable), поэтому он хешируем и подходит для ключей кэша cache = {point_tuple: "запись в кэше"}.',
    },
    282: {
        'title': 'Создайте и запустите два потока через threading.Thread',
        'desc': '<p><strong>Задание:</strong> Создайте и параллельно выполните два потока с помощью модуля <code>threading</code>.</p><p class=\'meta\'>Создайте потоки <code>t1</code> и <code>t2</code> с целевой функцией <code>worker</code>, запустите их методом <code>.start()</code> и синхронизируйте их завершение через <code>.join()</code>.</p>',
    },
    283: {
        'title': 'Проверьте строку на соответствие шаблону через re.match',
        'desc': '<p><strong>Задание:</strong> Проверьте соответствие формата строки регулярному выражению через <code>re.match</code>.</p><p class=\'meta\'>Для строки <code>text = "INV-2026-001"</code> выполните поиск по шаблону номера инвойса <code>r"^INV-\\d{4}-\\d+"</code> и сохраните объект совпадения в переменную <code>match</code>.</p>',
    },
    296: {
        'title': 'Запишите и прочитайте текстовый файл через with open()',
        'desc': '<p><strong>Задание:</strong> Запишите строку в файл и прочитайте её обратно через контекстный менеджер <code>with open()</code>.</p><p class=\'meta\'>Запишите текст <code>"Первая строка заметок\\n"</code> в файл <code>notes.txt</code> в режиме <code>"w"</code>, а затем откройте его в режиме <code>"r"</code> и прочитайте содержимое в переменную <code>content</code>.</p>',
    },
    297: {
        'title': 'Дополните список через append и расширьте другим списком через extend',
        'desc': '<p><strong>Задание:</strong> Продемонстрируйте различие между добавлением элемента <code>append()</code> и расширением списка <code>extend()</code>.</p><p class=\'meta\'>Для списка <code>items = [1, 2]</code> добавьте одиночное число <code>3</code> методом <code>append(3)</code>, а затем объедините со списком <code>[4, 5]</code> методом <code>extend([4, 5])</code>.</p>',
    },
    306: {
        'title': 'Реализуйте инкапсуляцию с приватным атрибутом через name mangling',
        'desc': '<p><strong>Задание:</strong> Защитите приватное состояние банковского аккаунта механизмом Name Mangling.</p><p class=\'meta\'>В классе <code>BankAccount</code> сохраните переданный начальный баланс в атрибут <code>self.__balance</code>. В рантайме Python такой атрибут автоматически преобразуется в <code>_BankAccount__balance</code>.</p>',
    },
    309: {
        'title': 'Изоляция точки входа исполняемого модуля через if __name__ == "__main__"',
        'desc': '<p><strong>Задание:</strong> Изолируйте точку входа модуля защитной конструкцией <code>if __name__ == "__main__":</code>.</p><p class=\'meta\'>Определите функцию <code>greet(name)</code>, возвращающую <code>f"Привет, {name}!"</code>, и вызовите её внутри блока <code>if __name__ == "__main__":</code>, предотвращая побочные эффекты исполнения при импорте модуля.</p>',
    },
    319: {
        'title': 'Замените класс-контейнер с бойлерплейтом на @dataclass',
        'desc': '<p><strong>Задание:</strong> Создайте декларативную модель данных пользователя с помощью <code>@dataclass</code>.</p><p class=\'meta\'>Объявите класс <code>User</code> с декоратором <code>@dataclass</code> и полями <code>id: int</code>, <code>username: str</code>, <code>email: str</code>. Декоратор автоматически создаст <code>__init__</code>, <code>__repr__</code> и <code>__eq__</code>.</p>',
    },
    322: {
        'title': 'Напишите декоратор без аргументов и примените к нескольким функциям',
        'desc': '<p><strong>Задание:</strong> Реализуйте базовый декоратор функции <code>log_execution</code>.</p><p class=\'meta\'>Декоратор должен оборачивать функцию <code>func</code> во внутреннюю функцию <code>wrapper(*args, **kwargs)</code>, печатать лог вызова и возвращать результат выполнения целевой функции.</p>',
    },
    323: {
        'title': 'Функции как объекты первого класса: сохранение и передача в коллекции',
        'desc': '<p><strong>Задание:</strong> Продемонстрируйте концепцию функций как объектов первого класса (First-Class Citizens).</p><p class=\'meta\'>Создайте функции <code>double(x)</code> и <code>square(x)</code>, сохраните их в список <code>pipeline = [double, square]</code> и последовательно примените обе функции к аргументу <code>x = 3</code>, сохранив финальный результат <code>36</code> в <code>result</code>.</p>',
    },
    329: {
        'title': 'Реализуйте класс с @classmethod как альтернативным конструктором',
        'desc': '<p><strong>Задание:</strong> Реализуйте фабричный метод альтернативного создания объекта через <code>@classmethod</code>.</p><p class=\'meta\'>В классе <code>User</code> объявите метод <code>@classmethod def from_string(cls, data_str: str)</code>, который принимает строку <code>"Alex,30"</code>, разделяет её и возвращает новый экземпляр <code>cls(name, int(age))</code>.</p>',
    },
    341: {
        'title': 'Изоляция состояния независимых экземпляров класса через self',
        'desc': '<p><strong>Задание:</strong> Продемонстрируйте независимость состояния разных экземпляров одного класса.</p><p class=\'meta\'>В классе <code>Counter</code> инициализируйте <code>self.count = 0</code> и напишите метод <code>increment()</code>. Создайте экземпляры <code>c1</code> и <code>c2</code>, вызвав метод дважды у <code>c1</code> и один раз у <code>c2</code>, подтвердив изолированность их счётчиков.</p>',
    },
    343: {
        'title': 'Вызов связанного и несвязанного метода через Class.method(instance)',
        'desc': '<p><strong>Задание:</strong> Продемонстрируйте эквивалентность вызова метода экземпляра <code>obj.method()</code> и функции класса <code>Class.method(obj)</code>.</p><p class=\'meta\'>Для класса <code>Dog</code> с методом <code>bark(self)</code> создайте объект <code>rex = Dog()</code> с <code>rex.name = "Рекс"</code>. Вызовите метод через <code>rex.bark()</code> и напрямую через класс <code>Dog.bark(rex)</code>, убедившись в одинаковом результате.</p>',
    },
    344: {
        'title': 'Реализуйте класс-обёртку с __repr__ для отладочного вывода коллекции',
        'desc': '<p><strong>Задание:</strong> Реализуйте класс коллекции <code>UserGroup</code> с кастомным строковым представлением <code>__repr__</code>.</p><p class=\'meta\'>Метод <code>__repr__(self)</code> должен возвращать информативную строку вида <code>f"UserGroup(count={len(self.members)})"</code> для однозначной идентификации состояния объекта в логах.</p>',
    },
    351: {
        'title': 'Проверьте выброс исключения и текст ошибки через pytest.raises',
        'desc': '<p><strong>Задание:</strong> Напишите тест проверки выброса исключения и его сообщения через <code>pytest.raises</code>.</p><p class=\'meta\'>С помощью контекстного менеджера <code>with pytest.raises(ZeroDivisionError) as exc_info:</code> проверьте функцию деления и убедитесь, что сообщение ошибки содержит подстроку <code>"division by zero"</code>.</p>',
    },
    352: {
        'title': 'Проверьте приближённое равенство float в тестах через pytest.approx',
        'desc': '<p><strong>Задание:</strong> Протестируйте сложение вещественных чисел с плавающей точкой через <code>pytest.approx</code>.</p><p class=\'meta\'>В тестовой функции проверьте, что сумма <code>0.1 + 0.2</code> равна <code>pytest.approx(0.3)</code> с учётом погрешности стандарта IEEE 754.</p>',
    },
    366: {
        'title': 'Разберите файловый путь и замените расширение через pathlib.Path',
        'desc': '<p><strong>Задание:</strong> Выполните разбор и преобразование файлового пути с помощью модуля <code>pathlib</code>.</p><p class=\'meta\'>Для пути <code>p = Path("/app/logs/server.log")</code> получите исходное расширение <code>p.suffix</code> и сформируйте новый путь с расширением <code>.txt</code> через <code>p.with_suffix(".txt")</code>.</p>',
    },
    374: {
        'title': 'Выровняйте вложенные списки за O(1) памяти через itertools.chain.from_iterable',
        'desc': '<p><strong>Задание:</strong> Уплощите двумерную матрицу в плоский список с помощью итератора <code>itertools.chain.from_iterable</code>.</p><p class=\'meta\'>Для матрицы <code>matrix = [[1, 2], [3, 4], [5, 6]]</code> получите одномерный плоский список <code>flattened</code> без создания промежуточных списков за <code>O(1)</code> дополнительной памяти.</p>',
    },

}


for _k_df, _v_df in {24: "<p><strong>Задание:</strong> Напишите SQL-запрос выборки активных пользователей в переменной <code>sql</code>.</p><p class='meta'>Выберите столбцы <code>id</code>, <code>username</code>, <code>email</code>, <code>created_at</code> из таблицы <code>users</code>, где <code>is_active = true AND created_at &gt;= '2026-01-01'</code>, отсортируйте по <code>created_at DESC</code> и ограничьте выборку <code>LIMIT 50</code>.</p>", 28: '<p><strong>Задание:</strong> Напишите юнит-тест с использованием фикстуры <code>pytest</code>.</p><p class=\'meta\'>Реализуйте фикстуру <code>@pytest.fixture def user_payload()</code>, возвращающую словарь <code>{"username": "test_user", "email": "test@example.com"}</code>, и проверьте в тесте <code>test_create_user(user_payload)</code>, что <code>user_payload["username"] == "test_user"</code>.</p>', 30: "<p><strong>Задание:</strong> Напишите SQL-запрос выборки товаров с подзапросом в секции <code>WHERE ... IN</code> в переменной <code>sql</code>.</p><p class='meta'>Выберите <code>title</code> и <code>price</code> из таблицы <code>products</code>, где <code>category_id</code> входит (<code>IN</code>) в подзапрос <code>SELECT id FROM categories WHERE is_active = true AND priority &gt; 5</code>.</p>", 58: "<p><strong>Задание:</strong> Напишите DDL-команду модификации таблицы <code>users</code> в переменной <code>sql</code>.</p><p class='meta'>Используйте <code>ALTER TABLE users</code> для добавления колонок <code>ADD COLUMN is_active BOOLEAN NOT NULL DEFAULT true</code> и <code>ADD COLUMN last_login TIMESTAMP WITH TIME ZONE</code>.</p>", 142: '<p><strong>Задание:</strong> Реализуйте кастомный обработчик ошибки 404 (<code>OrderNotFoundError</code>) в FastAPI.</p><p class=\'meta\'>Зарегистрируйте <code>@app.exception_handler(OrderNotFoundError)</code>, возвращающий <code>JSONResponse</code> со статусом <code>404</code> и телом <code>{"error": "Ресурс не найден", "path": request.url.path}</code>.</p>', 186: "<p><strong>Задание:</strong> Напишите парсер сырого HTTP-запроса из байтового потока.</p><p class='meta'>Реализуйте <code>parse_raw_http(raw_bytes: bytes) -&gt; dict</code>: отделите заголовки от тела по <code>\\r\\n\\r\\n</code>, разберите стартовую строку (<code>method</code>, <code>path</code>), заголовки в нижнем регистре (<code>headers</code>) и тело (<code>body</code>).</p>", 255: "<p><strong>Задание:</strong> Извлеките подсписок первых трёх и последних двух элементов через срез.</p><p class='meta'>Для списка <code>lst = [10, 20, 30, 40, 50, 60]</code> получите первые три элемента в переменную <code>first_three</code> (срез <code>lst[:3]</code>) и последние два элемента в <code>last_two</code> (срез <code>lst[-2:]</code>).</p>", 256: "<p><strong>Задание:</strong> Напишите список квадратов чисел через встроенную функцию <code>map()</code>.</p><p class='meta'>Для списка <code>numbers = [1, 2, 3, 4, 5]</code> примените <code>list(map(lambda x: x ** 2, numbers))</code> и сохраните результат <code>[1, 4, 9, 16, 25]</code> в переменную <code>squares</code>.</p>", 258: '<p><strong>Задание:</strong> Продемонстрируйте ключевые различия списка (<code>list</code>) и кортежа (<code>tuple</code>) при работе с кэшем и мутацией данных.</p><p class=\'meta\'>1. Измените первый элемент в <code>point_list</code> на число <code>99</code>.<br>2. Создайте словарь <code>cache</code>, где ключом выступает неизменяемый кортеж <code>point_tuple</code>, а значением — строка <code>"запись в кэше"</code>.</p>', 264: '<p><strong>Задание:</strong> Переберите словарь через метод <code>items()</code> и выведите пары ключ-значение.</p><p class=\'meta\'>Создайте словарь <code>user = {"name": "Alex", "age": 30, "city": "Moscow"}</code> и в цикле <code>for key, value in user.items():</code> выведите каждую пару.</p>', 283: "<p><strong>Задание:</strong> Проверьте строку имени пользователя на соответствие шаблону через <code>re.match</code>.</p><p class='meta'>В функции <code>is_valid_username(name)</code> проверьте, что строка соответствует шаблону <code>r'^[a-zA-Z_][a-zA-Z0-9_]{2,15}$'</code> (начинается с буквы или <code>_</code>, длина от 3 до 16 символов), возвращая <code>bool</code>.</p>", 296: '<p><strong>Задание:</strong> Запишите текстовые строки в файл и прочитайте их обратно через контекстный менеджер <code>with open()</code>.</p><p class=\'meta\'>Откройте файл <code>"notes.txt"</code> в режиме <code>"w"</code> и запишите строку, содержащую <code>"Первая строка\\n"</code>, затем откройте его в режиме <code>"r"</code> и прочитайте содержимое в переменную <code>content</code>.</p>', 297: '<p><strong>Задание:</strong> Дополните список через <code>append()</code> и расширьте другим списком через <code>extend()</code>.</p><p class=\'meta\'>Создайте список <code>cart = ["apple"]</code>, добавьте одиночный элемент <code>"banana"</code> через <code>cart.append("banana")</code>, распакуйте <code>["cherry", "date"]</code> через <code>cart.extend(["cherry", "date"])</code> и добавьте вложенный список <code>["extra", "items"]</code> через <code>append</code>.</p>', 298: "<p><strong>Задание:</strong> Используйте моржовый оператор (<code>:=</code>) для вычисления длины списка и проверки условия в одном выражении.</p><p class='meta'>Задайте список <code>data = [1, 2, 3, 4, 5, 6]</code> и в условии <code>if (n := len(data)) &gt; 3:</code> выведите диагностическое сообщение с вычисленной длиной <code>n</code>.</p>", 301: '<p><strong>Задание:</strong> Прочитайте файл построчно и посчитайте количество непустых строк.</p><p class=\'meta\'>Запишите в файл <code>"log.txt"</code> три непустые строки, разделённые пустыми переносами, затем откройте его на чтение, переберите построчно и сохраните количество непустых строк (<code>if line.strip():</code>) в переменную <code>count</code> (ожидается <code>3</code>).</p>', 302: "<p><strong>Задание:</strong> Используйте моржовый оператор (<code>:=</code>) внутри спискового включения с регулярным выражением.</p><p class='meta'>Для списка строк <code>lines</code> и шаблона <code>pattern</code> соберите список найденных email-адресов в переменную <code>emails</code> через <code>[m.group() for line in lines if (m := re.search(pattern, line))]</code>.</p>", 309: '<p><strong>Задание:</strong> Изолируйте точку входа исполняемого модуля через <code>if __name__ == "__main__":</code>.</p><p class=\'meta\'>Реализуйте функцию <code>greet(name)</code>, возвращающую строку <code>f"Привет, {name}!"</code>, и вызовите её внутри защитного блока <code>if __name__ == "__main__":</code>.</p>', 319: '<p><strong>Задание:</strong> Замените класс-контейнер с бойлерплейтом на декларативный <code>@dataclass</code>.</p><p class=\'meta\'>Объявите класс <code>Point</code> с декоратором <code>@dataclass</code> и полями <code>x: float</code>, <code>y: float</code>, <code>label: str = "origin"</code>.</p>', 322: '<p><strong>Задание:</strong> Напишите декоратор без аргументов и примените его к нескольким функциям.</p><p class=\'meta\'>Реализуйте декоратор <code>announce(func)</code> с внутренней обёрткой <code>wrapper(*args, **kwargs)</code>, возвращающей результат вызова <code>func(*args, **kwargs)</code>, и функции <code>add(a, b) -&gt; a + b</code> и <code>greet(name) -&gt; f"Привет, {name}!"</code>.</p>', 323: '<p><strong>Задание:</strong> Продемонстрируйте функции как объекты первого класса: сохранение и вызов из словаря.</p><p class=\'meta\'>Реализуйте функции <code>add(a, b)</code>, <code>sub(a, b)</code> и <code>mul(a, b)</code>, возвращающие сумму, разность и произведение аргументов, и сохраните их в словарь <code>operations = {"+": add, "-": sub, "*": mul}</code>.</p>', 329: '<p><strong>Задание:</strong> Реализуйте класс с <code>@classmethod</code> как альтернативным конструктором и <code>@staticmethod</code>.</p><p class=\'meta\'>В классе <code>Pizza</code> сохраните <code>self.ingredients = ingredients</code> в <code>__init__</code>, реализуйте фабричный метод <code>@classmethod def margherita(cls)</code>, возвращающий <code>cls(["сыр", "томаты", "базилик"])</code>, и <code>@staticmethod def is_vegetarian(ingredients)</code>.</p>', 343: '<p><strong>Задание:</strong> Продемонстрируйте вызов связанного метода экземпляра <code>rex.bark()</code> и несвязанного метода через <code>Dog.bark(rex)</code>.</p><p class=\'meta\'>В классе <code>Dog</code> реализуйте метод <code>bark(self)</code>, возвращающий <code>f"{self.name} гавкает!"</code>. Создайте экземпляр <code>rex = Dog()</code> с <code>rex.name = "Рекс"</code>.</p>', 344: '<p><strong>Задание:</strong> Реализуйте класс корзины <code>ShoppingCart</code> с методом <code>__repr__</code> для отладочного вывода.</p><p class=\'meta\'>В <code>__init__</code> инициализируйте список <code>self.items = []</code>, в <code>add(self, item)</code> добавляйте товар в список, а в <code>__repr__(self)</code> возвращайте строку <code>f"ShoppingCart({self.items!r})"</code>.</p>', 351: '<p><strong>Задание:</strong> Проверьте выброс исключения и текст ошибки через <code>pytest.raises</code>.</p><p class=\'meta\'>В функции <code>divide_safe(a, b)</code> выбрасывайте <code>ValueError("Деление на ноль запрещено")</code> при <code>b == 0</code>, иначе возвращайте <code>a / b</code>. В <code>test_divide_by_zero_raises()</code> проверьте вызов <code>divide_safe(10, 0)</code> через <code>with pytest.raises(ValueError, match="Деление на ноль запрещено"):</code>.</p>', 352: "<p><strong>Задание:</strong> Проверьте приближённое равенство вещественных чисел в тестах через <code>pytest.approx</code>.</p><p class='meta'>В <code>calculate_tax(amount)</code> верните <code>amount * 0.1 + amount * 0.2</code>, а в <code>test_calculate_tax_float_precision()</code> проверьте <code>assert calculate_tax(1.0) == pytest.approx(0.3, rel=1e-6)</code>.</p>", 358: '<p><strong>Задание:</strong> Симулируйте сетевой сбой и успешный retry через <code>side_effect</code> списка в <code>MagicMock</code>.</p><p class=\'meta\'>Реализуйте <code>fetch_with_retry(api_client, max_attempts=3)</code>, перехватывающую <code>TimeoutError</code> и повторяющую вызов <code>api_client.get("/status")</code>. Настройте <code>mock_client.get.side_effect</code> на два <code>TimeoutError</code> и финальный ответ <code>{"status": 200, "data": "ok"}</code>.</p>', 364: '<p><strong>Задание:</strong> Замокайте контекстный менеджер и его метод <code>__enter__</code> с помощью <code>MagicMock</code>.</p><p class=\'meta\'>Реализуйте <code>read_first_line(file_opener, path)</code> через <code>with file_opener(path, "r") as f: return f.readline().strip()</code>. Настройте <code>mock_opener.return_value.__enter__.return_value.readline.return_value = "hello from mocked file!\\n"</code>.</p>', 366: '<p><strong>Задание:</strong> Разберите файловый путь и сформируйте путь резервной копии через <code>pathlib.PurePosixPath</code>.</p><p class=\'meta\'>В функции <code>build_backup_path(raw_path: str) -&gt; dict</code> преобразуйте аргумент в <code>p = PurePosixPath(raw_path)</code> и верните словарь с ключами <code>name</code>, <code>stem</code>, <code>suffix</code>, <code>parent</code> и <code>backup</code> (<code>str(p.with_name(f"{p.stem}_backup").with_suffix(".bak"))</code>).</p>', 371: '<p><strong>Задание:</strong> Настройте модульный логгер с кастомным <code>Formatter</code> и перехватом потока в <code>StringIO</code>.</p><p class=\'meta\'>В функции <code>capture_formatted_log(user: str) -&gt; str</code> настройте логгер <code>"auth.service"</code> с <code>StreamHandler(stream)</code> и форматом <code>"[%(levelname)s] %(name)s: %(message)s"</code>, запишите <code>logger.info("Пользователь %s вошёл в систему", user)</code> и верните строку буфера.</p>', 374: "<p><strong>Задание:</strong> Выровняйте вложенные списки батчей за <code>O(1)</code> дополнительной памяти через <code>itertools.chain.from_iterable</code>.</p><p class='meta'>Реализуйте функцию <code>flatten_batches(batches: list[list[int]]) -&gt; list[int]</code>, возвращающую плоский список <code>list(chain.from_iterable(batches))</code>.</p>", 390: "<p><strong>Задание:</strong> Реализуйте алгоритм <code>TokenBucket</code> для Rate Limiting с поддержкой burst-трафика.</p><p class='meta'>В <code>__init__(self, capacity: int, refill_rate: float)</code> сохраните ёмкость корзины и скорость пополнения (токенов/сек). В <code>allow_request(self, client_id: str, now: float, cost: float = 1.0) -&gt; bool</code> пополняйте токены на <code>(now - last_ts) * refill_rate</code> (не выше <code>capacity</code>) и списывайте <code>cost</code> при наличии токенов.</p>", 391: "<p><strong>Задание:</strong> Реализуйте <code>SlidingWindowLimiter</code> на базе <code>collections.deque</code> с расчётом <code>Retry-After</code>.</p><p class='meta'>В методе <code>check(self, key: str, now: float) -&gt; tuple[bool, int]</code> удаляйте из очереди таймстампы <code>&lt;= now - window_seconds</code>. Если длина очереди меньше <code>max_requests</code>, добавьте <code>now</code> и верните <code>(True, 0)</code>, иначе верните <code>(False, max(1, math.ceil((q[0] + window_seconds) - now)))</code>.</p>", 392: '<p><strong>Задание:</strong> Реализуйте безопасное хранилище API-ключей <code>ApiKeyStore</code> (SHA-256) с защитой от Timing Attack.</p><p class=\'meta\'>В <code>issue_key(self, service_name: str) -&gt; str</code> сгенерируйте ключ с префиксом <code>"sk_live_" + secrets.token_urlsafe(24)</code>, сохраните в словарь только его <code>hashlib.sha256(...).hexdigest()</code> и верните сырой ключ. В <code>verify_key</code> сравнивайте хеши через <code>hmac.compare_digest</code>.</p>', 401: '<p><strong>Задание:</strong> Реализуйте подпись и верификацию входящего Webhook-запроса (<code>HMAC-SHA256</code>) с защитой от Replay-атак.</p><p class=\'meta\'>Функция <code>sign_webhook(raw_body: bytes, timestamp: int, secret: str) -&gt; str</code> подписывает <code>f"{timestamp}.".encode() + raw_body</code> и возвращает <code>f"t={timestamp},v1={digest}"</code>. Функция <code>verify_webhook</code> проверяет окно <code>abs(int(time.time()) - ts) &lt;= tolerance_sec</code> и сверяет подпись через <code>hmac.compare_digest</code> (при ошибке выбрасывает <code>ValueError</code>).</p>'}.items():
    _TASK_OVERRIDES.setdefault(_k_df, {})['desc'] = _v_df
_TASK_OVERRIDES.setdefault(296, {})['initialCode'] = 'content = None'

if _TASKS_FROM_CANONICAL:
    with open(TASKS_SOURCE_PATH, encoding='utf-8') as f:
        _tasks_manifest = json.load(f)
    TASKS_381 = []
    for _chunk in _tasks_manifest.get('chunks', []):
        _cfile = _chunk.get('file')
        if not _cfile:
            continue
        _cpath = os.path.join(_TASKS_DIR, _cfile)
        if os.path.isfile(_cpath):
            with open(_cpath, encoding='utf-8') as _cf:
                TASKS_381.extend(json.load(_cf))
else:
    with open(TASKS_SOURCE_PATH, encoding='utf-8') as f:
        ide_content = f.read()
    tasks_match = re.search(r'const TASKS = (\[[\s\S]*?\]);\n', ide_content)
    if tasks_match:
        TASKS_381 = json.loads(tasks_match.group(1))
    else:
        embedded_tasks_match = re.search(
            r'const IDE_TASKS = ([\s\S]*?);\s*const IDE_TASKS_BY_ID\s*=',
            ide_content,
        )
        if embedded_tasks_match:
            TASKS_381 = json.loads(embedded_tasks_match.group(1))
        else:
            ide_lines = ide_content.split('\n')
            TASKS_381 = json.loads(ide_lines[317].strip()[len('const TASKS = '):-1])
_TIER1_ENRICH_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'data', 'content', 'tier1_enrichment.json')
_TIER1_ENRICH = {}
if os.path.isfile(_TIER1_ENRICH_PATH):
    try:
        with open(_TIER1_ENRICH_PATH, encoding='utf-8') as _ef:
            _TIER1_ENRICH = json.load(_ef)
    except Exception as _e:
        print("Warning: failed to load tier1_enrichment.json:", _e)

for _t in TASKS_381:
    _lvl = _t.get('level', 1)
    if not _TASKS_FROM_CANONICAL:
        _t['tier'] = TIER_MAP.get(_lvl, f'🥚 Уровень {_lvl}')
        _t['topic'] = '🐍 Python Core' if 240 <= _t['id'] <= 381 else '🌐 Backend & SQL'
        if _t['id'] in _TASK_OVERRIDES:
            _ov = _TASK_OVERRIDES[_t['id']]
            if 'title' in _ov:
                _t['title'] = _ov['title']
            if 'solution' in _ov:
                _t['code'] = _ov['solution']
        _code = clean_ref_code(_t['id'], _t.get('code', _t.get('solution', '')))
    else:
        _code = _t.get('code') or _t.get('solution', '')
    _t['code'] = _code
    _t['solution'] = _code
    if not _TASKS_FROM_CANONICAL or not _t.get('initialCode'):
        _t['initialCode'] = build_starter_for_task(_t)
    _stripped_code = _code.strip()
    _doc_m = None
    if _stripped_code.startswith('"""') or _stripped_code.startswith("'''"):
        _doc_m = re.match(r'^(?:"""|\'\'\')(.*?)(?:"""|\'\'\')', _stripped_code, re.S)
    if not _TASKS_FROM_CANONICAL or not _t.get('desc'):
        if _t['id'] in _TASK_OVERRIDES and 'desc' in _TASK_OVERRIDES[_t['id']]:
            _t['desc'] = _TASK_OVERRIDES[_t['id']]['desc']
        else:
            _t['desc'] = f"<p><strong>Задание:</strong> {html.escape(_t['title'])}.</p>" + (
                f"<p class='meta'>{html.escape(_doc_m.group(1).strip())}</p>" if _doc_m else ""
            )
    if not _TASKS_FROM_CANONICAL or not _t.get('hint'):
        _t['hint'] = _TASK_OVERRIDES[_t['id']]['hint'] if (_t['id'] in _TASK_OVERRIDES and 'hint' in _TASK_OVERRIDES[_t['id']]) else generate_pedagogical_hint(_t)
    if not _TASKS_FROM_CANONICAL:
        _t_str_id = str(_t['id'])
        if _t_str_id in _TIER1_ENRICH or _t['id'] in _TIER1_ENRICH:
            _enr = _TIER1_ENRICH.get(_t_str_id) or _TIER1_ENRICH.get(_t['id'])
            if _enr:
                if not (_t['id'] in _TASK_OVERRIDES and 'hint' in _TASK_OVERRIDES[_t['id']]):
                    _t['hint'] = _enr.get('hint', _t['hint'])
                _io_in = _enr.get('io_in', '')
                _io_out = _enr.get('io_out', '')
                if _io_in and _io_out:
                    _t['io_flow'] = {'in': _io_in, 'out': _io_out}
                    _io_html = (
                        f"<div class=\"io-flow-block\">"
                        f"<div class=\"io-flow-label\">⚡ Поток данных (I/O Flow)</div>"
                        f"<div class=\"io-flow-row\">"
                        f"<span class=\"io-pill io-pill-in\">Вход: <code>{html.escape(_io_in)}</code></span>"
                        f"<span class=\"io-arrow\">➔</span>"
                        f"<span class=\"io-pill io-pill-out\">Ожидание: <code>{html.escape(_io_out)}</code></span>"
                        f"</div></div>"
                    )
                    if 'io-flow-block' not in _t['desc']:
                        _t['desc'] = _t['desc'] + _io_html
    if not _TASKS_FROM_CANONICAL or not _t.get('tests'):
        _t['tests'] = _TASK_OVERRIDES[_t['id']]['tests'] if (_t['id'] in _TASK_OVERRIDES and 'tests' in _TASK_OVERRIDES[_t['id']]) else build_test_for_task(_t)
    if not _TASKS_FROM_CANONICAL and _t['id'] in _TASK_OVERRIDES and 'initialCode' in _TASK_OVERRIDES[_t['id']]:
        _t['initialCode'] = _TASK_OVERRIDES[_t['id']]['initialCode']



TASKS_BY_ID = {t['id']: t for t in TASKS_381}


_DECK_TITLE_OVERRIDES = {
    'Ф-001': 'list comprehension, dict comprehension и set comprehension',
    'Ф-009': 'Сложность: основные операции для list, dict, set',
    'Ф-012': 'Получение элементов словаря',
    'Ф-032': 'Области видимости переменных: global и nonlocal',
    'Ф-050': 'ООП: Декораторы @classmethod, @staticmethod, @property',
    'Ф-072': 'Модуль asyncio, async/await, корутины и event loop',
    'Ф-073': 'Параллелизм: разница между CPU-bound и IO-bound',
    'Ф-091': 'Безопасность сети: HTTPS и протоколы TLS/SSL',
    'Ф-094': 'HTTP-методы',
    'Ф-097': 'Веб-серверы: Middleware (промежуточные обработчики запросов и логов)',
    'Ф-108': 'Django: Сигналы (Signals)',
    'Ф-114': 'FastAPI: Роутеры (APIRouter)',
    'Ф-227': '*args, **kwargs и распаковка в Python',
    'Ф-128': 'Сложность: Временная и пространственная сложность',
    'Ф-129': 'Структуры данных: Массив и динамический массив',
    'Ф-131': 'Структуры данных: Связный список (односвязный, двусвязный)',
    'Ф-132': 'Структуры данных: Стек, очередь, дек',
    'Ф-133': 'Структуры данных: Дерево, бинарное дерево, BST',
    'Ф-134': 'Структуры данных: Куча (heap)',
    'Ф-135': 'Структуры данных: Хэш-таблица',
    'Ф-136': 'Структуры данных: Граф',
    'Ф-147': 'SQL: Агрегатные функции COUNT, SUM, AVG, MIN, MAX',
    'Ф-150': 'SQL: Оконные функции ROW_NUMBER, RANK, PARTITION BY',
    'Ф-152': 'Проектирование БД: Нормализация (1НФ, 2НФ, 3НФ)',
    'Ф-153': 'Проектирование БД: Первичный ключ, внешний ключ',
    'Ф-154': 'Проектирование БД: Связи 1:1, 1:N, M:N',
    'Ф-155': 'Проектирование БД: Уникальные ограничения, NOT NULL, CHECK',
    'Ф-158': 'Оптимизация: Индексы — что такое, виды, когда помогают',
    'Ф-169': 'NoSQL: Что такое Redis, кейсы использования, типы данных',
    'Ф-175': 'Принципы: Separation of Concerns (Разделение ответственности)',
    'Ф-176': 'Архитектура: Layered Architecture (Слоистая архитектура)',
    'Ф-020@07': 'Linux: Работа с файлами — ls, cd, cp, mv, rm, grep, find, права (chmod, chown)',
    'Ф-184': 'Linux: Переменные окружения (env, export, .env, python-dotenv)',
    'Ф-185': 'Безопасность: Хранение секретов (.env, переменные окружения, Vault)',
    'Ф-186': 'Очереди сообщений: Архитектура брокеров (RabbitMQ vs Apache Kafka)',
    'Ф-187': 'Git: Временное хранилище git stash (push, pop, apply, list)',
    'Ф-188': 'Git: Ветки и навигация (branch, switch, checkout, HEAD)',
    'Ф-189': 'Git: Слияние веток — git merge vs git rebase',
    'Ф-190': 'Git: Точечный перенос коммитов (git cherry-pick)',
    'Ф-191': 'Git: Анализ истории — git log, diff, blame, bisect',
    'Ф-192': 'Git: Конфликты слияния (Merge Conflicts) и их разрешение',
    'Ф-193': 'Git: Базовый цикл (init, clone, status, add, commit, push, pull)',
    'Ф-194': 'Документация проекта: Структура продакшен-файла README.md',
    'Ф-195': 'Git: Стратегии ветвления (Gitflow, GitHub Flow, Trunk-Based)',
    'Ф-196': 'Git: Командная работа — Pull Request и культура Code Review',
    'Ф-197': 'Git: Файл .gitignore — синтаксис, шаблоны и типичные исключения',
    'Ф-198': 'Docker: Dockerfile — FROM, WORKDIR, COPY, RUN, ENV, EXPOSE, CMD vs ENTRYPOINT',
    'Ф-199': 'Docker: Архитектура образов (Images), слоёв и контейнеров (Containers)',
    'Ф-200': 'Docker: Оркестрация сервисов в Docker Compose (docker-compose.yml)',
    'Ф-201': 'Docker: Основные команды CLI (run, ps, exec, logs, build, images)',
    'Ф-202': 'Docker: Контекст сборки и файл .dockerignore',
    'Ф-203': 'Docker: Контейнеры против виртуальных машин (Namespaces и cgroups)',
    'Ф-204': 'Docker: Реестры образов (Docker Hub, GHCR) и версионирование тегов',
    'Ф-205': 'Docker: Многоэтапная сборка (Multi-stage build) и оптимизация веса',
    'Ф-206': 'Docker: Сети (bridge, host, none) и встроенный DNS-резолвинг',
    'Ф-207': 'Docker: Volumes и монтирование данных (bind mounts vs named volumes)',
    'Ф-208': 'CI/CD: Конфигурация пайплайнов в GitHub Actions и GitLab CI',
    'Ф-209': 'CI/CD: Основы непрерывной интеграции (CI) и доставки (CD)',
    'Ф-210': 'CI/CD: Пайплайны и качество кода (lint → test → build → deploy)',
    'Ф-211': 'Linux: Базовые команды и навигация в терминале',
    'Ф-212': 'Linux: Потоки ввода-вывода (stdin, stdout, stderr), конвейеры (pipes |) и перенаправление (>, >>)',
    'Ф-213': 'Linux: Управление процессами и сигналами (ps, top, kill, SIGTERM vs SIGKILL)',
    'Ф-214': 'Linux: SSH и удалённый доступ (ключи, ~/.ssh/config, scp)',
    'Ф-215': 'Тестирование: Фреймворк pytest (фикстуры, параметризация, плагины)',
    'Ф-216': 'Тестирование: Стандартный модуль unittest и unittest.mock',
    'Ф-217': 'Очереди задач: Celery — воркеры, брокеры (Redis/RabbitMQ) и задачи (@app.task)',
    'Ф-218': 'Очереди задач: Отправка email, генерация отчётов и обработка файлов асинхронно',
    'Ф-219': 'Логирование и мониторинг: модуль logging, хендлеры и форматтеры',
    'Ф-220': 'Логирование и мониторинг: уровни логов (DEBUG, INFO, WARNING, ERROR, CRITICAL)',
    'Ф-221': 'Отладка и диагностика: стектрейсы, pdb, breakpoint() и логирование',
    'Ф-222': 'Фоновые задачи: FastAPI BackgroundTasks против очередей Celery',
    'Ф-223': 'Очереди задач: Интеграция Celery и Redis с проектом Django',
    'Ф-224': 'Логирование и мониторинг: трекинг ошибок в Sentry (DSN, breadcrumbs, контекст)',
    'Ф-225': 'Логирование и мониторинг: метрики Prometheus (Counter, Gauge, Histogram) и Health Checks',
}

_NOTE_TITLE_OVERRIDES = {
    'К-111': 'Статический и динамический массив: как работает память и list',
    'К-116': 'Куча (Heap): быстрый доступ к минимуму и модуль heapq',
    'К-123': 'Динамическое программирование: мемоизация и табуляция',
}

def _clean_display_title(s: str) -> str:
    s = s.replace('_:=_', '(:=):').replace('I_O', 'I/O').replace('async_await', 'async/await').replace('try_except_else_finally', 'try/except/else/finally')
    s = re.sub(r'(?<!_)_(?=\s|$)', ':', s)
    return s.strip()

# 2. Index all K-xxx and Ф-xxx files across knowledge_base
k_files_map = {}
f_files_map = {}
f_files_by_relpath = {}
for root, dirs, files in os.walk(BASE_REMNOTE):
    dirs.sort()
    for fn in sorted(files):
        if fn.endswith('.md'):
            m = re.match(r'^([КФ]-\d+(?:@\d+)?)\.\s*(.*)\.md$', fn)
            if m:
                cid, ctitle = m.group(1), _clean_display_title(m.group(2))
                full_p = os.path.join(root, fn)
                rel_p = os.path.relpath(full_p, BASE_REMNOTE).replace(os.sep, '/')
                mod_num = rel_p[:2]
                ctitle = _DECK_TITLE_OVERRIDES.get(f"{cid}@{mod_num}", _DECK_TITLE_OVERRIDES.get(cid, _NOTE_TITLE_OVERRIDES.get(cid, ctitle)))
                entry = {'id': cid, 'title': ctitle, 'path': full_p, 'relpath': rel_p, 'module': mod_num}
                if cid.startswith('К-'):
                    k_files_map[cid] = entry
                else:
                    f_files_by_relpath[rel_p] = entry
                    if cid not in f_files_map:
                        f_files_map[cid] = entry
                    else:
                        entry['id'] = f"{cid}@{mod_num}"
                        f_files_map[f"{cid}@{mod_num}"] = entry

print(f"Indexed {len(k_files_map)} K-notes and {len(f_files_map)} F-decks")

_LATEX_SUBS = [
    (r'\\implies', '⇒'),
    (r'\\iff', '⇔'),
    (r'\\to\b', '→'),
    (r'\\leftarrow\b', '←'),
    (r'\\approx', '≈'),
    (r'\\ll\b', '≪'),
    (r'\\gg\b', '≫'),
    (r'\\le\b', '≤'),
    (r'\\leq\b', '≤'),
    (r'\\ge\b', '≥'),
    (r'\\geq\b', '≥'),
    (r'\\neq\b', '≠'),
    (r'\\ne\b', '≠'),
    (r'\\times\b', '×'),
    (r'\\cdot\b', '·'),
    (r'\\infty\b', '∞'),
    (r'\\pm\b', '±'),
    (r'\\cap\b', '∩'),
    (r'\\cup\b', '∪'),
    (r'\\setminus\b', '∖'),
    (r'\\in\b', '∈'),
    (r'\\notin\b', '∉'),
    (r'\\lambda\b', 'λ'),
    (r'\\alpha\b', 'α'),
    (r'\\beta\b', 'β'),
    (r'\\Delta\b', 'Δ'),
    (r'\\Theta\b', 'Θ'),
    (r'\\Omega\b', 'Ω'),
    (r'\\ldots\b', '…'),
    (r'\\dots\b', '…'),
    (r'\\left\s*', ''),
    (r'\\right\s*', ''),
    (r'\\log_2\b', 'log₂'),
    (r'\\log\b', 'log'),
    (r'\\min\b', 'min'),
    (r'\\max\b', 'max'),
    (r'\\%', '%'),
    (r'\\_', '_'),
    (r'\\,', ' '),
]

def _format_latex_expr(expr: str) -> str:
    s = expr.strip()
    s = re.sub(r'\\text\{([^}]*)\}', r'\1', s)
    s = re.sub(r'\\frac\{([^}]*)\}\{([^}]*)\}', r'(\1) / (\2)', s)
    s = re.sub(r'\\lfloor\s*(.*?)\s*\\rfloor', r'⌊\1⌋', s)
    s = re.sub(r'\\lceil\s*(.*?)\s*\\rceil', r'⌈\1⌉', s)
    for pat, repl in _LATEX_SUBS:
        s = re.sub(pat, repl, s)
    s = re.sub(r'\^\{([^{}]+)\}', lambda m: f'^{m.group(1)}' if len(m.group(1)) == 1 or m.group(1).isalnum() else f'^({m.group(1)})', s)
    s = re.sub(r'_\{([^{}]+)\}', r'_\1', s)
    s = re.sub(r'\^2(?!\d)', '²', s)
    s = re.sub(r'\^3(?!\d)', '³', s)
    return f'<span class="math-formula">{s}</span>'

def _align_python_inline_comments(raw_code: str) -> str:
    lines = raw_code.splitlines()
    parsed = []
    for ln in lines:
        s = ln.rstrip()
        # Look for inline comment (# not at start of trimmed line, not inside quotes)
        in_sq = False
        in_dq = False
        esc = False
        hash_pos = -1
        for idx, ch in enumerate(s):
            if esc:
                esc = False
                continue
            if ch == '\\':
                esc = True
                continue
            if ch == "'" and not in_dq:
                in_sq = not in_sq
            elif ch == '"' and not in_sq:
                in_dq = not in_dq
            elif ch == '#' and not in_sq and not in_dq:
                if s[:idx].strip():
                    hash_pos = idx
                break
        if hash_pos > 0:
            code_part = s[:hash_pos].rstrip()
            comment_part = '# ' + s[hash_pos + 1:].strip()
            parsed.append((code_part, comment_part))
        else:
            parsed.append((s, None))
    code_lengths = [len(cp) for cp, cm in parsed if cm is not None]
    if len(code_lengths) >= 2:
        max_len = min(max(code_lengths), 32)
        out_lines = []
        for cp, cm in parsed:
            if cm is not None and len(cp) <= max_len and (max_len + 2 + len(cm) <= 45):
                pad = ' ' * (max_len - len(cp) + 2)
                out_lines.append(f"{cp}{pad}{cm}")
            elif cm is not None:
                out_lines.append(f"{cp}  {cm}")
            else:
                out_lines.append(cp)
        return '\n'.join(out_lines)
    return raw_code

def _normalize_py_slices(s: str) -> str:
    return re.sub(r'\[:\s+:\s*(-?\w*)\]', r'[::\1]', s)

# 3. Markdown to HTML converter for K-notes (splits into micro-step chunks!)
def md_inline(text):
    # Protect inline code `...` first and escape HTML inside it so `<tag>` placeholders don't vanish
    code_stash = []
    def _save_code(m):
        code_stash.append(f'<code>{html.escape(_normalize_py_slices(m.group(1)))}</code>')
        return f'\x00CODE{len(code_stash) - 1}\x00'
    text = re.sub(r'`([^`\n]+)`', _save_code, text)
    # Protect only real HTML formatting/layout tags if already present
    tag_stash = []
    def _save_tag(m):
        tag_stash.append(m.group(0))
        return f'\x00TAG{len(tag_stash) - 1}\x00'
    text = re.sub(
        r'</?(?:strong|em|b|i|u|br|code|span|sub|sup|mark|kbd|a|p|div|ul|ol|li|table|tr|th|td|h[1-6])\b[^>]*>',
        _save_tag,
        text,
        flags=re.I,
    )
    # Escape remaining HTML characters
    text = html.escape(text)
    # Restore HTML tags
    for idx, t_html in enumerate(tag_stash):
        text = text.replace(f'\x00TAG{idx}\x00', t_html)
    # Convert $$...$$ and $...$ math expressions into clean readable text
    text = re.sub(r'\$\$([^\$]+)\$\$', lambda m: _format_latex_expr(m.group(1)), text)
    text = re.sub(r'\$([^$\n]+)\$', lambda m: _format_latex_expr(m.group(1)), text)
    # Bold **...** (supports nested *...* inside bold)
    text = re.sub(r'\*\*((?:(?!\*\*).)+?)\*\*', r'<strong>\1</strong>', text)
    # Italic *...* (ignores standalone (*) / (*?) and requires non-space inner bounds)
    text = re.sub(r'(?<![\w*\\])\*([^\s*\n)][^\*\n]*?[^\s*\n(]|[^\s*\n()])\*(?![\w*])', r'<em>\1</em>', text)
    # Restore inline code
    for idx, c_html in enumerate(code_stash):
        text = text.replace(f'\x00CODE{idx}\x00', c_html)
    # Clean stray spaces before punctuation after </code> and inside parens ( <code>...</code> )
    text = re.sub(r'</code>\s+([,.;:?!])', r'</code>\1', text)
    text = re.sub(r'\(\s+<code>', r'(<code>', text)
    text = re.sub(r'</code>\s+\)', r'</code>)', text)
    return text

_NON_PY_PREFIX_RE = re.compile(
    r'^(SELECT|FROM|INSERT|UPDATE|DELETE|CREATE|ALTER|GET |POST |PUT |PATCH |HEAD |OPTIONS |HTTP/|pip |poetry |uvicorn |gunicorn |django-admin |pytest |python |curl |git |docker |alembic )'
)

def ascii_to_vector_svg(raw_text: str, title: str = "СХЕМА АРХИТЕКТУРЫ") -> str:
    raw_lines = raw_text.splitlines()
    if not raw_lines:
        return ""
    uid = f"d{hashlib.md5(raw_text.encode('utf-8')).hexdigest()[:8]}"
    max_cols = max(len(line) for line in raw_lines)
    num_rows = len(raw_lines)
    char_w = 9.8
    row_h = 20
    pad_x = 18
    top_header_h = 36
    pad_bottom = 16
    svg_w = int(max(max_cols * char_w + pad_x * 2, 320))
    svg_h = int(top_header_h + num_rows * row_h + pad_bottom)
    min_w = min(svg_w, 540) if svg_w > 540 else svg_w
    svg_style = (
        f"width:100%;min-width:{min_w}px;max-width:{svg_w}px;height:auto;display:block;margin:0 auto;border-radius:12px;"
        if svg_w > 540
        else f"max-width:{svg_w}px;height:auto;display:block;margin:0 auto;border-radius:12px;"
    )

    svg_lines = []
    svg_lines.append(f'<svg class="arch-vector-svg" viewBox="0 0 {svg_w} {svg_h}" width="100%" style="{svg_style}" xmlns="http://www.w3.org/2000/svg">')
    svg_lines.append('  <defs>')
    svg_lines.append(f'    <linearGradient id="bgGrad_{uid}" x1="0%" y1="0%" x2="100%" y2="100%">')
    svg_lines.append('      <stop offset="0%" stop-color="#12151d"/>')
    svg_lines.append('      <stop offset="100%" stop-color="#0a0c10"/>')
    svg_lines.append('    </linearGradient>')
    svg_lines.append(f'    <pattern id="diagGrid_{uid}" width="16" height="16" patternUnits="userSpaceOnUse">')
    svg_lines.append('      <path d="M 16 0 L 0 0 0 16" fill="none" stroke="rgba(255,255,255,0.025)" stroke-width="0.5"/>')
    svg_lines.append('    </pattern>')
    svg_lines.append('  </defs>')
    svg_lines.append(f'  <rect width="{svg_w}" height="{svg_h}" rx="12" fill="url(#bgGrad_{uid})" stroke="rgba(255,255,255,0.09)" stroke-width="1"/>')
    svg_lines.append(f'  <rect y="{top_header_h}" width="{svg_w}" height="{svg_h - top_header_h}" fill="url(#diagGrid_{uid})"/>')
    svg_lines.append(f'  <path d="M 0 12 Q 0 0 12 0 L {svg_w - 12} 0 Q {svg_w} 0 {svg_w} 12 L {svg_w} {top_header_h} L 0 {top_header_h} Z" fill="rgba(255,255,255,0.02)"/>')
    svg_lines.append(f'  <line x1="0" y1="{top_header_h}" x2="{svg_w}" y2="{top_header_h}" stroke="rgba(255,255,255,0.06)" stroke-width="1"/>')
    svg_lines.append('  <circle cx="18" cy="18" r="4" fill="#38ef7d"/>')
    svg_lines.append('  <circle cx="30" cy="18" r="4" fill="#00e5ff" opacity="0.7"/>')
    svg_lines.append(f'  <text x="44" y="22" fill="#8b9bb4" font-family="-apple-system, BlinkMacSystemFont, \'Segoe UI\', Roboto, sans-serif" font-size="11" font-weight="700" letter-spacing="0.8">{html.escape(title)}</text>')
    
    start_y = top_header_h + 18
    for idx, line in enumerate(raw_lines):
        y_pos = start_y + idx * row_h
        escaped_line = html.escape(line)
        if any(ch in line for ch in "┌┐└┘├┤│─"):
            fill_color = "#94a3b8"
        elif re.match(r'^\s*\d+\.', line):
            fill_color = "#f1f5f9"
        elif any(ch in line for ch in "▲▼►◄"):
            fill_color = "#00e5ff"
        elif line.strip().startswith("(") and line.strip().endswith(")"):
            fill_color = "#64748b"
        else:
            fill_color = "#cbd5e1"
            
        svg_lines.append(f'  <text x="{pad_x}" y="{y_pos}" fill="{fill_color}" font-family="\'JetBrains Mono\', \'Fira Code\', monospace" font-size="12.5" xml:space="preserve">{escaped_line}</text>')
        
    svg_lines.append('</svg>')
    return '\n'.join(svg_lines)

def _is_runnable_python(code_lang, raw_code):
    if not raw_code or code_lang not in ('python', 'py', ''):
        return False
    if _NON_PY_PREFIX_RE.match(raw_code):
        return False
    try:
        ast.parse(raw_code)
        return True
    except SyntaxError:
        return False

def md_chunk_to_html(md_chunk, ctx_blocks=None):
    if ctx_blocks is None:
        ctx_blocks = []
    lines = md_chunk.strip().split('\n')
    out = []
    in_code = False
    code_lang = ''
    code_buf = []
    in_ul = False
    in_table = False
    table_rows = []
    in_bq = False
    bq_lines = []
    chunk_title = ''

    def flush_ul():
        nonlocal in_ul
        if in_ul:
            out.append('</ul>')
            in_ul = False

    def _split_md_table_row(row):
        s = row.strip()
        if s.startswith('|'):
            s = s[1:]
        if s.endswith('|') and not s.endswith('\\|'):
            s = s[:-1]
        cells = []
        cur = []
        in_bt = False
        i = 0
        while i < len(s):
            ch = s[i]
            if ch == '\\' and i + 1 < len(s) and s[i + 1] == '|':
                cur.append('|')
                i += 2
                continue
            if ch == '`':
                in_bt = not in_bt
                cur.append(ch)
            elif ch == '|' and not in_bt:
                cells.append(''.join(cur).strip())
                cur = []
            else:
                cur.append(ch)
            i += 1
        cells.append(''.join(cur).strip())
        return cells

    def flush_table():
        nonlocal in_table, table_rows
        if in_table and table_rows:
            out.append('<table>')
            for r_idx, row in enumerate(table_rows):
                cells = _split_md_table_row(row)
                if all(re.match(r'^[-:\s]+$', c) for c in cells if c):
                    continue
                tag = 'th' if r_idx == 0 else 'td'
                out.append('<tr>' + ''.join(f'<{tag}>{md_inline(c)}</{tag}>' for c in cells) + '</tr>')
            out.append('</table>')
            table_rows = []
            in_table = False

    def flush_bq():
        nonlocal in_bq, bq_lines
        if in_bq and bq_lines:
            jr_parts = []
            sr_parts = []
            cur_role = None
            other_lines = []
            for bl in bq_lines:
                m_jr = re.match(r'^[-*]?\s*\*\*Junior[^*]*\*\*:\s*(.*)', bl)
                m_sr = re.match(r'^[-*]?\s*\*\*Senior[^*]*\*\*:\s*(.*)', bl)
                if m_jr:
                    cur_role = 'jr'
                    if m_jr.group(1).strip():
                        jr_parts.append(m_jr.group(1).strip())
                elif m_sr:
                    cur_role = 'sr'
                    if m_sr.group(1).strip():
                        sr_parts.append(m_sr.group(1).strip())
                elif re.match(r'^\*\*Junior\s+vs\s+Senior\*\*:?$', bl, re.I):
                    cur_role = None
                elif cur_role in ('jr', 'sr') and re.match(r'^(?:\d+\.|[-*])\s+', bl):
                    item_txt = bl.strip()
                    if cur_role == 'jr':
                        jr_parts.append(item_txt)
                    else:
                        sr_parts.append(item_txt)
                else:
                    cur_role = None
                    other_lines.append(bl)
            if jr_parts and sr_parts:
                jr_html = '<br>'.join(md_inline(x) for x in jr_parts)
                sr_html = '<br>'.join(md_inline(x) for x in sr_parts)
                if other_lines:
                    out.append('<div class="notice">' + '<br>'.join(md_inline(x) for x in other_lines) + '</div>')
                out.append(
                    f'<div class="jvs-grid">'
                    f'<div class="jvs-box jvs-box--jr"><span class="jvs-title">❌ Подход Junior</span>{jr_html}</div>'
                    f'<div class="jvs-box jvs-box--sr"><span class="jvs-title">✅ Подход Senior</span>{sr_html}</div>'
                    f'</div>'
                )
            else:
                alert_map = {
                    'TIP': '💡 <strong>Совет:</strong>',
                    'NOTE': 'ℹ️ <strong>Примечание:</strong>',
                    'IMPORTANT': '📌 <strong>Важно:</strong>',
                    'WARNING': '⚠️ <strong>Внимание:</strong>',
                    'CAUTION': '🚨 <strong>Осторожно:</strong>',
                }
                notice_parts = []
                li_buf = []
                pending_prefix = ''
                def _flush_bq_li():
                    if li_buf:
                        notice_parts.append('<ul>' + ''.join(f'<li>{md_inline(x)}</li>' for x in li_buf) + '</ul>')
                        li_buf.clear()
                for bl in bq_lines:
                    m_al = re.match(r'^\[!(TIP|NOTE|IMPORTANT|WARNING|CAUTION)\]\s*(.*)$', bl.strip(), re.I)
                    if m_al:
                        _flush_bq_li()
                        badge = alert_map.get(m_al.group(1).upper(), '')
                        rest = m_al.group(2).strip()
                        if rest:
                            notice_parts.append(f'<p>{badge} {md_inline(rest)}</p>')
                        else:
                            pending_prefix = badge
                    elif bl.startswith('- ') or bl.startswith('* '):
                        if pending_prefix:
                            notice_parts.append(f'<p>{pending_prefix}</p>')
                            pending_prefix = ''
                        li_buf.append(bl[2:].strip())
                    else:
                        _flush_bq_li()
                        if pending_prefix:
                            notice_parts.append(f'<p>{pending_prefix} {md_inline(bl)}</p>')
                            pending_prefix = ''
                        else:
                            notice_parts.append(f'<p>{md_inline(bl)}</p>')
                _flush_bq_li()
                if pending_prefix:
                    notice_parts.append(f'<p>{pending_prefix}</p>')
                out.append('<div class="notice">' + ''.join(notice_parts) + '</div>')
            bq_lines = []
            in_bq = False

    for line in lines:
        if line.strip().startswith('```'):
            flush_ul()
            flush_table()
            flush_bq()
            if not in_code:
                in_code = True
                code_lang = line.strip()[3:].strip().lower()
                code_buf = []
            else:
                in_code = False
                raw_code = textwrap.dedent('\n'.join(code_buf)).strip()
                if not raw_code:
                    continue
                is_py = _is_runnable_python(code_lang, raw_code)
                if is_py or code_lang in ('python', 'py', ''):
                    raw_code = _normalize_py_slices(_align_python_inline_comments(raw_code))
                esc_code = html.escape(raw_code)
                lang_label = code_lang or ('python' if is_py else 'code')
                header_bar = f'<div class="code-run-bar"><span class="code-lang-tag">{lang_label}</span><button type="button" class="btn-copy-code" data-copy-code="1" title="Скопировать код">Копировать</button></div>'
                is_diagram = not is_py and (
                    code_lang in ('diagram', 'ascii') or
                    any(ch in raw_code for ch in '┌┐└┘├┤│►◄▲▼├──└──')
                )
                if is_diagram:
                    diag_svg = ascii_to_vector_svg(raw_code)
                    out.append(f'<div class="diagram-vector-card" style="margin:14px 0;max-width:100%;overflow-x:auto;-webkit-overflow-scrolling:touch;">{diag_svg}</div>')
                else:
                    out.append(f'<div class="snippet-wrap">{header_bar}<pre><code>{esc_code}</code></pre></div>')
            continue

        if in_code:
            code_buf.append(line)
            continue

        s = line.strip()
        if not s:
            flush_ul()
            flush_table()
            flush_bq()
            continue

        if s.startswith('>') and not s.startswith('>>>') and not s.startswith('>>'):
            flush_ul()
            flush_table()
            in_bq = True
            bq_content = s[1:].strip()
            if bq_content:
                bq_lines.append(bq_content)
            continue
        else:
            flush_bq()

        if s.startswith('|') and s.endswith('|'):
            flush_ul()
            in_table = True
            table_rows.append(s)
            continue
        else:
            flush_table()

        if s.startswith('# '):
            flush_ul()
            t = s[2:].strip()
            if not chunk_title:
                chunk_title = re.sub(r'^[^\wА-Яа-яЁё]*К-\d+\.\s*', '', t).strip() or t
            out.append(f'<h4>{md_inline(t)}</h4>')
        elif s.startswith('## '):
            flush_ul()
            t = s[3:].strip()
            if not chunk_title:
                chunk_title = t
            out.append(f'<h4>{md_inline(t)}</h4>')
        elif s.startswith('### '):
            flush_ul()
            t = s[4:].strip()
            if not chunk_title:
                chunk_title = t
            out.append(f'<h4>{md_inline(t)}</h4>')
        elif s.startswith('- ') or s.startswith('* '):
            if not in_ul:
                out.append('<ul>')
                in_ul = True
            out.append(f'<li>{md_inline(s[2:].strip())}</li>')
        elif re.match(r'^\d+\.\s+', s):
            if not in_ul:
                out.append('<ul>')
                in_ul = True
            item_txt = re.sub(r'^\d+\.\s+', '', s)
            out.append(f'<li>{md_inline(item_txt)}</li>')
        else:
            flush_ul()
            out.append(f'<p>{md_inline(s)}</p>')

    flush_ul()
    flush_table()
    flush_bq()
    if in_code and code_buf:
        raw_tail = textwrap.dedent('\n'.join(code_buf)).strip()
        if raw_tail:
            out.append(f'<pre><code>{html.escape(_normalize_py_slices(raw_tail))}</code></pre>')

    final_title = chunk_title or 'Ключевая концепция'
    final_title = re.sub(
        r'\$([^$\n]+)\$',
        lambda m: re.sub(r'<[^>]+>', '', _format_latex_expr(m.group(1))),
        final_title,
    )
    if out and not re.match(r'^<h[1-6]\b', out[0].strip(), re.I):
        out.insert(0, f'<h4>{md_inline(final_title)}</h4>')

    return final_title, '\n'.join(out)

def parse_k_note(cid):
    info = k_files_map[cid]
    with open(info['path'], encoding='utf-8') as f:
        txt = f.read()
    # Strip RemNote header line
    m_hdr = re.match(r'^📖 Перечитать конспект:\s*(.*?)\s*>>.*?\n+', txt)
    raw_hdr_title = _clean_display_title(m_hdr.group(1).strip()) if m_hdr else info['title']
    clean_title = _NOTE_TITLE_OVERRIDES.get(cid, raw_hdr_title)
    txt = re.sub(r'^📖 Перечитать конспект:.*?\n+', '', txt).strip()
    txt = re.sub(r'^---\s*\n+', '', txt).strip()
    raw_chunks = [c.strip() for c in re.split(r'\n---\n', txt) if c.strip()]
    steps = []
    ctx_blocks = []
    for _idx, rc in enumerate(raw_chunks):
        stitle, shtml = md_chunk_to_html(rc, ctx_blocks=ctx_blocks)
        if shtml.strip():
            steps.append({'title': stitle, 'html': shtml})
    if not steps:
        steps.append({'title': clean_title, 'html': f'<p>{md_inline(clean_title)}</p>'})
    if cid == 'К-222':
        if len(steps) > 3 and steps[3].get('html'):
            steps[3]['html'] = steps[3]['html'].replace('<strong><code>.is_symlink()</code></strong>', '<code>.is_symlink()</code>')
            steps[3]['html'] = steps[3]['html'].replace('размер в байтах (<code>st_size</code>)', 'размер <code>st_size</code>')
        if len(steps) > 4 and steps[4].get('html'):
            steps[4]['html'] = steps[4]['html'].replace('<code>iterdir()</code>', '<b><code>iterdir()</code></b>')
            steps[4]['html'] = steps[4]['html'].replace('<code>rglob(pattern)</code>', '<b><code>rglob(pattern)</code></b>')
    return {'id': cid, 'title': clean_title, 'steps': steps}


def parse_f_deck(fid, module=None):
    key = f"{fid}@{module}" if (module and f"{fid}@{module}" in f_files_map) else fid
    info = f_files_map[key]
    cards = []
    with open(info['path'], encoding='utf-8') as f:
        content = f.read()

    cur_q_lines = []
    cur_a_lines = []
    in_answer = False

    def flush():
        nonlocal cur_q_lines, cur_a_lines, in_answer
        if cur_q_lines and cur_a_lines:
            q_text = '\n'.join(cur_q_lines).strip()
            a_text = '\n'.join(cur_a_lines).strip()
            if q_text and a_text:
                cards.append({'q': md_inline(q_text), 'a': md_inline(a_text)})
        cur_q_lines = []
        cur_a_lines = []
        in_answer = False

    for raw_line in content.splitlines():
        m_num = re.match(r'^\d+\.\s+(.*)$', raw_line)
        if m_num:
            flush()
            rest = m_num.group(1)
            if '>>' in rest:
                q_part, a_part = rest.split('>>', 1)
                cur_q_lines.append(q_part.strip())
                if a_part.strip():
                    cur_a_lines.append(a_part.strip())
                in_answer = True
            else:
                cur_q_lines.append(rest.strip())
                in_answer = False
            continue

        if not in_answer:
            if '>>' in raw_line:
                q_part, a_part = raw_line.split('>>', 1)
                if q_part.strip():
                    cur_q_lines.append(q_part.strip())
                if a_part.strip():
                    cur_a_lines.append(a_part.strip())
                in_answer = True
            else:
                cur_q_lines.append(raw_line)
        else:
            cur_a_lines.append(raw_line)

    flush()
    return {'id': key, 'title': info['title'], 'cards': cards}

# Test parsing all Mod 01 notes & cards
mod1_k_ids = [f"К-{i:03d}" for i in range(1, 62)] + [f"К-{i:03d}" for i in range(217, 224)]
parsed_notes = {cid: parse_k_note(cid) for cid in mod1_k_ids if cid in k_files_map}
print("Parsed Mod 01 notes:", len(parsed_notes), "total steps:", sum(len(n['steps']) for n in parsed_notes.values()))