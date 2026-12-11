import ast
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
TASKS_DIR = ROOT / 'data' / 'content' / 'tasks'
MANIFEST_PATH = TASKS_DIR / 'manifest.json'
MAIN_TASKS_PATH = ROOT / 'data' / 'content' / 'tasks.json'


def strip_html(text: str) -> str:
    s = re.sub(r'<[^>]+>', ' ', str(text or ''))
    s = (
        s.replace('&lt;', '<')
        .replace('&gt;', '>')
        .replace('&amp;', '&')
        .replace('&quot;', '"')
        .replace('&#x27;', "'")
    )
    return re.sub(r'\s+', ' ', s).strip()


def parse_hint_steps(hint: str) -> list[str]:
    text = str(hint or '').strip()
    if not text:
        return []
    parts = re.split(r'(?:^|\s+)Шаг\s+\d+\s*:\s*', text)
    return [p.strip() for p in parts if p.strip()]


def analyze_python_code(code: str) -> dict:
    info = {
        'classes': [],
        'funcs': [],
        'vars': [],
        'exceptions': set(),
        'imports': set(),
        'has_yield': False,
        'has_async': False,
    }
    if not code or not code.strip():
        return info
    try:
        tree = ast.parse(code)
    except SyntaxError:
        return info

    for node in ast.walk(tree):
        if isinstance(node, ast.ClassDef):
            methods = [
                n.name
                for n in node.body
                if isinstance(n, (ast.FunctionDef, ast.AsyncFunctionDef))
            ]
            info['classes'].append((node.name, methods))
        elif isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef)):
            if isinstance(node, ast.AsyncFunctionDef):
                info['has_async'] = True
            if node in tree.body:
                args = [a.arg for a in node.args.args if a.arg != 'self']
                ret = (
                    ast.unparse(node.returns)
                    if getattr(node, 'returns', None) is not None and hasattr(ast, 'unparse')
                    else ''
                )
                info['funcs'].append((node.name, args, ret, isinstance(node, ast.AsyncFunctionDef)))
        elif isinstance(node, ast.Raise) and node.exc is not None:
            if isinstance(node.exc, ast.Call) and isinstance(node.exc.func, ast.Name):
                info['exceptions'].add(node.exc.func.id)
            elif isinstance(node.exc, ast.Name):
                info['exceptions'].add(node.exc.id)
        elif isinstance(node, (ast.Yield, ast.YieldFrom)):
            info['has_yield'] = True
        elif isinstance(node, ast.Import):
            for alias in node.names:
                info['imports'].add(alias.name.split('.')[0])
        elif isinstance(node, ast.ImportFrom) and node.module:
            info['imports'].add(node.module.split('.')[0])

    for node in tree.body:
        if isinstance(node, ast.Assign):
            for tgt in node.targets:
                if isinstance(tgt, ast.Name) and not tgt.id.startswith('_'):
                    info['vars'].append(tgt.id)
    return info


