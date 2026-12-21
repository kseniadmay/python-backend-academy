// @ts-nocheck
/* Задачи боссов модулей и сценарии STAR для мок-интервью */

export const MODULE_BOSS_TASKS = {

  python: {

    id: 'boss-python',

    trackKey: 'python',

    tier: '👑 Уровень 7',

    topic: 'Модуль 01 · 🐍 Python Boss',

    title: 'Транзакционный сейф инвентаря с контекстным менеджером и генератором',

    desc: `<p>Реализуй класс <code>InventoryVault</code>, объединяющий ключевые концепции Модуля 01 (ООП, контекстные менеджеры, исключения и генераторы):</p>

<ul>

  <li><code>__init__(self, initial=None)</code> — сохраняет копию словаря остатков <code>{sku: count}</code> и список журнала операций <code>self.audit_log = []</code>;</li>

  <li><code>adjust(self, sku: str, delta: int) -> int</code> — изменяет остаток товара на <code>delta</code>. Если итоговый остаток становится меньше <code>0</code>, выбрасывает <code>ValueError("insufficient stock")</code> без изменения текущего остатка; иначе записывает кортеж <code>(sku, delta, new_qty)</code> в <code>self.audit_log</code> и возвращает <code>new_qty</code>;</li>

  <li>Контекстный менеджер <code>__enter__</code> / <code>__exit__</code> — при входе делает снимок состояния (остатки и длину <code>audit_log</code>). Если внутри блока <code>with</code> возникло любое исключение, полностью откатывает остатки и <code>audit_log</code> к снимку (и не подавляет исключение);</li>

  <li>Генератор <code>iter_low_stock(self, threshold: int)</code> — лениво (через <code>yield</code>) выдаёт кортежи <code>(sku, qty)</code> для товаров с <code>qty &lt;= threshold</code> в алфавитном порядке <code>sku</code>.</li>

</ul>`,

    hint: 'Используй копирование словаря при входе в контекстный менеджер и восстанавливай состояние в __exit__, если exc_type не равен None.',

    socraticSteps: [
      'Проверьте случай нехватки остатка (`new_qty < 0`): `adjust()` обязан выбросить `ValueError("insufficient stock")`, не меняя `self.stock` и не добавляя запись в `self.audit_log`. При исключении внутри `with vault:` состояние откатывается к снимку, а само исключение не подавляется.',
      'Снимок состояния в `__enter__` должен делать независимую копию словаря (`dict(self.stock)`) и сохранять исходную длину `self.audit_log`, чтобы вложенные мутации не затронули точку отката.',
      '1) В `adjust` сначала посчитайте новый остаток и проверьте `>= 0`, затем обновите словарь и журнал; 2) В `__enter__` сохраните снимок и верните `self`; 3) В `__exit__` при `exc_type is not None` восстановите `self.stock` и обрежьте `self.audit_log`; 4) В `iter_low_stock` отфильтруйте и отсортируйте `sku` по алфавиту.',
      'Метод `adjust(sku, delta) -> int` возвращает новый остаток, `__exit__` возвращает `False` (или `None`) для проброса ошибки, а `iter_low_stock(threshold)` лениво отдаёт кортежи `(sku, qty)` через `yield`.'
    ],

    initialCode: `class InventoryVault:

    def __init__(self, initial=None):

        self.stock = dict(initial or {})

        self.audit_log = []

    def adjust(self, sku: str, delta: int) -> int:

        # Твой код здесь

        pass

    def __enter__(self):

        # Сделай снимок для транзакции

        pass

    def __exit__(self, exc_type, exc_val, exc_tb):

        # Откати при исключении

        pass

    def iter_low_stock(self, threshold: int):

        # Генератор (yield) отсортированных (sku, qty) при qty <= threshold

        pass

`,

    tests: `

v = InventoryVault({"apple": 5, "banana": 2})

assert v.adjust("apple", -2) == 3, "adjust('apple', -2) должен вернуть новый остаток 3"

assert v.audit_log == [("apple", -2, 3)], f"Неверный журнал операций: {v.audit_log}"

try:

    with v:

        v.adjust("banana", 4)

        v.adjust("apple", -10)

    assert False, "При нехватке остатка должно выбрасываться ValueError"

except ValueError:

    pass

assert v.stock == {"apple": 3, "banana": 2}, f"Откат остатков в __exit__ не сработал: {v.stock}"

assert v.audit_log == [("apple", -2, 3)], f"Откат audit_log в __exit__ не сработал: {v.audit_log}"

gen = v.iter_low_stock(3)

import types

assert isinstance(gen, types.GeneratorType), "iter_low_stock должен быть генератором (использовать yield)"

assert list(gen) == [("apple", 3), ("banana", 2)], "Генератор должен выдавать отсортированные пары (sku, qty)"

`

  },

  web: {

    id: 'boss-web',

    trackKey: 'web',

    tier: '👑 Уровень 7',

    topic: 'Модуль 02 · 🌐 Web Boss',

    title: 'Мини HTTP-роутер с разбором Query-строки, CORS Preflight и 405 Method Not Allowed',

    desc: `<p>Реализуй класс <code>MiniWebRouter</code>, моделирующий работу HTTP-слоя и безопасности из Модуля 02:</p>

<ul>

  <li><code>add_route(self, method: str, path: str, handler)</code> — регистрирует обработчик для HTTP-метода (в верхнем регистре) и пути (без query-строки);</li>

  <li><code>dispatch(self, method: str, raw_url: str, origin: str = "") -> dict</code> — разбирает <code>raw_url</code> на путь и словарь query-параметров <code>params</code> (например, <code>"/items?tag=py&amp;limit=2"</code> → <code>{"tag": "py", "limit": "2"}</code>);</li>

  <li>Если <code>method.upper() == "OPTIONS"</code> и путь зарегистрирован хотя бы для одного метода, возвращает <code>{"status": 204, "headers": {"Access-Control-Allow-Methods": "GET, POST", "Access-Control-Allow-Origin": origin or "*"}, "body": ""}</code> (методы пути в алфавитном порядке через <code>", "</code>);</li>

  <li>Если путь существует, но метод не поддерживается — возвращает <code>{"status": 405, "headers": {}, "body": "Method Not Allowed"}</code>; если путь не найден — <code>status: 404</code> и <code>body: "Not Found"</code>;</li>

  <li>При успешном совпадении вызывает <code>handler(params)</code> и возвращает <code>{"status": 200, "headers": {"Access-Control-Allow-Origin": origin or "*"}, "body": result}</code>.</li>

</ul>`,

    hint: 'Храни маршруты в вложенном словаре path -> {method: handler}, а строку запроса отделяй через split("?", 1).',

    socraticSteps: [
      'Проверьте три граничных сценария: `OPTIONS`-запрос (CORS preflight), путь без query-строки и путь, который зарегистрирован только для другого HTTP-метода (должен вернуть `405 Method Not Allowed`, а не `404`).',
      'Храните маршруты как `routes[path][METHOD]` (приводя метод к `.upper()`). Это позволяет мгновенно отличать неизвестный путь (`404`) от неподдерживаемого метода на существующем пути (`405`).',
      '1) Разбейте `raw_url` через `split("?", 1)` и распарсите query-параметры в словарь `{k: v}`; 2) Если `origin` непустой, добавьте заголовок `Access-Control-Allow-Origin`; 3) Для `OPTIONS` верните `204`, иначе проверьте наличие пути и метода.',
      '`dispatch(method, raw_url, origin="") -> dict` обязан возвращать словарь с ключами `status`, `headers`, `body`, передавая в `handler(params)` плоский словарь параметров.'
    ],

    initialCode: `class MiniWebRouter:

    def __init__(self):

        self.routes = {}

    def add_route(self, method: str, path: str, handler):

        # Зарегистрируй маршрут

        pass

    def dispatch(self, method: str, raw_url: str, origin: str = "") -> dict:

        # Разбери raw_url, обработай OPTIONS, 404, 405 и 200

        pass

`,

    tests: `

r = MiniWebRouter()

r.add_route("GET", "/items", lambda p: f"items:{p.get('tag','all')}")

r.add_route("POST", "/items", lambda p: "created")

res_ok = r.dispatch("GET", "/items?tag=books", "https://app.example")

assert res_ok == {"status": 200, "headers": {"Access-Control-Allow-Origin": "https://app.example"}, "body": "items:books"}, f"Неверный ответ для GET /items?tag=books: {res_ok}"

res_opt = r.dispatch("OPTIONS", "/items", "https://app.example")

assert res_opt and res_opt.get("status") == 204 and res_opt.get("headers", {}).get("Access-Control-Allow-Methods") == "GET, POST", f"Неверный CORS preflight ответ: {res_opt}"

res_405 = r.dispatch("DELETE", "/items")

assert res_405 and res_405.get("status") == 405, f"Ожидался статус 405 для неподдерживаемого метода: {res_405}"

res_404 = r.dispatch("GET", "/missing")

assert res_404 and res_404.get("status") == 404, f"Ожидался статус 404 для неизвестного пути: {res_404}"

`

  },

  backend: {

    id: 'boss-backend',

    trackKey: 'backend',

    tier: '👑 Уровень 7',

    topic: 'Модуль 03 · ⚙️ Backend Boss',

    title: 'Сервисный слой заказов с Unit of Work и идемпотентным ключом',

    desc: `<p>Реализуй функцию сервисного слоя <code>process_checkout(uow, user_id: int, sku: str, qty: int, idem_key: str) -> dict</code>:</p>

<ul>

  <li>Объект <code>uow</code> поддерживает контекстный менеджер <code>with uow:</code>, хранит словарь остатков <code>uow.stock</code>, список заказов <code>uow.orders</code>, словарь идемпотентности <code>uow.idem_cache</code> и метод <code>uow.commit()</code>;</li>

  <li>Если <code>idem_key</code> уже есть в <code>uow.idem_cache</code>, функция мгновенно возвращает сохранённый заказ без повторного списания;</li>

  <li>Если <code>qty &lt;= 0</code> или остатка <code>uow.stock.get(sku, 0) &lt; qty</code>, выбрасывает <code>ValueError("out of stock")</code> внутри контекста <code>with uow:</code> (так, чтобы <code>uow.committed</code> остался <code>False</code>);</li>

  <li>Иначе уменьшает <code>uow.stock[sku]</code> на <code>qty</code>, добавляет заказ <code>{"order_id": len(uow.orders) + 1, "user_id": user_id, "sku": sku, "qty": qty}</code> в <code>uow.orders</code>, сохраняет его в <code>uow.idem_cache[idem_key]</code>, вызывает <code>uow.commit()</code> и возвращает словарь заказа.</li>

</ul>`,

    hint: 'Проверяй ключ идемпотентности до списания остатков, а изменения вноси внутри блока with uow и завершай вызовом uow.commit().',

    socraticSteps: [
      'Проверьте повторный вызов с тем же `idem_key` (не должен списывать остаток и создавать новый заказ), нулевой/отрицательный `qty` и случай нехватки товара на складе (должен выбрасывать `ValueError` без вызова `uow.commit()`).',
      'Паттерн Unit of Work гарантирует атомарность бизнес-операции: все изменения `uow.stock`, `uow.orders` и `uow.idem_cache` фиксируются только при успешном `uow.commit()` внутри `with uow:`.',
      '1) До или в начале транзакции проверьте `idem_key in uow.idem_cache` и верните сохранённый заказ; 2) Проверьте `qty > 0` и достаточность `uow.stock.get(sku, 0)`; 3) Спишите остаток, сформируйте словарь заказа с `order_id = len(uow.orders) + 1`, запишите в `idem_cache` и вызовите `uow.commit()`.',
      'Функция `process_checkout(uow, user_id, sku, qty, idem_key) -> dict` возвращает словарь вида `{"order_id": ..., "user_id": ..., "sku": ..., "qty": ...}`.'
    ],

    initialCode: `class FakeUoW:

    def __init__(self, stock):

        self.stock = dict(stock)

        self.orders = []

        self.idem_cache = {}

        self.committed = False

        self._snap = None

    def __enter__(self):

        self.committed = False

        self._snap = (dict(self.stock), list(self.orders), dict(self.idem_cache))

        return self

    def __exit__(self, exc_type, exc_val, exc_tb):

        if exc_type is not None or not self.committed:

            self.stock, self.orders, self.idem_cache = self._snap

    def commit(self):

        self.committed = True

def process_checkout(uow: FakeUoW, user_id: int, sku: str, qty: int, idem_key: str) -> dict:

    # Реализуй идемпотентное оформление заказа через uow

    pass

`,

    tests: `

uow = FakeUoW({"book": 5})

o1 = process_checkout(uow, 10, "book", 2, "key-1")

assert o1 == {"order_id": 1, "user_id": 10, "sku": "book", "qty": 2}, f"Неверный словарь заказа: {o1}"

assert uow.stock["book"] == 3 and uow.committed is True, "Остаток должен уменьшиться до 3 и uow.commit() должен быть вызван"

o1_dup = process_checkout(uow, 10, "book", 2, "key-1")

assert o1_dup == o1 and uow.stock["book"] == 3 and len(uow.orders) == 1, "Повторный вызов с тем же idem_key не должен списывать остаток повторно"

try:

    process_checkout(uow, 10, "book", 10, "key-2")

    assert False, "При нехватке товара должно выбрасываться ValueError('out of stock')"

except ValueError:

    pass

assert uow.stock["book"] == 3 and len(uow.orders) == 1, "При ошибке транзакция UoW должна откатываться"

`

  },

  algorithms: {

    id: 'boss-algorithms',

    trackKey: 'algorithms',

    tier: '👑 Уровень 7',

    topic: 'Модуль 04 · ⚡ Алгоритмы Boss',

    title: 'Планировщик DAG-пайплайна: топологическая сортировка Кана и критический путь',

    desc: `<p>Реализуй функцию <code>schedule_pipeline(durations: dict, deps: list) -> tuple</code>:</p>

<ul>

  <li><code>durations</code> — словарь <code>{task_name: duration_sec}</code>;</li>

  <li><code>deps</code> — список пар <code>(prerequisite, dependent)</code>, означающих, что <code>dependent</code> может стартовать только после завершения <code>prerequisite</code>;</li>

  <li>Если в графе есть цикл, выброси <code>ValueError("cycle")</code>;</li>

  <li>Верни кортеж <code>(topo_order, total_critical_time)</code>, где <code>topo_order</code> — лексикографически минимальный топологический порядок (используй очередь с приоритетом <code>heapq</code> для вершин с <code>in_degree == 0</code>), а <code>total_critical_time</code> — минимальное время выполнения всего пайплайна при параллельном запуске независимых задач (длина критического пути).</li>

</ul>`,

    hint: 'Используй алгоритм Кана с кучей heapq для лексикографического порядка и массив динамического программирования earliest_finish[v] = max(earliest_finish[u]) + duration[v].',

    socraticSteps: [
      'Проверьте граф с циклом (должен выбрасывать `ValueError("cycle")`), граф из независимых задач без рёбер `deps` (порядок строго лексикографический) и пустой словарь `durations`.',
      'Чтобы топологическая сортировка всегда была лексикографически минимальной, вместо обычной очереди в алгоритме Кана используйте min-heap (`heapq`) для вершин с нулевой входящей степенью.',
      '1) Постройте список смежности, словарь входящих степеней `indegree` и начальные времена `earliest_finish[v] = durations[v]`; 2) Поместите все узлы с `indegree == 0` в кучу `heapq`; 3) Извлекайте узел, обновляйте `earliest_finish[nxt] = max(earliest_finish[nxt], earliest_finish[cur] + durations[nxt])` и уменьшайте `indegree`; 4) Если обошли меньше `len(durations)` узлов – цикл.',
      '`schedule_pipeline(durations, deps) -> tuple` возвращает кортеж `(topo_order, total_critical_time)`, где `total_critical_time` – максимум по `earliest_finish` (или `0` для пустого графа).'
    ],

    initialCode: `import heapq

def schedule_pipeline(durations: dict, deps: list) -> tuple:

    # Верни (topo_order, critical_path_time) или выброси ValueError("cycle")

    pass

`,

    tests: `

dur = {"lint": 2, "test": 5, "build": 4, "deploy": 3}

edges = [("lint", "build"), ("test", "build"), ("build", "deploy")]

res_sched = schedule_pipeline(dur, edges)

assert isinstance(res_sched, tuple) and len(res_sched) == 2, f"Функция должна возвращать кортеж (topo_order, total_critical_time), получено: {res_sched}"

order, total = res_sched

assert order == ["lint", "test", "build", "deploy"], f"Неверный топологический порядок: {order}"

assert total == 12, f"Ожидалась длина критического пути 12, получено: {total}"

try:

    schedule_pipeline({"a": 1, "b": 1}, [("a", "b"), ("b", "a")])

    assert False, "При наличии цикла должно выбрасываться ValueError('cycle')"

except ValueError:

    pass

`

  },

  databases: {

    id: 'boss-databases',

    trackKey: 'databases',

    tier: '👑 Уровень 7',

    topic: 'Модуль 05 · 🗄️ Базы данных Boss',

    title: 'Аналитика платежей на SQLite: CTE, оконный ранг DENSE_RANK и атомарный перевод',

    desc: `<p>Используя встроенный модуль <code>sqlite3</code>, реализуй функцию <code>run_billing_analytics(movements: list) -> list</code>:</p>

<ul>

  <li>Создай в памяти (<code>:memory:</code>) таблицу <code>payments(user_name TEXT, region TEXT, amount INTEGER)</code> и вставь туда кортежи из <code>movements</code> параметризованным запросом <code>executemany</code>;</li>

  <li>Напиши SQL-запрос с <code>WITH totals AS (...)</code> и оконной функцией <code>DENSE_RANK() OVER (PARTITION BY region ORDER BY total_amount DESC)</code>, который считает суммарный платёж каждого пользователя в регионе;</li>

  <li>Верни список кортежей <code>(region, user_name, total_amount, rnk)</code> только для лидеров с рангом <code>rnk == 1</code>, отсортированный по <code>region ASC, user_name ASC</code>.</li>

</ul>`,

    hint: 'Сначала агрегируй SUM(amount) GROUP BY region, user_name в CTE, а во внешнем запросе примени DENSE_RANK() OVER (PARTITION BY region ORDER BY total_amount DESC).',

    socraticSteps: [
      'Проверьте случай ничьей (два пользователя в одном регионе с одинаковой суммой должны оба получить ранг `1` через `DENSE_RANK`) и пустой входной список `movements`.',
      'Обычный `GROUP BY` не позволяет одновременно агрегировать платежи и отбирать топ-1 по региону с учётом ничьих. Разделите задачу на два этапа через CTE `WITH totals AS (...)` и оконную функцию `DENSE_RANK()`.',
      '1) Создайте таблицу `payments` в `sqlite3.connect(":memory:")` и вставьте `movements` через `executemany`; 2) В CTE `totals` посчитайте `SUM(amount) AS total_amount` по `(region, user_name)`; 3) Во внешнем запросе вычислите `DENSE_RANK() OVER (PARTITION BY region ORDER BY total_amount DESC)` и отфильтруйте `rnk = 1`.',
      '`run_billing_analytics(movements) -> list` возвращает отсортированный по `(region, user_name)` список кортежей `(region, user_name, total_amount, rnk)`.'
    ],

    initialCode: `import sqlite3

def run_billing_analytics(movements: list) -> list:

    # Создай таблицу в :memory:, выполни CTE + DENSE_RANK и верни лидеров по регионам

    pass

`,

    tests: `

data = [

    ("Alice", "EU", 100), ("Alice", "EU", 50),

    ("Bob", "EU", 120),

    ("Cara", "US", 200), ("Dan", "US", 200), ("Eve", "US", 90)

]

res = run_billing_analytics(data)

assert res == [("EU", "Alice", 150, 1), ("US", "Cara", 200, 1), ("US", "Dan", 200, 1)], f"Неверный результат лидеров по регионам: {res}"

`

  },

  architecture: {

    id: 'boss-architecture',

    trackKey: 'architecture',

    tier: '👑 Уровень 7',

    topic: 'Модуль 06 · 🏛️ Архитектура Boss',

    title: 'Отказоустойчивый шлюз: Circuit Breaker (CLOSED / OPEN / HALF_OPEN)',

    desc: `<p>Реализуй класс <code>CircuitBreakerGateway</code> из Модуля 06:</p>

<ul>

  <li><code>__init__(self, failure_threshold: int = 2, recovery_timeout: float = 10.0)</code> — начальное состояние <code>self.state = "CLOSED"</code>, счётчик подряд идущих сбоев <code>self.failures = 0</code>, время последнего сбоя <code>self.opened_at = 0.0</code>;</li>

  <li><code>call(self, func, now_ts: float)</code>:

    <ul>

      <li>Если <code>self.state == "OPEN"</code>: когда <code>now_ts - self.opened_at &gt;= self.recovery_timeout</code>, переводит состояние в <code>"HALF_OPEN"</code>; иначе немедленно выбрасывает <code>RuntimeError("circuit open")</code> без вызова <code>func</code>;</li>

      <li>Вызывает <code>func()</code>: при успехе сбрасывает <code>self.failures = 0</code>, ставит <code>self.state = "CLOSED"</code> и возвращает результат;</li>

      <li>Если <code>func()</code> выбросила исключение: увеличивает <code>self.failures += 1</code>; если состояние было <code>"HALF_OPEN"</code> или <code>self.failures &gt;= self.failure_threshold</code>, переводит в <code>"OPEN"</code> и записывает <code>self.opened_at = now_ts</code>; пробрасывает исходное исключение дальше.</li>

    </ul>

  </li>

</ul>`,

    hint: 'Перед вызовом функции проверь переход из OPEN в HALF_OPEN по таймеру, а в блоке except обновляй счётчик сбоев и метку времени opened_at.',

    socraticSteps: [
      'Проверьте три критических перехода: вызов в `OPEN` до истечения `recovery_timeout` (должен сразу бросать `RuntimeError("circuit open")`, не вызывая `func`), сбой в `HALF_OPEN` (мгновенно возвращает в `OPEN`) и успех в `HALF_OPEN` (возвращает в `CLOSED` и обнуляет `failures`).',
      'Circuit Breaker защищает систему от каскадного отказа: конечный автомат из состояний `CLOSED`, `OPEN` и `HALF_OPEN` отсекает запросы к деградирующему внешнему сервису и даёт пробный шанс после таймаута.',
      '1) При `self.state == "OPEN"` сравните `now_ts - self.opened_at >= self.recovery_timeout` (переведите в `"HALF_OPEN"` или поднимите `RuntimeError`); 2) В `try` вызовите `func()` и сбросьте `state = "CLOSED"`, `failures = 0`; 3) В `except` увеличьте `failures`, а при `state == "HALF_OPEN"` или `failures >= failure_threshold` перейдите в `"OPEN"` с `opened_at = now_ts` и пробросьте исходное исключение.',
      'Класс `CircuitBreakerGateway` должен поддерживать атрибуты `state`, `failures`, `opened_at`, а метод `call(func, now_ts)` возвращает результат `func()` или пробрасывает её исключение.'
    ],

    initialCode: `class CircuitBreakerGateway:

    def __init__(self, failure_threshold: int = 2, recovery_timeout: float = 10.0):

        self.failure_threshold = failure_threshold

        self.recovery_timeout = recovery_timeout

        self.state = "CLOSED"

        self.failures = 0

        self.opened_at = 0.0

    def call(self, func, now_ts: float):

        # Реализуй автомат состояний CLOSED -> OPEN -> HALF_OPEN -> CLOSED

        pass

`,

    tests: `

cb = CircuitBreakerGateway(failure_threshold=2, recovery_timeout=5.0)

assert cb.call(lambda: "ok", 1.0) == "ok", "В состоянии CLOSED успешный вызов должен возвращать результат"

for ts in (2.0, 3.0):

    try:

        cb.call(lambda: (_ for _ in ()).throw(ValueError("boom")), ts)

    except ValueError:

        pass

assert cb.state == "OPEN", f"После достижения порога ошибок состояние должно стать OPEN, получено: {cb.state}"

try:

    cb.call(lambda: "ok", 4.0)

    assert False, "В состоянии OPEN до истечения recovery_timeout должен выбрасываться RuntimeError"

except RuntimeError:

    pass

assert cb.call(lambda: "recovered", 9.0) == "recovered", "После истечения recovery_timeout пробный вызов должен пройти через HALF_OPEN"

assert cb.state == "CLOSED" and cb.failures == 0, "После успешного вызова в HALF_OPEN состояние должно вернуться в CLOSED со сбросом failures"

`

  },

  infra: {

    id: 'boss-infra',

    trackKey: 'infra',

    tier: '👑 Уровень 7',

    topic: 'Модуль 07 · 🚀 Инфраструктура Boss',

    title: 'Аудитор продакшен-инфраструктуры: Dockerfile + Healthcheck Readiness Gate',

    desc: `<p>Реализуй функцию <code>audit_release_gate(dockerfile_text: str, probes: dict) -> dict</code>, объединяющую практики Docker, CI/CD и мониторинга из Модуля 07:</p>

<ul>

  <li>Проверяет строки <code>dockerfile_text</code> (игнорируя пустые строки и комментарии <code>#</code>):

    <ul>

      <li><code>"unpinned_base"</code> — если первая инструкция <code>FROM</code> использует тег <code>:latest</code> или вообще не содержит двоеточия <code>:</code> в имени образа;</li>

      <li><code>"missing_user"</code> — если в Dockerfile нет ни одной инструкции <code>USER</code> с пользователем, отличным от <code>root</code>;</li>

      <li><code>"secret_in_env"</code> — если в инструкции <code>ENV</code> встречается подстрока <code>SECRET</code> или <code>PASSWORD</code> (без учёта регистра);</li>

    </ul>

  </li>

  <li>Проверяет словарь проб <code>probes</code> вида <code>{"db": {"ok": True, "latency_ms": 12}, ...}</code>: сервис считается здоровым (<code>probes_healthy = True</code>), только если словарь не пуст и у каждой пробы <code>ok == True</code> и <code>latency_ms &lt;= 500</code>;</li>

  <li>Возвращает словарь <code>{"issues": issues_list, "probes_healthy": bool, "ready": len(issues_list) == 0 and probes_healthy}</code> (список <code>issues</code> в порядке проверок выше).</li>

</ul>`,

    hint: 'Разбей dockerfile_text по строкам, отфильтруй комментарии с #, проверь FROM/USER/ENV и отдельно проверь все элементы словаря probes.values().',

    socraticSteps: [
      'Проверьте пустые строки и комментарии `#` в `dockerfile_text` (не должны влиять на разбор `FROM`), тег `:latest` или отсутствие двоеточия в `FROM`, а также наличие подстрок `PASSWORD`, `SECRET`, `TOKEN`, `KEY` в `ENV` и пробы с `ok == False` или `latency_ms > 500`.',
      'Quality Gate релиза проверяет два контура одновременно: статическую безопасность контейнера (фиксированный базовый образ, non-root `USER`, отсутствие секретов в `ENV`) и готовность зависимостей (`probes`).',
      '1) Отфильтруйте непустые строки Dockerfile без `#`; 2) Проверьте первую `FROM`, наличие `USER` (не `root`) и секретные ключи в `ENV`, собирая коды проблем в `issues`; 3) Проверьте `all(p.get("ok") and p.get("latency_ms", 0) <= 500 for p in probes.values())`.',
      '`audit_release_gate(dockerfile_text, probes) -> dict` возвращает словарь `{"issues": [...], "probes_healthy": bool, "ready": bool}`, где `ready` истинно только при пустом `issues` и `probes_healthy == True`.'
    ],

    initialCode: `def audit_release_gate(dockerfile_text: str, probes: dict) -> dict:

    # Проведи аудит Dockerfile и проб здоровья для продакшен-релиза

    pass

`,

    tests: `

bad_df = "\\n".join(["# comment", "FROM python:latest", "ENV DB_PASSWORD=123", "COPY . /app"])

r1 = audit_release_gate(bad_df, {"db": {"ok": True, "latency_ms": 20}, "redis": {"ok": True, "latency_ms": 800}})

assert r1 == {"issues": ["unpinned_base", "missing_user", "secret_in_env"], "probes_healthy": False, "ready": False}, f"Неверный результат аудита проблемного Dockerfile: {r1}"

good_df = "\\n".join(["FROM python:3.12-slim", "WORKDIR /app", "USER appuser", "CMD ['uvicorn', 'app:app']"])

r2 = audit_release_gate(good_df, {"db": {"ok": True, "latency_ms": 15}, "redis": {"ok": True, "latency_ms": 8}})

assert r2 == {"issues": [], "probes_healthy": True, "ready": True}, f"Неверный результат аудита эталонного Dockerfile: {r2}"

`

  }

};