def analyze_tests(tests: str) -> dict:
    raw = str(tests or '')
    # Исключаем служебные строки AST-проверок заглушек (__USER_CODE__, _fn_nodes_, _ast.)
    clean_lines = [
        ln
        for ln in raw.splitlines()
        if '__USER_CODE__' not in ln and '_fn_nodes_' not in ln and '_ast.' not in ln
    ]
    t = '\n'.join(clean_lines)

    res = {
        'globals': [],
        'exceptions': [],
        'edge_cases': [],
        'tables': [],
        'dict_keys': [],
        'is_sql': False,
        'is_docker': False,
    }
    for m in re.findall(r'assert\s+[\'"]([a-zA-Z_][a-zA-Z0-9_]*)[\'"]\s+in\s+globals\(\)', raw):
        if m not in res['globals']:
            res['globals'].append(m)

    for exc in [
        'ValueError',
        'KeyError',
        'IndexError',
        'TypeError',
        'RuntimeError',
        'ZeroDivisionError',
        'StopIteration',
        'FileNotFoundError',
        'TimeoutError',
        'PermissionError',
        'IntegrityError',
    ]:
        if exc in t and exc not in res['exceptions']:
            res['exceptions'].append(exc)

    if 'sqlite3' in t or 'CREATE TABLE' in t.upper():
        res['is_sql'] = True
        res['tables'] = list(
            dict.fromkeys(
                re.findall(
                    r'CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?([a-zA-Z_][a-zA-Z0-9_]*)',
                    t,
                    re.I,
                )
            )
        )

    if 'dockerfile' in t.lower() or ('FROM ' in t and 'WORKDIR' in t):
        res['is_docker'] = True

    if re.search(r'\(\s*\[\s*\]\s*[,)]|==\s*\[\s*\]|\(\s*\[\s*\]\s*\)', t):
        res['edge_cases'].append('пустой список `[]`')
    if re.search(r'\(\s*[\'"]{2}\s*[,)]|==\s*[\'"]{2}', t):
        res['edge_cases'].append('пустая строка `""`')
    if re.search(r'\(\s*\{\s*\}\s*[,)]|==\s*\{\s*\}', t):
        res['edge_cases'].append('пустой словарь `{}`')
    if re.search(r"b['\"]{2}", t):
        res['edge_cases'].append('пустые байты `b""`')
    if re.search(r'\(\s*None\s*[,)]|==\s*None\b|\bis\s+None\b', t):
        res['edge_cases'].append('значение `None`')
    if re.search(r'\(\s*0\s*[,)]|==\s*0\b', t):
        res['edge_cases'].append('нулевое значение `0`')
    if re.search(r'\(\s*-\d+|,\s*-\d+|==\s*-\d+', t):
        res['edge_cases'].append('отрицательные значения')

    keys = re.findall(r'\[[\'"]([a-zA-Z_][a-zA-Z0-9_]*)[\'"]\]', t)
    for k in keys:
        if k not in res['dict_keys'] and k not in ('body', 'id', 'name'):
            res['dict_keys'].append(k)

    return res


def detect_sql_concept(sol_code: str) -> str:
    up = (sol_code or '').upper()
    sql_features = []
    if 'WITH ' in up:
        sql_features.append('обобщённое табличное выражение (CTE `WITH`)')
    if 'OVER (' in up or 'OVER(' in up:
        sql_features.append('оконные функции (`OVER (...)`)')
    if 'LEFT JOIN' in up:
        sql_features.append('левое внешнее соединение (`LEFT JOIN`) для сохранения строк без пары')
    elif 'INNER JOIN' in up or 'JOIN ' in up:
        sql_features.append('соединение таблиц через `JOIN ... ON` по внешнему ключу')
    if 'GROUP BY' in up:
        sql_features.append(
            'группировка `GROUP BY` с агрегацией'
            + (' и фильтрацией групп `HAVING`' if 'HAVING' in up else '')
        )
    if 'COALESCE' in up:
        sql_features.append('обработка `NULL` через `COALESCE`')
    if sql_features:
        return 'используйте ' + ', '.join(sql_features) + '.'
    return ''


def detect_python_concept(sol_ast: dict, sol_code: str) -> str:
    imps = sol_ast.get('imports', set())
    sol = sol_code or ''
    hints = []
    if 'collections' in imps:
        if 'deque' in sol:
            hints.append('очередь `collections.deque` для операций за `O(1)`')
        if 'Counter' in sol:
            hints.append('счётчик частот `collections.Counter`')
        if 'defaultdict' in sol:
            hints.append('словарь со значением по умолчанию `collections.defaultdict`')
    if 'heapq' in imps:
        hints.append('двоичная куча `heapq` для эффективного извлечения минимума/максимума')
    if 'bisect' in imps:
        hints.append('бинарный поиск `bisect` за `O(log N)`')
    if 'asyncio' in imps or sol_ast.get('has_async'):
        hints.append('асинхронные корутины (`async`/`await`) без блокировки event loop')
    if 'threading' in imps:
        hints.append('синхронизация потоков (`threading.Lock` / примитивы конкурентности)')
    if 'contextlib' in imps or '__enter__' in sol:
        hints.append('протокол контекстного менеджера для гарантированного освобождения/отката ресурсов')
    if 'functools' in imps:
        if 'lru_cache' in sol or 'cache' in sol:
            hints.append('мемоизация через `functools.lru_cache`')
        if 'wraps' in sol:
            hints.append('сохранение метаданных обёрнутой функции через `functools.wraps`')
    if 'unittest' in imps:
        hints.append('изоляция внешних зависимостей через `unittest.mock`')
    if sol_ast.get('has_yield'):
        hints.append('ленивая генерация значений через `yield` за `O(1)` по памяти')
    if hints:
        return 'опирайтесь на ' + ', '.join(hints[:2]) + '.'
    return ''