export const STAR_SCENARIOS = [

  {

    id: 'star-incident',

    title: '🔥 Инцидент в продакшене: деградация БД и таймауты API',

    prompt: 'Расскажи о случае, когда сервис в продакшене начал отвечать медленно или падать с 502/504. Как ты локализовал узкое место и какие инженерные меры внедрил?',

    demo: {

      s: 'В продакшен-сервисе оформления заказов на FastAPI + PostgreSQL при росте трафика до 350 RPS время ответа эндпоинта /orders выросло до 3800 мс и появились ошибки 504.',

      t: 'Необходимо было оперативно локализовать узкое место, снизить p95 латентность ниже 120 мс и устранить таймауты без простоя сервиса.',

      a: 'Я проанализировал медленные запросы через pg_stat_statements и EXPLAIN ANALYZE, обнаружил Seq Scan по таблице заказов и исчерпание пула соединений, после чего создал индекс CONCURRENTLY и настроил таймауты пула.',

      r: 'Латентность p95 снизилась с 3800 мс до 42 мс (ускорение в 90 раз), загрузка CPU базы упала на 65%, а ошибки 504 сократились до 0%.'

    }

  },

  {

    id: 'star-nplus1',

    title: '🗄️ Оптимизация N+1 запросов и ускорение эндпоинта в 10 раз',

    prompt: 'Опиши ситуацию, когда эндпоинт ORM (Django/SQLAlchemy) генерировал сотни SQL-запросов. Как ты обнаружил проблему и как доказал эффект оптимизации?',

    demo: {

      s: 'В каталоге товаров на SQLAlchemy 2.0 эндпоинт выдачи списка из 100 карточек с категориями и остатками выполнялся 1400 мс при каждом открытии витрины.',

      t: 'Требовалось сократить число SQL-запросов к БД до константного значения O(1) и уложить время ответа эндпоинта в SLA 100 мс.',

      a: 'Я включил логирование SQL-запросов в тестах, выявил классическую проблему N+1 (201 запрос на страницу), заменил ленивую подгрузку связей на joinedload и selectinload и зафиксировал лимит запросов автотестом.',

      r: 'Количество SQL-запросов на один HTTP-вызов сократилось с 201 до 2, а среднее время ответа эндпоинта уменьшилось с 1400 мс до 55 мс (в 25 раз).'

    }

  },

  {

    id: 'star-review',

    title: '🤝 Архитектурный спор на Code Review (монолит, DI, тестируемость)',

    prompt: 'Расскажи о техническом разногласии с коллегой или ревьюером по поводу архитектуры кода. Как вы пришли к решению на основе инженерных аргументов?',

    demo: {

      s: 'При разработке модуля оплаты в FastAPI бизнес-логика расчёта скидок и прямые HTTP-вызовы внешнего платёжного шлюза оказались жёстко зашиты внутри роутера.',

      t: 'Нужно было убедить команду разделить слои и внедрить инверсию зависимостей (DI), чтобы модуль можно было тестировать без реальных сетевых вызовов.',

      a: 'Я подготовил наглядный прототип с выделением сервисного слоя и абстрактного протокола PaymentGateway, показал на Code Review, как легко подменять шлюз фейком в unit-тестах, и замерил скорость прогона.',

      r: 'Команда приняла паттерн сервисного слоя и DI: время прогона тестов модуля сократилось с 18 сек до 0.4 сек, а покрытие сложной логики скидок выросло с 35% до 94%.'

    }

  },

  {

    id: 'star-ci',

    title: '🚀 Автоматизация CI/CD и спасение релиза от регрессии',

    prompt: 'Вспомни случай, когда баг просочился (или чуть не просочился) в релиз из-за ручной проверки. Как ты настроил пайплайн линтеров, pytest и миграций?',

    demo: {

      s: 'В командном проекте деплой выполнялся вручную по SSH, из-за чего в стейджинг дважды попадали конфликтующие миграции Alembic и неформатированный код с багами типизации.',

      t: 'Необходимо было построить автоматический CI-пайплайн в GitHub Actions, блокирующий слияние PR при любой ошибке линтера, типизации, миграций или тестов.',

      a: 'Я настроил workflow с кэшированием зависимостей, проверками ruff и mypy, поднятием тестового контейнера PostgreSQL через services, прогоном alembic upgrade head и запуском pytest с порогом покрытия.',

      r: 'Число регрессий после релиза упало до 0 за следующие 3 месяца, время ревью сократилось на 40%, а сборка пайплайна занимает всего 95 секунд благодаря кэшированию.'

    }

  }

];


export const MOCK_CURATED_TASK_IDS = [240, 260, 295, 330, 355, 85, 165, 215, 390];