def build_four_hints(task: dict) -> list[str]:
    existing_soc = [str(s).strip() for s in (task.get('socraticSteps') or []) if str(s).strip()]
    # Если уже есть 4+ полноценных индивидуальных шага — сохраняем их без потери смысла
    if len(existing_soc) >= 4:
        return [s.replace('—', '–') for s in existing_soc[:4]]

    title = str(task.get('title') or '').strip()
    init_code = str(task.get('initialCode') or '')
    sol_code = str(task.get('solution') or '')
    tests = str(task.get('tests') or '')
    hint_raw = str(task.get('hint') or '')

    hint_steps = parse_hint_steps(hint_raw)
    init_ast = analyze_python_code(init_code)
    sol_ast = analyze_python_code(sol_code)
    tests_info = analyze_tests(tests)

    target_names = tests_info['globals'][:]
    if not target_names:
        target_names = (
            [c[0] for c in init_ast['classes']]
            + [f[0] for f in init_ast['funcs']]
            + init_ast['vars']
        )
    main_target = target_names[0] if target_names else ''

    # 1. Граничные условия
    edge_parts = []
    if tests_info['edge_cases']:
        edge_parts.append(
            'проверьте работу'
            + (f' `{main_target}`' if main_target else '')
            + ' на граничных входах: '
            + ', '.join(tests_info['edge_cases'][:4])
        )
    all_excs = sorted(set(tests_info['exceptions']) | set(sol_ast['exceptions']))
    if all_excs:
        edge_parts.append(
            'убедитесь, что в некорректных сценариях выбрасывается `'
            + '`, `'.join(all_excs[:2])
            + '`'
        )
    if tests_info['is_sql'] and tests_info['tables']:
        tbls = ', '.join(f'`{tb}`' for tb in tests_info['tables'][:4])
        edge_parts.append(
            f'учтите пустую выборку, дубликаты, `NULL`-значения и порядок сортировки в таблицах {tbls}'
        )
    elif tests_info['is_docker']:
        edge_parts.append(
            'проверьте порядок слоёв для кэширования, наличие непривилегированного пользователя (`USER`) и изоляцию сборочных зависимостей'
        )

    if edge_parts:
        h_edge = 'Граничные условия: ' + '; '.join(edge_parts) + '.'
    elif init_ast['funcs']:
        fn_name, fn_args, _, _ = init_ast['funcs'][0]
        args_str = ', '.join(f'`{a}`' for a in fn_args[:3])
        if args_str:
            h_edge = f'Граничные условия: проверьте функцию `{fn_name}` на крайних значениях параметров {args_str} (пустые коллекции, нулевые значения или отсутствие совпадений).'
        else:
            h_edge = f'Граничные условия: проверьте поведение `{fn_name}()` при повторных вызовах и нестандартных входных данных.'
    elif init_ast['classes']:
        cls_name, methods = init_ast['classes'][0]
        m_str = ', '.join(f'`{m}`' for m in methods[:3] if m != '__init__')
        h_edge = f'Граничные условия: проверьте состояние экземпляра `{cls_name}` сразу после инициализации и при вызове методов {m_str or "класса"} на пустых или граничных данных.'
    else:
        h_edge = f'Граничные условия: проверьте корректность результата для задачи «{title}» на минимальных, пустых и повторных входных данных.'

    # 2. Концепция
    concept_body = ''
    if existing_soc:
        concept_body = re.sub(r'^Концепция:\s*', '', existing_soc[0], flags=re.I)
    elif tests_info['is_sql']:
        concept_body = detect_sql_concept(sol_code) or (hint_steps[0] if hint_steps else '')
    elif hint_steps:
        concept_body = hint_steps[0]
    else:
        concept_body = detect_python_concept(sol_ast, sol_code)

    if not concept_body:
        concept_body = f'определите ключевую структуру данных и инвариант для «{title}» с учётом оптимальной сложности.'
    h_concept = concept_body if re.match(r'^Концепция:', concept_body, re.I) else f'Концепция: {concept_body}'

    # 3. Декомпозиция
    if len(existing_soc) >= 2:
        d_parts = [
            re.sub(r'^(Декомпозиция|Концепция|Граничные условия|Контракт):\s*', '', x, flags=re.I)
            for x in existing_soc[1:]
        ]
        h_decomp = 'Декомпозиция: ' + ' '.join(d_parts)
    elif len(hint_steps) >= 4:
        h_decomp = 'Декомпозиция: ' + ' '.join(f'{i + 1}) {st}' for i, st in enumerate(hint_steps[1:3]))
    elif len(hint_steps) >= 2:
        h_decomp = 'Декомпозиция: ' + ' '.join(f'{i + 1}) {st}' for i, st in enumerate(hint_steps[1:]))
    elif len(hint_steps) == 1:
        py_c = detect_python_concept(sol_ast, sol_code)
        if py_c and py_c not in concept_body:
            h_decomp = f'Декомпозиция: {py_c} Разбейте решение на проверку входных ограничений, основное преобразование и формирование возвращаемого результата.'
        else:
            h_decomp = f'Декомпозиция: разбейте «{title}» на подготовку данных, основную обработку и формирование итогового значения.'
    else:
        h_decomp = f'Декомпозиция: разбейте «{title}» на проверку граничных условий, основную обработку и возврат результата без побочных мутаций.'

    # 4. Контракт
    contract_parts = []
    funcs_src = sol_ast['funcs'] if sol_ast['funcs'] else init_ast['funcs']
    if funcs_src:
        sigs = []
        for fname, fargs, fret, is_async in funcs_src[:2]:
            pref = 'async def ' if is_async else ''
            ret_s = f' -> {fret}' if fret else ''
            sigs.append(f'`{pref}{fname}({", ".join(fargs)}){ret_s}`')
        contract_parts.append('соблюдайте сигнатуру ' + ', '.join(sigs))
    elif init_ast['classes']:
        cls_name, methods = init_ast['classes'][0]
        m_list = ', '.join(f'`{m}`' for m in methods[:5])
        contract_parts.append(f'реализуйте класс `{cls_name}` с методами {m_list}')
    elif tests_info['globals']:
        g_list = ', '.join(f'`{g}`' for g in tests_info['globals'][:3])
        contract_parts.append(f'итоговое значение должно быть доступно в {g_list}')

    if sol_ast['has_yield']:
        contract_parts.append('функция обязана быть генератором (`yield`)')
    if tests_info['dict_keys']:
        dk = ', '.join(f'`{k}`' for k in tests_info['dict_keys'][:5])
        contract_parts.append(f'проверьте точные имена ключей/полей: {dk}')
    if len(hint_steps) >= 4:
        contract_parts.append(hint_steps[3].rstrip('.'))

    if contract_parts:
        h_contract = 'Контракт: ' + '; '.join(contract_parts) + '.'
    else:
        h_contract = f'Контракт: убедитесь, что решение для «{title}» возвращает ожидаемый тип данных, а не печатает его через `print()`.'

    return [s.replace('—', '–') for s in (h_edge, h_concept, h_decomp, h_contract)]


def main() -> None:
    manifest = json.loads(MANIFEST_PATH.read_text(encoding='utf-8'))
    updated_by_id = {}
    total_updated = 0

    for ch in manifest.get('chunks', []):
        chunk_path = TASKS_DIR / ch['file']
        arr = json.loads(chunk_path.read_text(encoding='utf-8'))
        for t in arr:
            t['socraticSteps'] = build_four_hints(t)
            updated_by_id[t['id']] = t['socraticSteps']
            total_updated += 1
        chunk_path.write_text(json.dumps(arr, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    if MAIN_TASKS_PATH.exists():
        main_data = json.loads(MAIN_TASKS_PATH.read_text(encoding='utf-8'))
        tasks_list = main_data.get('tasks', []) if isinstance(main_data, dict) else main_data
        for t in tasks_list:
            if t.get('id') in updated_by_id:
                t['socraticSteps'] = updated_by_id[t['id']]
        MAIN_TASKS_PATH.write_text(json.dumps(main_data, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')

    print(f'Обновлено задач: {total_updated}, все с 4 индивидуальными подсказками socraticSteps.')


if __name__ == '__main__':
    main()
