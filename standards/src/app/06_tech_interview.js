/* ================= TECH INTERVIEW MODE (6 STAGES & BLITZ CARDS) ================= */

const TECH_INTERVIEW_STORE_KEY = 'academy_tech_interview_v1';

const TECH_INTERVIEW_STAGES = [
  {
    "id": "project_defense",
    "stepNum": 1,
    "title": "Защита проектов и кода",
    "subtitle": "Архитектура пет-проектов · честные замеры · безопасность репозитория",
    "shortTitle": "1. Защита проектов",
    "icon": "🛡️",
    "duration": "45 мин",
    "goal": "Уверенно рассказать архитектуру своих пет-проектов, обосновать замеры производительности, безопасность репозитория и компромиссы стека.",
    "cheatsheet": [
      {
        "title": "Архитектура слоёв и путь HTTP-запроса",
        "detail": "Описывайте бэкенд-проект сверху вниз по пути запроса: HTTP-слой (роутеры/вьюхи и схемы валидации), сервисный слой с бизнес-правилами, слой доступа к реляционной БД и кэшу, а также фоновые воркеры для тяжёлых задач.\n\nЧёткое разделение слоёв позволяет тестировать бизнес-логику отдельно от HTTP и переиспользовать её из очередей или CLI-команд.\n\n❌ Подход Junior: перечисляет названия библиотек из резюме без понимания потока данных между контейнерами.\n✅ Подход Senior: ведёт собеседника по пути запроса от HTTP до БД/кэша и называет зону ответственности каждого слоя.",
        "syncNoteIds": [
          "К-242",
          "К-158"
        ],
        "steps": [
          {
            "ref": "К-242",
            "steps": [
              0,
              1
            ],
            "stripJvs": true
          },
          {
            "ref": "К-158",
            "steps": [
              0,
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "title": "Рассказ о пет-проекте за 60 секунд по пути запроса",
            "html": "<h4>Рассказ о пет-проекте за 60 секунд по пути запроса</h4>\n<p>На техническом собеседовании архитектуру сервиса описывают сверху вниз — по маршруту одного HTTP-запроса от клиента до базы и фоновой очереди:</p><ul><li><strong>Клиент и HTTP-слой:</strong> роутеры или ViewSet, валидация входа через схемы, коды ответов (<code>201</code>, <code>409</code>, <code>422</code>) и проверка JWT.</li><li><strong>Сервисный слой:</strong> бизнес-правила, границы транзакций и проверка прав владельца, без жёсткой привязки к HTTP.</li><li><strong>Хранилище и инфраструктура:</strong> PostgreSQL с индексами, Redis для горячих чтений, фоновые воркеры и упаковка в Docker Compose с тестами.</li></ul><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code># Тонкий роутер передаёт работу сервису\n@router.post('/orders', status_code=201)\nasync def create_order(\n    payload: OrderCreate,\n    svc: OrderService = Depends(),\n):\n    return await svc.create(payload)</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Названия библиотек просто перечисляются из резюме — непонятно, как данные проходят между слоями и контейнерами.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Рассказ идёт сверху вниз по пути запроса: от HTTP-границы до БД, кэша и очереди.</li><li>У каждого слоя и контейнера чётко названа своя зона ответственности.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Честные замеры производительности и оптимизация N+1",
        "detail": "Когда вы называете ускорение (число SQL-запросов, миллисекунды, p95), всегда фиксируйте условия эксперимента: объём данных, инструмент замера, сравнение cold и warm cache и то, что именно изменилось в SQL.\n\n```python\n# Устранение N+1 в ORM (жадная загрузка)\nitems = Item.objects.select_related(\n    'category',\n    'author',\n)\n```\n\nКомпромисс кэширования — устаревшие данные после записи: сочетайте `TTL` со сбросом ключа или версионированием префикса при обновлении.\n\n❌ Подход Junior: говорит «ускорил в 10 раз» без объёма данных, перцентилей и понимания инвалидации кэша.\n✅ Подход Senior: называет p50/p95, число запросов до/после, границы локального бенчмарка и схему сброса кэша.",
        "syncNoteIds": [
          "К-088",
          "К-230",
          "К-213"
        ],
        "steps": [
          {
            "ref": "К-242",
            "steps": [
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-088",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-230",
            "steps": [
              1,
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "ref": "К-213",
            "steps": [
              2
            ],
            "stripJvs": true,
            "beadGroup": "Перцентили p95, методика замеров и компромиссы кэширования"
          },
          {
            "title": "Методика замеров и компромиссы кэширования на собеседовании",
            "html": "<h4>Методика замеров и компромиссы кэширования на собеседовании</h4>\n<p>Любая цифра ускорения на интервью имеет вес только вместе с условиями эксперимента: объём строк в таблицах, инструмент профилирования (SQL-лог, middleware, <code>EXPLAIN ANALYZE</code>) и сравнение медианы (<code>p50</code>) с <code>p95</code> на холодном и прогретом кэше.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code># Устранение N+1 через жадную загрузку\nitems = Item.objects.select_related(\n    'category',\n    'author',\n)\n\n# Инвалидация при записи: TTL + сброс\ncache.delete(f'item:{item.id}')</code></pre></div><p>При внедрении Redis всегда проговаривайте два компромисса: <strong>устаревшие данные</strong> после <code>UPDATE/DELETE</code> (лечится связкой <code>TTL</code> + явный сброс ключа или версионирование префикса) и <strong>Cache Stampede</strong> при одновременном промахе горячего ключа.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Звучит общее «ускорил в 10 раз» без объёма выборки, разницы cold/warm cache и плана сброса кэша.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Названы объём данных, число SQL до и после, <code>p50</code> / <code>p95</code> на холодном и прогретом кэше.</li><li>Сразу оговорены границы локального стенда и защита от устаревшего кэша и stampede.</li></ul></div></div>",
            "beadGroup": "Перцентили p95, методика замеров и компромиссы кэширования"
          }
        ]
      },
      {
        "title": "Безопасность репозитория и Docker-конфигурации",
        "detail": "Перед показом репозитория проверяйте базовую гигиену: никаких секретов и `.env` в истории Git, `DEBUG = False` в прод-конфиге, отсутствие `print()` и логов с паролями или токенами, а также привязка портов БД и Redis в Docker Compose к `127.0.0.1` вместо `0.0.0.0`.\n\n❌ Подход Junior: коммитит `SECRET_KEY` в репозиторий и открывает порт `5432:5432` наружу.\n✅ Подход Senior: хранит секреты в переменных окружения и изолирует порты БД и кэша на `127.0.0.1`.",
        "syncNoteIds": [
          "К-240",
          "К-180",
          "К-197"
        ],
        "steps": [
          {
            "ref": "К-240",
            "steps": [
              0,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "ref": "К-180",
            "steps": [
              0,
              1
            ],
            "stripJvs": true,
            "beadGroup": "Защита секретов: .gitignore и 12-Factor"
          },
          {
            "ref": "К-197",
            "steps": [
              1,
              2
            ],
            "stripJvs": true,
            "beadGroup": "Защита секретов: .gitignore и 12-Factor"
          },
          {
            "title": "Чек-лист безопасности кода и Docker Compose перед показом",
            "html": "<h4>Чек-лист безопасности кода и Docker Compose перед показом</h4>\n<p>Перед тем как давать ссылку на GitHub, пройдите обязательный аудит репозитория и конфигурации контейнеров:</p><ul><li><strong>Секреты вне Git:</strong> нет <code>.env</code> и ключей в истории коммитов; в коде нет отладочных <code>print()</code> с паролями и токенами.</li><li><strong>Боевой режим:</strong> <code>DEBUG = False</code> в прод-настройках; пароли хранятся только через <code>bcrypt</code> / <code>Argon2id</code>; проверяются права владельца ресурса (защита от IDOR/BOLA).</li><li><strong>Изоляция портов БД и кэша:</strong> проброс только на локальный интерфейс <code>127.0.0.1</code>, чтобы не выставлять PostgreSQL и Redis в публичную сеть.</li></ul><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">yaml</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>services:\n  db:\n    image: postgres:16-alpine\n    ports:\n      - '127.0.0.1:5432:5432'\n  redis:\n    image: redis:7-alpine\n    ports:\n      - '127.0.0.1:6379:6379'</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li><code>SECRET_KEY</code> попадает в репозиторий, в проде остаётся <code>DEBUG=True</code>, а порты <code>5432:5432</code> и <code>6379:6379</code> открыты наружу.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Секреты вынесены в переменные окружения, а порты БД и Redis привязаны к <code>127.0.0.1</code>.</li><li>Пароли хешируются, а права владельца проверяются прямо на уровне запроса.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Выбор стека, воспроизводимость тестов и чистое окружение",
        "detail": "Автотесты обязаны проходить в чистом окружении без ручного копирования локального `.env` и без зависимости от внешних платных сервисов: кэш и очереди переключают на локальный/eager-режим или моки.\n\n❌ Подход Junior: держит тесты завязанными на локальный `.env` и живую прод-БД.\n✅ Подход Senior: задаёт безопасные тестовые настройки по умолчанию и запускает тесты воспроизводимо в чистом CI.",
        "syncNoteIds": [
          "К-236",
          "К-234"
        ],
        "steps": [
          {
            "ref": "К-236",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-234",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "title": "Аргументация выбора стека и узкие места при росте нагрузки",
            "html": "<h4>Аргументация выбора стека и узкие места при росте нагрузки</h4>\n<p>Выбор фреймворка защищают через требования задачи, а не через популярность: <strong>Django + DRF</strong> ускоряет CRUD, админку и работу с контентом за счёт встроенных инструментов, а <strong>FastAPI + Pydantic v2</strong> даёт строгие контракты, авто-OpenAPI и высокую конкурентность на асинхронном I/O.</p><p>Честно называйте текущие ограничения сервиса и план роста: синхронный воркер, один инстанс PostgreSQL, отсутствие шардирования. Конкретный путь снятия узких мест — индексы, кэш Redis, фоновые очереди и read-реплики.</p>"
          },
          {
            "title": "Воспроизводимость автотестов в чистом CI без локального .env",
            "html": "<h4>Воспроизводимость автотестов в чистом CI без локального .env</h4>\n<p>Автотесты обязаны запускаться на чистой машине без ручного копирования локального <code>.env</code> и без живых платных API:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code># Безопасные дефолты в conftest.py\nimport os\n\nos.environ.setdefault('DEBUG', 'false')\nos.environ.setdefault(\n    'CACHE_BACKEND', 'memory',\n)\nos.environ.setdefault(\n    'CELERY_TASK_ALWAYS_EAGER', 'true',\n)</code></pre></div><p>Кэш и очереди переводят в in-memory / eager-режим, а внешние HTTP-шлюзы изолируют моками (<code>respx</code>, <code>AsyncMock</code>, <code>monkeypatch</code>).</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Выбор стека объясняется фразой «фреймворк модный», а тесты падают в CI без локального <code>.env</code> и живого Redis.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Стек обоснован требованиями задачи с честным разбором его ограничений.</li><li>Тесты воспроизводимо проходят в чистом окружении за счёт дефолтов и моков.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Честная защита компромиссов и AI-assisted проектов",
        "detail": "Чётко отделяйте код, написанный вручную по документации, от инструментов и шаблонов, ускоренных ИИ-ассистентом. По любой строке своего резюме будьте готовы за 10 секунд назвать проверяемый факт без преувеличений.\n\nУмение спокойно назвать ограничения своего пет-проекта (монолит, локальный деплой, один инстанс БД) и план роста ценится выше, чем попытка выкрутиться под давлением.\n\n❌ Подход Junior: уходит в глухую оборону на уточняющем вопросе или выдаёт чужой/сгенерированный код за ручной.\n✅ Подход Senior: честно фиксирует границы опыта, объясняет принятые упрощения и переводит диалог на инженерные задачи.",
        "syncNoteIds": [
          "К-241",
          "К-244"
        ],
        "steps": [
          {
            "ref": "К-241",
            "steps": [
              0,
              1,
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "ref": "К-242",
            "steps": [
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "ref": "К-244",
            "steps": [
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "title": "Разделение ручного и AI-assisted кода и работа со спорными строками резюме",
            "html": "<h4>Разделение ручного и AI-assisted кода и работа со спорными строками резюме</h4>\n<p>При защите портфолио чётко разграничивайте код, написанный вручную по документации, и инструменты, ускоренные с помощью ИИ-ассистента (шаблоны, UI, рутинные заготовки). Решающий критерий на техсобесе — вы сами проектировали архитектуру, проверяли код, запускали тесты и способны объяснить ключевые модули.</p><table><tr><th>Ситуация на интервью</th><th>Слабая реакция</th><th>Сильная инженерная позиция</th></tr><tr><td>Уточнение по метрике в резюме</td><td>Придумывать детали на ходу</td><td>За 10 сек дать проверяемый факт и масштаб стенда</td></tr><tr><td>Вопрос про AI-assisted проект</td><td>Выдавать весь код за ручной</td><td>Прямо назвать ручную часть, роль ИИ и принятые упрощения</td></tr><tr><td>Упрощения пет-проекта</td><td>Уходить в глухую оборону</td><td>Назвать компромисс и план перевода на прод-архитектуру</td></tr></table><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Уточняющий вопрос по резюме переводит разговор в оборону или попытку выдать сгенерированный шаблон за продакшен-код.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Границы реального опыта обозначены спокойно и честно, вместе с компромиссами решений.</li><li>Диалог уверенно переходит к инженерным задачам и код-ревью.</li></ul></div></div>"
          }
        ]
      }
    ],
    "checklist": [
      "Готова схема потоков данных и сервисов основного пет-проекта",
      "Понятно, как измерялось ускорение запросов и кэширования (p50/p95, число SQL)",
      "Сформулированы честные и спокойные ответы по границам опыта и безопасности"
    ]
  },
  {
    "id": "python_core",
    "stepNum": 2,
    "title": "Python Core и структуры данных",
    "subtitle": "Мутабельность и память CPython · dict/set · декораторы · генераторы · ООП",
    "shortTitle": "2. Python Core",
    "icon": "🐍",
    "duration": "55 мин",
    "goal": "Уверенно закрывать базовую секцию техсобеса по Python: типы и память CPython, хеш-таблицы, декораторы и генераторы, контекстные менеджеры, ООП и лайвкодинг за O(N).",
    "cheatsheet": [
      {
        "title": "Типы, мутабельность, копирование и память CPython",
        "detail": "Неизменяемые типы (`int`, `str`, `tuple`, `frozenset`) при изменении создают новый объект, а изменяемые (`list`, `dict`, `set`) меняются на месте. `==` сравнивает значения, а `is` — идентичность в памяти (используйте `is` только для `None`). Значение по умолчанию в `def f(items=[]):` создаётся один раз — всегда ставьте `None`.\n\n```python\ndef add_item(\n    item: str,\n    bucket: list[str] | None = None,\n) -> list[str]:\n    if bucket is None:\n        bucket = []\n    bucket.append(item)\n    return bucket\n```\n\nДля независимой копии вложенных структур нужен `copy.deepcopy`. Память в CPython освобождается подсчётом ссылок (`refcount`), а циклические ссылки разрывает сборщик мусора `gc`.\n\n❌ Подход Junior: ставит `items=[]` в аргументе по умолчанию и копирует вложенные словари через `.copy()`.\n✅ Подход Senior: использует `None`-сентинел (`is None`), `deepcopy` для вложенных структур и понимает связку `refcount + gc`.",
        "syncNoteIds": [
          "К-002",
          "К-020",
          "К-045",
          "К-046",
          "К-047",
          "К-048"
        ],
        "steps": [
          {
            "ref": "К-002",
            "steps": [
              0,
              1
            ],
            "stripJvs": true,
            "beadGroup": "Мутабельность: list vs tuple и ловушка аргументов"
          },
          {
            "ref": "К-020",
            "steps": [
              0,
              1
            ],
            "stripJvs": true,
            "beadGroup": "Мутабельность: list vs tuple и ловушка аргументов"
          },
          {
            "ref": "К-045",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true,
            "beadGroup": "Сравнение (== vs is) и копирование (copy / deepcopy)"
          },
          {
            "ref": "К-046",
            "steps": [
              1,
              2
            ],
            "stripJvs": true,
            "beadGroup": "Сравнение (== vs is) и копирование (copy / deepcopy)"
          },
          {
            "ref": "К-047",
            "steps": [
              0,
              1,
              3
            ],
            "stripJvs": true
          },
          {
            "title": "Ловушки собеседования: is None vs not bucket и память CPython",
            "html": "<h4>Ловушки собеседования: is None vs not bucket и память CPython</h4>\n<p>Частая ошибка в продакшен-сервисах при защите от изменяемого аргумента по умолчанию — писать <code>if not bucket:</code> вместо <code>if bucket is None:</code>. Если вызывающий передал пустой список <code>[]</code>, чтобы его заполнили на месте, проверка <code>if not bucket:</code> создаст новый список и проигнорирует переданный объект.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>def add_item(\n    item: str,\n    bucket: list[str] | None = None,\n) -&gt; list[str]:\n    if bucket is None:\n        bucket = []\n    bucket.append(item)\n    return bucket\n\nprint(add_item('a'), add_item('b'))\n# &gt;&gt;&gt; ['a'] ['b']</code></pre></div><p>Про память в <code>CPython</code> помните порядок: <strong>подсчёт ссылок (<code>refcount</code>)</strong> — основной и мгновенный механизм (счётчик падает до 0 → объект удаляется сразу), а <strong>поколенческий <code>gc</code></strong> (поколения 0, 1, 2) запускается отдельно именно для разрыва <strong>циклических ссылок</strong>.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Дефолт <code>items=[]</code> делит один список между всеми вызовами функции.</li><li>Проверка <code>if not items:</code> путает пустой список с <code>None</code>, <code>x is 1000</code> ломается вне кэша, а <code>.copy()</code> оставляет общие вложенные объекты.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Для изменяемых аргументов используется <code>None</code>-сентинел и проверка <code>is None</code>.</li><li>Оператор <code>is</code> применяется только для синглтонов, вложенные структуры копируются через <code>deepcopy</code>, а <code>refcount</code> и <code>gc</code> чётко разведены.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Хеш-таблицы dict/set, хешируемость и поиск за O(N)",
        "detail": "`dict` и `set` работают на хеш-таблицах со средним временем поиска `O(1)` против `O(n)` у `list`. Ключ словаря обязан быть хешируемым (`__hash__` + согласованный `__eq__`). Кортеж с изменяемым списком внутри `(1, [2, 3])` нехешируем и вызывает `TypeError`.\n\n```python\ndef two_sum(nums: list[int], target: int):\n    seen: dict[int, int] = {}\n    for idx, num in enumerate(nums):\n        need = target - num\n        if need in seen:\n            return (seen[need], idx)\n        seen[num] = idx\n    return None\n```\n\nДля подсчёта и группировки используйте `collections.Counter` и `collections.defaultdict(list)` (например, группировка анаграмм по каноническому ключу `tuple(sorted(w))` или вектору частот букв за `O(N)`).\n\nПри совпадении индекса бакета (`hash(key) % size`) возникает **коллизия**. В реализации методом цепочек (separate chaining) каждый бакет — отдельный список пар `(key, value)`. Инициализировать бакеты нужно строго через `[[] for _ in range(size)]` (не `[[]] * size`, иначе все слоты разделят один список).\n\n```python\nclass SimpleHashTable:\n    def __init__(self, size: int):\n        self.size = size\n        self.buckets = [[] for _ in range(size)]\n\n    def put(self, key, value):\n        bucket = self.buckets[hash(key) % self.size]\n        for i, (k, _) in enumerate(bucket):\n            if k == key:\n                bucket[i] = (key, value)\n                return\n        bucket.append((key, value))\n\n    def get(self, key):\n        for k, v in self.buckets[hash(key) % self.size]:\n            if k == key:\n                return v\n        raise KeyError(key)\n```\n\nВ `put(key, value)` сначала проверяют, нет ли уже такого ключа в бакете (чтобы обновить значение без дублей), а в `get(key)` при отсутствии ключа выбрасывают `KeyError(key)`.\n\n❌ Подход Junior: решает поиск пары вложенным циклом `O(n^2)` и считает любой `tuple` хешируемым.\n✅ Подход Senior: сводит поиск к `O(1)` через `dict`/`set` и проверяет глубокую хешируемость ключей.",
        "syncNoteIds": [
          "К-001",
          "К-004",
          "К-006",
          "К-008",
          "К-117"
        ],
        "steps": [
          {
            "ref": "К-001",
            "steps": [
              3,
              4,
              5
            ],
            "stripJvs": true,
            "beadGroup": "Коллекции dict, set, frozenset и хэшируемость"
          },
          {
            "ref": "К-004",
            "steps": [
              1
            ],
            "stripJvs": true,
            "beadGroup": "Коллекции dict, set, frozenset и хэшируемость"
          },
          {
            "ref": "К-008",
            "steps": [
              0,
              1
            ],
            "stripJvs": true
          },
          {
            "ref": "К-117",
            "steps": [
              0,
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "title": "Хеш-таблица методом цепочек и группировка анаграмм за O(N)",
            "html": "<h4>Хеш-таблица методом цепочек и группировка анаграмм за O(N)</h4>\n<p>Ключом <code>dict</code> может быть только глубоко хешируемый объект (например, кортеж <code>(event_id, user_id)</code>): кортеж со списком внутри <code>(1, [2, 3])</code> вызовет <code>TypeError</code>. При реализации собственной хеш-таблицы методом цепочек (separate chaining) бакеты создают строго через <code>[[] for _ in range(size)]</code> — выражение <code>[[]] * size</code> скопирует ссылку на один общий список во все слоты.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>class SimpleHashTable:\n    def __init__(self, size: int = 16):\n        self.size = size\n        self.table = [\n            [] for _ in range(size)\n        ]\n\n    def _hash(self, key) -&gt; int:\n        return hash(key) % self.size\n\n    def put(self, key, value) -&gt; None:\n        b = self.table[self._hash(key)]\n        for i, (k, _) in enumerate(b):\n            if k == key:\n                b[i] = (key, value)\n                return\n        b.append((key, value))\n\n    def get(self, key):\n        b = self.table[self._hash(key)]\n        for k, v in b:\n            if k == key:\n                return v\n        raise KeyError(key)\n\nht = SimpleHashTable(size=4)\nht.put('yoga', 12)\nprint(ht.get('yoga'))\n# &gt;&gt;&gt; 12</code></pre></div><p>Для группировки анаграмм используйте <code>defaultdict(list)</code> с каноническим ключом <code>''.join(sorted(word))</code> (или кортежем частот), а для подсчёта — <code>Counter</code>.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Поиск дублей пар вложенным циклом за <code>O(n²)</code> тормозит уже на тысячах записей.</li><li>Выражение <code>[[]] * size</code> кладёт один список во все бакеты, а повторный <code>put</code> плодит дубли вместо обновления.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Дубли проверяются через <code>dict</code> или <code>set</code> за <code>O(1)</code>, а ключи проверяются на глубокую хешируемость.</li><li>Бакеты создаются через <code>[[] for _ in range(size)]</code>, <code>put</code> обновляет ключ, а <code>get</code> при промахе поднимает <code>KeyError</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Декораторы (@wraps) и замыкания",
        "detail": "Декоратор оборачивает функцию в `wrapper(*args, **kwargs)` и обязан возвращать результат исходной функции (`return`). Без `@functools.wraps(fn)` теряются `__name__` и `__doc__`. В стеке декораторов нижний применяется к функции первым, а верхний — снаружи (`@outer` над `@inner` = `outer(inner(fn))`).\n\n```python\ndef add_prefix(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return '[LOG] ' + fn(*args, **kwargs)\n    return wrapper\n```\n\nОтдельно про замыкания: внутри цикла переменная захватывается по ссылке (`late binding`), а не по значению — чтобы избежать одинаковых результатов в `lambda` или вложенных функциях, фиксируйте значение через аргумент по умолчанию (`lambda x, i=i: ...`).\n\n❌ Подход Junior: забывает `@wraps` и `return` в обёртке декоратора и ловит одинаковые значения в `lambda` внутри цикла.\n✅ Подход Senior: сохраняет метаданные через `@wraps`, помнит порядок стека и фиксирует переменные замыкания.",
        "syncNoteIds": [
          "К-016",
          "К-018",
          "К-019"
        ],
        "steps": [
          {
            "ref": "К-016",
            "steps": [
              0,
              1,
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "ref": "К-018",
            "steps": [
              0,
              1,
              2,
              4
            ],
            "stripJvs": true,
            "beadGroup": "Декораторы и сохранение метаданных (@wraps)"
          },
          {
            "ref": "К-019",
            "steps": [
              2
            ],
            "stripJvs": true,
            "beadGroup": "Декораторы и сохранение метаданных (@wraps)"
          },
          {
            "title": "Стек декораторов и три классических бага на лайвкодинге",
            "html": "<h4>Стек декораторов и три классических бага на лайвкодинге</h4>\n<p>При написании декоратора проверяйте три вещи: <code>@functools.wraps(fn)</code> (сохраняет <code>__name__</code>, <code>__doc__</code> и сигнатуру — критично для FastAPI OpenAPI), обязательный <code>return</code> результата внутри <code>wrapper</code> и порядок стека декораторов.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from functools import wraps\n\ndef add_prefix(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        res = fn(*args, **kwargs)\n        return '[LOG] ' + res\n    return wrapper\n\ndef uppercase(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs).upper()\n    return wrapper\n\n# Снаружи верхний: outer(inner(fn))\n@add_prefix\n@uppercase\ndef greet():\n    return 'hi'\n\nprint(greet(), greet.__name__)\n# &gt;&gt;&gt; [LOG] HI greet</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Без <code>@wraps</code> и <code>return</code> декоратор ломает OpenAPI в FastAPI и возвращает <code>None</code>.</li><li>Лямбда внутри цикла захватывает последнее значение переменной — все функции возвращают одно и то же.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Каждый декоратор сохраняет метаданные через <code>@wraps(fn)</code> и пробрасывает результат наружу.</li><li>Стек декораторов читается снизу вверх, а переменная цикла фиксируется через аргумент по умолчанию.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Генераторы (yield) и потоковая обработка",
        "detail": "Генератор с `yield` приостанавливает выполнение функции и отдаёт элементы лениво по одному, удерживая расход памяти `O(1)` на сколь угодно длинных потоках данных.\n\n```python\ndef only_positive(nums):\n    for n in nums:\n        if n > 0:\n            yield n\n```\n\n❌ Подход Junior: собирает миллион строк из файла или БД в список в RAM перед обработкой.\n✅ Подход Senior: строит потоковый конвейер на генераторах (`yield`) с постоянным расходом памяти.",
        "syncNoteIds": [
          "К-022",
          "К-023"
        ],
        "steps": [
          {
            "ref": "К-022",
            "steps": [
              0,
              1,
              3,
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "ref": "К-023",
            "steps": [
              0,
              1,
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "title": "Конвейер генераторов в бэкенде: O(1) по памяти и одноразовость",
            "html": "<h4>Конвейер генераторов в бэкенде: O(1) по памяти и одноразовость</h4>\n<p>При потоковой обработке логов, CSV и больших выборок связывайте генераторы в конвейер: каждый элемент проходит всю цепочку по одному, удерживая расход RAM на уровне <code>O(1)</code>.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>def numbers(n: int):\n    for i in range(n):\n        yield i\n\ndef double_values(stream):\n    for x in stream:\n        yield x * 2\n\ndef only_positive(stream):\n    for x in stream:\n        if x &gt; 0:\n            yield x\n\npipe = only_positive(\n    double_values(numbers(4))\n)\nprint(list(pipe), list(pipe))\n# &gt;&gt;&gt; [2, 4, 6] []</code></pre></div><p>Обратите внимание на второй вызов <code>list(pipe)</code> — он вернул <code>[]</code>: после исчерпания генератор повторно не перезапускается.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Сотни тысяч пар из БД выгружаются целиком в <code>list</code> в оперативной памяти ещё до фильтрации.</li><li>Повторный проход по исчерпанному генератору молча возвращает пустоту.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Обработка идёт потоковым конвейером на <code>yield</code> с постоянной памятью <code>O(1)</code>.</li><li>Одноразовость генератора учитывается сразу — повторно итерируется только явный буфер.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Контекстные менеджеры (with)",
        "detail": "Контекстный менеджер (`__enter__`/`__exit__` или `@contextmanager` с `try ... finally`) гарантирует закрытие и откат ресурса при любом выходе из блока `with`, включая исключения. Возврат `True` из `__exit__` молча подавляет исключение — по умолчанию возвращайте `False`.\n\nЕсли нужно подавлять только конкретный тип ошибок, проверяйте `exc_type is not None and issubclass(exc_type, ignore_exc)`. Для отката словаря восстанавливайте состояние на месте через `clear()` и `update(snapshot)`, а не переприсваиванием ссылки.\n\n❌ Подход Junior: забывает `finally` в `@contextmanager` или возвращает `True` из `__exit__`, пряча сбои.\n✅ Подход Senior: гарантированно освобождает ресурс и откатывает состояние в `__exit__`, возвращая `False`.",
        "syncNoteIds": [
          "К-024",
          "К-217"
        ],
        "steps": [
          {
            "ref": "К-024",
            "steps": [
              0,
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "ref": "К-217",
            "steps": [
              0,
              1,
              4
            ],
            "stripJvs": true
          },
          {
            "title": "Откат состояния и выборочное подавление исключений в __exit__",
            "html": "<h4>Откат состояния и выборочное подавление исключений в __exit__</h4>\n<p>Если <code>__exit__(self, exc_type, exc_val, exc_tb)</code> возвращает <code>True</code>, Python молча глотает исключение. Безопасное правило: всегда возвращайте <code>False</code>, кроме явно оговорённого типа ошибки <code>ignore_exc</code>.</p><p>При откате переданного словаря восстанавливайте его <strong>на месте</strong> (<code>clear()</code> + <code>update(snapshot)</code>), иначе внешние ссылки останутся смотреть на сломанные данные:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>class SafeTransaction:\n    def __init__(\n        self, store, ignore_exc=None\n    ):\n        self.store = store\n        self.ignore_exc = ignore_exc\n        self._snap = None\n\n    def __enter__(self):\n        self._snap = dict(self.store)\n        return self.store\n\n    def __exit__(self, exc_t, exc_v, tb):\n        if exc_t is not None:\n            self.store.clear()\n            self.store.update(self._snap)\n            if (\n                self.ignore_exc is not None\n                and issubclass(\n                    exc_t, self.ignore_exc\n                )\n            ):\n                return True\n        return False</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Без <code>try/finally</code> вокруг <code>yield</code> в <code>@contextmanager</code> ресурс утекает при первом исключении.</li><li>Возврат <code>True</code> из <code>__exit__</code> молча проглатывает реальные ошибки бронирования.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Ресурс всегда закрывается, а состояние откатывается in-place внутри <code>finally</code> / <code>__exit__</code>.</li><li>Подавляется только конкретный заранее оговорённый тип исключения.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Иерархия исключений в Python",
        "detail": "Свои ошибки приложения наследуют строго от `Exception` (а не от `BaseException`), и никогда не пишут голый `except:`, чтобы случайно не перехватить системные сигналы `KeyboardInterrupt` и `SystemExit`.\n\n```python\nclass DomainError(Exception):\n    pass\n```\n\n❌ Подход Junior: пишет `except: pass` и наследует бизнес-ошибки от `BaseException`.\n✅ Подход Senior: строит доменную иерархию от `Exception` и перехватывает только ожидаемые типы ошибок.",
        "syncNoteIds": [
          "К-044"
        ],
        "steps": [
          {
            "ref": "К-044",
            "steps": [
              0,
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "title": "Доменная иерархия от Exception и безопасность остановки воркера",
            "html": "<h4>Доменная иерархия от Exception и безопасность остановки воркера</h4>\n<p>В продакшен-бэкенде все прикладные ошибки наследуются строго от <code>Exception</code>, а не от <code>BaseException</code>. Голый <code>except:</code> или перехват <code>BaseException</code> захватывают системные сигналы <code>KeyboardInterrupt</code> и <code>SystemExit</code> — из-за этого воркер <code>Uvicorn</code> перестаёт корректно завершаться при остановке контейнера.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>class DomainError(Exception):\n    pass\n\nclass NotFoundError(DomainError):\n    pass\n\ntry:\n    raise NotFoundError('Нет записи')\nexcept DomainError as err:\n    print(type(err).__name__)\n# &gt;&gt;&gt; NotFoundError</code></pre></div><p>Не менее опасен <code>except Exception: pass</code> без логирования — он молча скрывает баги вроде <code>KeyError</code>, <code>AttributeError</code> и сбои сети.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Свои ошибки наследуются от <code>BaseException</code> и перехватывают даже <code>KeyboardInterrupt</code>.</li><li>Голый <code>except:</code> или <code>except Exception: pass</code> скрывают баги в продакшене.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Доменные исключения наследуются строго от <code>Exception</code>.</li><li>Ловятся только конкретные ошибки, они переводятся в <code>404</code> / <code>409</code>, а неожиданные сбои логируются.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "ООП в Python: MRO, super(), методы класса и dataclass",
        "detail": "При множественном наследовании Python выстраивает порядок поиска методов `MRO` (линеаризация `C3`). Кооперативный `super().__init__(**kwargs)` передаёт вызов следующему классу в `MRO` без дублей. `@classmethod` получает `cls` (альтернативные конструкторы), `@staticmethod` — чистая утилита, `@property` — вычисляемое поле.\n\n```python\n@dataclass(frozen=True, slots=True)\nclass Money:\n    amount: int\n    currency: str = 'USD'\n```\n\n`@dataclass(frozen=True, slots=True)` даёт неизменяемые, хешируемые и компактные объекты для внутренних DTO, тогда как на внешней границе API используют `Pydantic BaseModel`.\n\n❌ Подход Junior: вызывает `Base.__init__(self)` вручную в миксинах и путает `@dataclass` с `Pydantic`.\n✅ Подход Senior: использует кооперативный `super()` по `MRO`, `dataclass` для внутренних Value Object и `Pydantic` на границе API.",
        "syncNoteIds": [
          "К-033",
          "К-034",
          "К-036",
          "К-037",
          "К-039",
          "К-042"
        ],
        "steps": [
          {
            "ref": "К-034",
            "steps": [
              0,
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "ref": "К-036",
            "steps": [
              0,
              2,
              3
            ],
            "stripJvs": true,
            "beadGroup": "Наследование: MRO и делегирование super()"
          },
          {
            "ref": "К-037",
            "steps": [
              2,
              5
            ],
            "stripJvs": true,
            "beadGroup": "Наследование: MRO и делегирование super()"
          },
          {
            "ref": "К-039",
            "steps": [
              1
            ],
            "stripJvs": true,
            "beadGroup": "Оптимизация и модели данных: __slots__ и dataclasses"
          },
          {
            "ref": "К-042",
            "steps": [
              1,
              3
            ],
            "stripJvs": true,
            "beadGroup": "Оптимизация и модели данных: __slots__ и dataclasses"
          },
          {
            "title": "Кооперативный super(), @dataclass(frozen=True, slots=True) и Pydantic",
            "html": "<h4>Кооперативный super(), @dataclass(frozen=True, slots=True) и Pydantic</h4>\n<p>В цепочке миксинов каждый <code>__init__</code> принимает <code>**kwargs</code> и передаёт управление дальше через <code>super().__init__(**kwargs)</code> — так <code>Base.__init__</code> вызовется строго один раз по порядку <code>C3 MRO</code>.</p><p>В <code>@dataclass</code> для изменяемых полей обязателен <code>field(default_factory=list)</code> (обычное <code>tags: list = []</code> запрещено). Комбинация <code>frozen=True, slots=True</code> даёт неизменяемый, хешируемый (можно класть в <code>set</code>/<code>dict</code>) и компактный Value Object; попытка изменить поле бросит <code>FrozenInstanceError</code>.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from dataclasses import dataclass, field\n\n@dataclass(frozen=True, slots=True)\nclass Money:\n    amount: int\n    currency: str = 'USD'\n\n@dataclass\nclass Cart:\n    items: list[str] = field(\n        default_factory=list\n    )\n\nprint(len({Money(100), Money(100)}))\n# &gt;&gt;&gt; 1</code></pre></div><p>Граница выбора: <strong><code>@dataclass</code></strong> — для лёгких внутренних DTO и Value Object, <strong><code>Pydantic BaseModel</code></strong> — на внешней границе API для валидации и сериализации JSON.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Прямой вызов <code>Base.__init__(self)</code> ломает цепочку миксинов, а <code>items: list = []</code> в <code>dataclass</code> вызывает ошибку.</li><li><code>dataclass</code> используется там, где нужна валидация внешних данных через <code>Pydantic</code>.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Классы вызывают кооперативный <code>super().__init__(**kwargs)</code> по <code>MRO</code>, а списки задаются через <code>field(default_factory=list)</code>.</li><li>Для внутренних DTO берутся <code>frozen=True, slots=True</code>, а на границе API — схемы <code>Pydantic</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Лайвкодинг: слияние интервалов, сортировка и чистый код",
        "detail": "На лайвкодинге оценивают не только верный ответ, но и ход мысли: сначала уточните краевые случаи (пустой список, один элемент, стыкующиеся границы), проговорите асимптотику, затем пишите чистый код с типами и понятными именами.\n\nДля задач на интервалы и расписание слотов сначала сортируют пары по началу (`O(N log N)`), а затем за один проход объединяют перекрывающиеся отрезки:\n\n```python\ndef merge_intervals(intervals: list[list[int]]) -> list[list[int]]:\n    if not intervals:\n        return []\n    ordered = sorted(intervals, key=lambda x: x[0])\n    merged = [ordered[0][:]]\n    for start, end in ordered[1:]:\n        if start <= merged[-1][1]:\n            merged[-1][1] = max(merged[-1][1], end)\n        else:\n            merged.append([start, end])\n    return merged\n```\n\n❌ Подход Junior: сравнивает интервалы попарно за `O(N^2)`, мутирует входной список и забывает пустой вход.\n✅ Подход Senior: сортирует за `O(N log N)`, сливает за один проход, обрабатывает краевые случаи и объясняет сложность вслух.",
        "syncNoteIds": [
          "К-110",
          "К-121"
        ],
        "steps": [
          {
            "ref": "К-110",
            "steps": [
              0,
              1,
              5
            ],
            "stripJvs": true
          },
          {
            "ref": "К-121",
            "steps": [
              1,
              4
            ],
            "stripJvs": true
          },
          {
            "title": "Протокол лайвкодинга и дедупликация с сохранением порядка за O(N)",
            "html": "<h4>Протокол лайвкодинга и дедупликация с сохранением порядка за O(N)</h4>\n<p>На лайвкодинге сначала уточните краевые случаи (пустой список, 1 элемент, дубликаты, отрицательные числа), вслух проговорите асимптотику по времени и памяти, и только потом пишите код с аннотациями типов.</p><p><strong>Дедупликация с сохранением порядка:</strong> обычный <code>list(set(items))</code> разрушает порядок. Начиная с Python 3.7+ <code>dict</code> гарантирует порядок вставки, поэтому <code>list(dict.fromkeys(items))</code> (или проход с <code>seen = set()</code>) решает задачу за <code>O(N)</code> времени и памяти:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>def dedup_preserve(items: list[int]):\n    return list(dict.fromkeys(items))\n\nprint(dedup_preserve([3, 1, 3, 2, 1]))\n# &gt;&gt;&gt; [3, 1, 2]</code></pre></div>"
          },
          {
            "title": "Устойчивая и многоуровневая разнонаправленная сортировка (Timsort)",
            "html": "<h4>Устойчивая и многоуровневая разнонаправленная сортировка (Timsort)</h4>\n<p>Встроенный алгоритм <code>Timsort</code> в <code>sorted()</code> и <code>list.sort()</code> <strong>устойчив (stable)</strong>: элементы с одинаковым ключом строго сохраняют исходный порядок поступления. Это позволяет сортировать события по приоритету без потери хронологии.</p><p>Для разнонаправленной сортировки (например, по убыванию числового рейтинга и по возрастанию имени) достаточно вернуть кортеж ключей со знаком минус для числа — не нужно делать два прохода с <code>reverse=True</code>:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>users = [\n    {'name': 'Bob', 'rating': 5},\n    {'name': 'Ada', 'rating': 5},\n    {'name': 'Zoe', 'rating': 9},\n]\nres = sorted(\n    users,\n    key=lambda u: (-u['rating'], u['name']),\n)\nprint([u['name'] for u in res])\n# &gt;&gt;&gt; ['Zoe', 'Ada', 'Bob']</code></pre></div>"
          },
          {
            "title": "Слияние интервалов за O(N log N) и ловушка вложенного отрезка",
            "html": "<h4>Слияние интервалов за O(N log N) и ловушка вложенного отрезка</h4>\n<p>Для объединения перекрывающихся занятых слотов расписания сортируйте интервалы по левой границе за <code>O(N log N)</code> и сливайте за один проход <code>O(N)</code>. Краевые случаи: пустой список, 1 интервал, касание границ <code>[1, 3] + [3, 5]</code> и <strong>полностью вложенный отрезок</strong> <code>[1, 10] + [2, 5]</code>.</p><p>Критическая ловушка — написать <code>merged[-1][1] = end</code> без <code>max(...)</code>: тогда отрезок <code>[2, 5]</code> обрежет <code>[1, 10]</code> до <code>[1, 5]</code>.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>def merge_intervals(\n    intervals: list[list[int]],\n) -&gt; list[list[int]]:\n    if not intervals:\n        return []\n    ordered = sorted(\n        intervals, key=lambda x: x[0]\n    )\n    merged = [ordered[0][:]]\n    for start, end in ordered[1:]:\n        last_end = merged[-1][1]\n        if start &lt;= last_end:\n            merged[-1][1] = max(\n                last_end, end\n            )\n        else:\n            merged.append([start, end])\n    return merged\n\nprint(merge_intervals([[1, 10], [2, 5]]))\n# &gt;&gt;&gt; [[1, 10]]</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Попарное сравнение интервалов работает за <code>O(n²)</code>, а дедупликация через <code>set</code> ломает порядок элементов.</li><li>Без <code>max()</code> вложенный отрезок обрезает конец внешнего интервала.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Порядок сохраняется через <code>dict.fromkeys</code> за <code>O(n)</code>, а многокритериальная сортировка опирается на устойчивый Timsort.</li><li>Интервалы сливаются за один проход после сортировки с обновлением границы через <code>max()</code>.</li></ul></div></div>"
          }
        ]
      }
    ],
    "checklist": [
      "Понимаете mutable default, is vs ==, copy vs deepcopy и refcount + gc",
      "Знаете устройство dict/set (O(1), __hash__), @wraps, генераторы yield и __exit__",
      "Уверенно объясняете MRO/super(), @classmethod/@staticmethod и @dataclass vs Pydantic"
    ]
  },
  {
    "id": "sql_postgres",
    "stepNum": 3,
    "title": "PostgreSQL и SQL",
    "subtitle": "LEFT JOIN, GROUP BY/HAVING · индексы · EXPLAIN · блокировки и Deadlock",
    "shortTitle": "3. PostgreSQL и SQL",
    "icon": "🐘",
    "duration": "60 мин",
    "goal": "Свободно писать аналитические и бизнес-запросы (`LEFT JOIN`, `GROUP BY`/HAVING, оконные функции), проектировать составные индексы, читать `EXPLAIN` `ANALYZE` и защищать транзакции от гонок и дедлоков.",
    "cheatsheet": [
      {
        "title": "Порядок выполнения SQL: WHERE vs HAVING",
        "detail": "СУБД вычисляет SQL не в порядке записи, а логически:\n`FROM / JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`.\n\n```sql\nSELECT\n  user_id,\n  COUNT(*) AS order_count\nFROM orders\nWHERE status = 'paid'\nGROUP BY user_id\nHAVING COUNT(*) > 5\nORDER BY order_count DESC;\n```\n\nПсевдоним из `SELECT` ещё не виден в `WHERE` и `HAVING`, но уже доступен в `ORDER BY`.\n\n❌ Подход Junior: фильтрует обычные колонки в `HAVING` (лишаясь индекса) или обращается к алиасу из `SELECT` внутри `WHERE`.\n✅ Подход Senior: отсекает строки в `WHERE` до группировки, а в `HAVING` оставляет только фильтры по агрегатам.",
        "syncNoteIds": [
          "К-124",
          "К-125"
        ],
        "steps": [
          {
            "ref": "К-124",
            "steps": [
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "ref": "К-125",
            "steps": [
              0,
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "title": "Фильтрация строк до группировки и отбор групп в HAVING",
            "html": "<h4>Фильтрация строк до группировки и отбор групп в HAVING</h4>\n<p>В типичном бэкенд-сервисе запросы работают над связанными таблицами <code>users</code>, <code>orders</code> (<code>user_id</code>, <code>status</code>, <code>amount</code>), <code>events</code> и <code>payments</code>.</p><p>Логический конвейер СУБД: <code>FROM/JOIN → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → LIMIT</code>. Алиас из <code>SELECT</code> недоступен в <code>WHERE</code> и <code>HAVING</code>, но уже виден в <code>ORDER BY</code>.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">sql</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>SELECT\n  user_id,\n  COUNT(*) AS order_count\nFROM orders\nWHERE status = 'paid'\nGROUP BY user_id\nHAVING COUNT(*) &gt; 5\nORDER BY order_count DESC;</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Фильтр <code>status = 'confirmed'</code> попадает в <code>HAVING</code> — база сканирует лишние строки и теряет индекс.</li><li>Агрегат <code>COUNT()</code> оказывается внутри <code>WHERE</code> и вызывает синтаксическую ошибку SQL.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Индексируемые колонки отсекаются в <code>WHERE</code> ещё до группировки.</li><li>Блок <code>HAVING</code> фильтрует уже готовые группы строго по результатам агрегатов.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "LEFT JOIN: фильтр в ON vs WHERE",
        "detail": "Фильтр по правой таблице в `WHERE` отсекает строки с `NULL` и незаметно превращает `LEFT JOIN` в `INNER JOIN` — условия отбора правой таблицы выносите в `ON`.\n\nДля пустой группы после `LEFT JOIN` функция `SUM(o.amount)` вернёт `NULL`, а не `0` — оборачивайте агрегат в `COALESCE(SUM(o.amount), 0)`.\n\n❌ Подход Junior: переносит фильтр по правой таблице в `WHERE` и теряет записи без совпадений.\n✅ Подход Senior: держит фильтры правой таблицы в `ON`, сохраняя все строки левой таблицы.",
        "syncNoteIds": [
          "К-126"
        ],
        "steps": [
          {
            "ref": "К-126",
            "steps": [
              0,
              1,
              2,
              3,
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "title": "Анти-джойн и защита суммы через COALESCE после LEFT JOIN",
            "html": "<h4>Анти-джойн и защита суммы через COALESCE после LEFT JOIN</h4>\n<p>Условие по правой таблице в <code>ON</code> применяется <strong>до</strong> соединения и сохраняет строки левой таблицы без совпадений (с <code>NULL</code> справа). Перенос того же условия в <code>WHERE</code> отбрасывает все <code>NULL</code>-строки и превращает <code>LEFT JOIN</code> в <code>INNER JOIN</code>.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">sql</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>-- Все пользователи и сумма оплаченных\nSELECT\n  u.id,\n  COALESCE(SUM(o.amount), 0) AS total\nFROM users u\nLEFT JOIN orders o\n  ON o.user_id = u.id\n AND o.status = 'paid'\nGROUP BY u.id;\n\n-- Anti-Join: товары без продаж за год\nSELECT p.id, p.sku\nFROM products p\nLEFT JOIN order_items oi\n  ON oi.product_id = p.id\n AND oi.sold_at &gt;= '2026-01-01'\nWHERE p.is_active = 1\n  AND oi.id IS NULL;</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Условие <code>b.status = 'confirmed'</code> в <code>WHERE</code> превращает <code>LEFT JOIN</code> в <code>INNER JOIN</code> и выкидывает клиентов с 0 пар.</li><li>Сумма без <code>COALESCE</code> возвращает <code>NULL</code> вместо нуля.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Фильтр правой таблицы остаётся внутри <code>ON</code>, а отсутствующие связи ловятся через <code>WHERE b.id IS NULL</code>.</li><li>Агрегат <code>SUM()</code> всегда обёрнут в <code>COALESCE(..., 0)</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Ловушки NULL: COUNT, NOT IN и NOT EXISTS",
        "detail": "При подсчёте связей после `LEFT JOIN` используйте `COUNT(o.id)` вместо `COUNT(*)`, чтобы пустая группа дала `0`, а не `1`. В выражении `NOT IN (1, 2, NULL)` сравнение с `NULL` даёт `UNKNOWN`, и запрос вернёт 0 строк — заменяйте его на `NOT EXISTS` или `LEFT JOIN ... WHERE right.id IS NULL`.\n\n```sql\n-- Анти-джойн без ловушки NOT IN с NULL\nSELECT e.id, e.name\nFROM employees e\nWHERE NOT EXISTS (\n  SELECT 1\n  FROM tasks t\n  WHERE t.assignee_id = e.id\n);\n```\n\nСложные воронки разбивают на многошаговые `CTE` (`WITH a AS (...), b AS (...)`), защищают деление на ноль через `NULLIF(den, 0)` и умножают на `100.0` для вещественного деления.\n\n❌ Подход Junior: считает связи через `COUNT(*)` и использует `NOT IN` по nullable-колонке.\n✅ Подход Senior: считает `COUNT(right.id)` и применяет `NOT EXISTS` для анти-джойна.",
        "syncNoteIds": [
          "К-129",
          "К-130"
        ],
        "steps": [
          {
            "ref": "К-130",
            "steps": [
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "ref": "К-129",
            "steps": [
              2,
              3,
              4,
              6
            ],
            "stripJvs": true
          },
          {
            "title": "Многошаговые CTE-воронки и деление без ZeroDivision (NULLIF)",
            "html": "<h4>Многошаговые CTE-воронки и деление без ZeroDivision (NULLIF)</h4>\n<p>В аналитике сложные воронки (визиты → оплаты) раскладывают на читаемые <code>CTE</code>. Для расчёта конверсии всегда защищайте знаменатель через <code>NULLIF(den, 0)</code> и умножайте на <code>100.0</code> (вещественное деление вместо целочисленного в PostgreSQL/SQLite):</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">sql</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>WITH visitors AS (\n  SELECT channel,\n    COUNT(DISTINCT user_id) AS v_cnt\n  FROM visits\n  GROUP BY channel\n),\nbuyers AS (\n  SELECT v.channel,\n    COUNT(DISTINCT o.user_id) AS b_cnt\n  FROM visits v\n  JOIN orders o\n    ON o.user_id = v.user_id\n   AND o.status = 'paid'\n  GROUP BY v.channel\n)\nSELECT\n  v.channel,\n  ROUND(\n    100.0 * COALESCE(b.b_cnt, 0)\n    / NULLIF(v.v_cnt, 0), 2\n  ) AS conv_pct\nFROM visitors v\nLEFT JOIN buyers b\n  ON b.channel = v.channel;</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li><code>COUNT(*)</code> после <code>LEFT JOIN</code> считает строку с <code>NULL</code> как единицу — у клиента без пар показывается 1.</li><li><code>NOT IN (SELECT nullable_col ...)</code> при одном <code>NULL</code> в подзапросе возвращает 0 строк.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Связи считаются через <code>COUNT(b.id)</code>, а вместо <code>NOT IN</code> используется безопасный <code>NOT EXISTS</code>.</li><li>Воронки собираются в CTE с защитой через <code>COALESCE</code> и <code>NULLIF</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Оконные функции ROW_NUMBER, RANK и DENSE_RANK",
        "detail": "Оконная функция (`OVER (...)`) вычисляет ранг или агрегат, не схлопывая строки. Поскольку её нельзя фильтровать напрямую в `WHERE`, расчёт оборачивают в `CTE`:\n\n```sql\nWITH ranked AS (\n  SELECT\n    user_id, id, paid_at,\n    ROW_NUMBER() OVER (\n      PARTITION BY user_id\n      ORDER BY paid_at DESC, id DESC\n    ) AS rn\n  FROM payments\n)\nSELECT user_id, id, paid_at\nFROM ranked\nWHERE rn = 1;\n```\n\nНа равных значениях (`100, 100, 90`): `ROW_NUMBER` → `1, 2, 3`, `RANK` → `1, 1, 3`, `DENSE_RANK` → `1, 1, 2`.\n\n❌ Подход Junior: ставит `ROW_NUMBER()` в `WHERE` и сортирует только по дате без вторичного ключа `id DESC`.\n✅ Подход Senior: выносит окно в `CTE` и гарантирует детерминизм сортировки через вторичный уникальный ключ.",
        "syncNoteIds": [
          "К-131"
        ],
        "steps": [
          {
            "ref": "К-131",
            "steps": [
              0,
              1,
              2,
              3,
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "title": "Фильтрация окна через CTE и детерминированный вторичный ключ",
            "html": "<h4>Фильтрация окна через CTE и детерминированный вторичный ключ</h4>\n<p>Оконные функции вычисляются <strong>после</strong> <code>WHERE</code>, поэтому попытка написать <code>WHERE ROW_NUMBER() OVER (...) = 1</code> завершается синтаксической ошибкой. Выносите расчёт в <code>CTE</code> и всегда добавляйте уникальный вторичный ключ (<code>id DESC</code>) при совпадении дат:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">sql</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>WITH ranked AS (\n  SELECT\n    user_id, id, paid_at, amount,\n    ROW_NUMBER() OVER (\n      PARTITION BY user_id\n      ORDER BY paid_at DESC, id DESC\n    ) AS rn\n  FROM payments\n)\nSELECT user_id, id, paid_at, amount\nFROM ranked\nWHERE rn = 1;</code></pre></div><p>Запомните поведение на равных значениях <code>(100, 100, 90)</code>: <code>ROW_NUMBER</code> → <code>1, 2, 3</code>; <code>RANK</code> → <code>1, 1, 3</code>; <code>DENSE_RANK</code> → <code>1, 1, 2</code>.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li><code>ROW_NUMBER()</code> в <code>WHERE</code> падает с ошибкой SQL, а сортировка только по <code>paid_at DESC</code> даёт случайный порядок при совпадении времени.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Оконная функция вынесена в CTE и фильтруется уже во внешнем запросе.</li><li>Вторичный уникальный ключ <code>id DESC</code> гарантирует одинаковый результат на каждом запуске.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Составные и частичные индексы, EXPLAIN (ANALYZE, BUFFERS)",
        "detail": "Составной B-Tree индекс подчиняется правилу левого префикса: `(status, created_at)` ускоряет `WHERE status = ... AND created_at >= ...`, но не `WHERE created_at >= ...`. Сначала ставят равенство (`=`), затем сортировку/диапазон. Частичный индекс (`WHERE is_active = true`) кратно экономит память и ускоряет записи.\n\n```sql\nCREATE INDEX idx_orders_status_dt\n  ON orders (status, created_at);\n\nEXPLAIN (ANALYZE, BUFFERS)\nSELECT * FROM users\nWHERE email = 'test@example.com';\n```\n\nВ плане проверяйте `Seq Scan` vs `Index Scan`, расхождение `estimated` и `actual rows` (лечится `ANALYZE`) и `shared hit` vs `shared read`. Флаг `VERBOSE` (`EXPLAIN (ANALYZE, BUFFERS, VERBOSE)`) дополнительно показывает выходные колонки и квалифицированные имена таблиц.\n\nДля Soft Delete применяют частичный уникальный индекс `CREATE UNIQUE INDEX ... ON users(email) WHERE deleted_at IS NULL` (обычный `UNIQUE(email, deleted_at)` не работает из-за `NULL != NULL`).\n\n❌ Подход Junior: ставит диапазон перед равенством в составном индексе и гоняет `EXPLAIN ANALYZE DELETE` без транзакции.\n✅ Подход Senior: строит индекс по ESR, применяет partial-индексы и оборачивает пишущий `EXPLAIN ANALYZE` в `BEGIN; ... ROLLBACK;`.",
        "syncNoteIds": [
          "К-141",
          "К-142"
        ],
        "steps": [
          {
            "ref": "К-141",
            "steps": [
              0,
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "ref": "К-142",
            "steps": [
              0,
              1,
              2,
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "title": "Частичные индексы (Soft Delete) и чтение EXPLAIN (ANALYZE, BUFFERS, VERBOSE)",
            "html": "<h4>Частичные индексы (Soft Delete) и чтение EXPLAIN (ANALYZE, BUFFERS, VERBOSE)</h4>\n<p>Частичный индекс хранит только строки под предикатом <code>WHERE</code> — он кратно меньше и лучше держится в кэше. Планировщик применит его, только если <code>WHERE</code> запроса логически покрывается предикатом индекса.</p><p>Для <strong>Soft Delete</strong> обычный <code>UNIQUE(email, deleted_at)</code> не работает (в SQL <code>NULL != NULL</code>) — нужен частичный уникальный индекс:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">sql</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>-- Составной индекс: равенство -&gt; диапазон\nCREATE INDEX idx_orders_status_dt\n  ON orders (status, created_at);\n\n-- Частичный индекс активных премиум\nCREATE INDEX idx_active_premium\n  ON users (email)\n  WHERE is_active = true\n    AND is_premium = true;\n\n-- Уникальный email при Soft Delete\nCREATE UNIQUE INDEX idx_active_email\n  ON users (email)\n  WHERE deleted_at IS NULL;\n\n-- Профилирование с BUFFERS и VERBOSE\nEXPLAIN (ANALYZE, BUFFERS, VERBOSE)\nSELECT * FROM users\nWHERE email = 'a@example.com';</code></pre></div><p>В плане смотрите на 4 метрики: тип сканирования (<code>Seq Scan</code> vs <code>Index Scan</code> / <code>Index Only Scan</code>), перекос <code>estimated</code> vs <code>actual rows</code> (лечится <code>ANALYZE</code>), <code>shared hit</code> vs <code>shared read</code>, а также множитель <code>loops</code> и тяжёлые <code>Sort</code> / <code>Nested Loop</code>.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Диапазон <code>created_at</code> стоит перед равенством <code>client_id</code> — составной индекс работает вполсилы.</li><li>Запрос не повторяет предикат partial-индекса, а пишущий <code>EXPLAIN ANALYZE DELETE</code> запускается без <code>ROLLBACK</code> и удаляет реальные строки.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Порядок колонок в индексах идёт по правилу ESR, а Soft Delete ускорен partial-индексом.</li><li>Любой пишущий <code>EXPLAIN ANALYZE</code> обёрнут в <code>BEGIN; ... ROLLBACK;</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Транзакции, MVCC и уровни изоляции",
        "detail": "По умолчанию в PostgreSQL работает уровень изоляции `Read Committed` поверх `MVCC`: читатели не блокируют писателей, но два параллельных запроса видят один и тот же снимок данных и могут создать гонку (овербукинг или двойное списание). В `Repeatable Read` снимок фиксируется на всю транзакцию, и при конфликте записи СУБД откатывает вторую транзакцию с ошибкой сериализации.\n\nВ PostgreSQL (`MVCC`) на `Read Uncommitted` нет `Dirty Read`, на `Repeatable Read` (Snapshot Isolation) уже нет `Phantom Read`, но возможен `Write Skew` — от него защищает только `Serializable` (SSI, с ретраем при `40001`).\n\n❌ Подход Junior: считает, что `BEGIN ... COMMIT` автоматически защищает от гонок при `Read Committed`.\n✅ Подход Senior: понимает разницу снимков в `Read Committed` и `Repeatable Read` и явно блокирует конфликтующие строки.",
        "syncNoteIds": [
          "К-138",
          "К-139"
        ],
        "steps": [
          {
            "ref": "К-138",
            "steps": [
              0,
              1,
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "ref": "К-139",
            "steps": [
              0,
              1,
              2,
              5
            ],
            "stripJvs": true
          },
          {
            "title": "Матрица аномалий: SQL Standard против PostgreSQL MVCC",
            "html": "<h4>Матрица аномалий: SQL Standard против PostgreSQL MVCC</h4>\n<p>В PostgreSQL поверх <code>MVCC</code> читатели не блокируют писателей, а реальные гарантии строже стандарта SQL: на <code>Read Uncommitted</code> уже нет <code>Dirty Read</code>, а на <code>Repeatable Read</code> (Snapshot Isolation) уже нет <code>Phantom Read</code>, но остаётся <code>Write Skew</code> — его полностью закрывает только <code>Serializable</code> (SSI, с ретраем при ошибке <code>40001</code>).</p><table><tr><th>Уровень изоляции</th><th>Dirty Read</th><th>Non-Repeatable</th><th>Phantom</th><th>Write Skew</th></tr><tr><td><code>Read Uncommitted</code></td><td>SQL: да / PG: нет</td><td>Да</td><td>Да</td><td>Да</td></tr><tr><td><code>Read Committed</code> (PG default)</td><td>Нет</td><td>Да</td><td>Да</td><td>Да</td></tr><tr><td><code>Repeatable Read</code></td><td>Нет</td><td>Нет</td><td>SQL: да / PG: нет</td><td>Да</td></tr><tr><td><code>Serializable</code></td><td>Нет</td><td>Нет</td><td>Нет</td><td>Нет</td></tr></table><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">sql</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>BEGIN ISOLATION LEVEL REPEATABLE READ;\nSELECT balance FROM accounts\nWHERE id = 1;\n-- Снимок фиксирован на всю транзакцию\nCOMMIT;</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Обычный <code>BEGIN ... COMMIT</code> на уровне <code>Read Committed</code> не мешает двум параллельным запросам одновременно занять последнее место на тренировку.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Разница снимков <code>Read Committed</code> и <code>Repeatable Read</code> учитывается в логике.</li><li>Конфликтующая строка <code>workouts</code> явно блокируется через <code>SELECT ... FOR UPDATE</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "SELECT FOR UPDATE, атомарность и идемпотентность",
        "detail": "Для защиты от гонок при изменении баланса или записи на последний слот используйте `SELECT ... FOR UPDATE` или атомарный `UPDATE ... WHERE remaining >= 1 RETURNING`. Для защиты платежей и вебхуков от дублей ставьте `UNIQUE (idempotency_key)` и `INSERT ... ON CONFLICT DO NOTHING RETURNING id`.\n\n```sql\nBEGIN;\nSELECT balance FROM accounts\nWHERE id = 1 FOR UPDATE;\nUPDATE accounts\nSET balance = balance - 100\nWHERE id = 1 AND balance >= 100;\nCOMMIT;\n```\n\nДля неупорядоченных событий применяют условный UPSERT `ON CONFLICT (sku) DO UPDATE SET qty = excluded.qty, updated_at = excluded.updated_at WHERE excluded.updated_at > inventory.updated_at`.\n\n❌ Подход Junior: проверяет остаток в Python перед `UPDATE` и делает `SELECT` перед `INSERT` без `UNIQUE`.\n✅ Подход Senior: защищает инварианты в БД через `SELECT ... FOR UPDATE`, условный `UPDATE RETURNING` и `ON CONFLICT`.",
        "syncNoteIds": [
          "К-080",
          "К-137",
          "К-229"
        ],
        "steps": [
          {
            "ref": "К-137",
            "steps": [
              3,
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "ref": "К-229",
            "steps": [
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-080",
            "steps": [
              2,
              3,
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "title": "Три боевых паттерна записи: овербукинг, атомарный UPDATE и условный UPSERT",
            "html": "<h4>Три боевых паттерна записи: овербукинг, атомарный UPDATE и условный UPSERT</h4>\n<p><strong>1. Овербукинг (последнее место):</strong> в одной транзакции блокируйте родительскую строку в <code>events</code> через <code>SELECT ... FOR UPDATE</code> (а не дочернюю <code>registrations</code>, где новых строк ещё нет), считайте подтверждённые записи, вставляйте бронь и страхуйтесь <code>UNIQUE</code> от дубля одного клиента (при <code>IntegrityError</code> → <code>409 Conflict</code>).</p><p><strong>2. Атомарное списание баланса / пакета:</strong> проверяйте остаток прямо в <code>WHERE</code> + <code>CHECK (remaining &gt;= 0)</code> в схеме БД:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">sql</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>UPDATE balances\nSET remaining =\n    remaining - 1\nWHERE id = :bid\n  AND status = 'active'\n  AND remaining &gt;= 1\nRETURNING remaining;\n\n-- Условный UPSERT по свежести версии\nINSERT INTO inventory\n  (sku, qty, updated_at)\nVALUES (?, ?, ?)\nON CONFLICT(sku) DO UPDATE SET\n  qty = excluded.qty,\n  updated_at = excluded.updated_at\nWHERE excluded.updated_at\n    &gt; inventory.updated_at;</code></pre></div><p><strong>3. Идемпотентность платежей и вебхуков:</strong> <code>UNIQUE (idempotency_key)</code> + вставка в одной транзакции (<code>ON CONFLICT DO NOTHING</code>); при повторе возвращается ранее сохранённый результат без двойного списания.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Проверка остатка в Python (<code>SELECT → if → UPDATE</code>) допускает двойное списание при гонке.</li><li>Дубли вебхуков проверяются только в коде без ограничения <code>UNIQUE</code> в БД.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Инварианты защищены самой СУБД: <code>SELECT FOR UPDATE</code>, условный <code>UPDATE ... RETURNING</code> и <code>CHECK</code>.</li><li>Повторные вебхуки идемпотентно отсекаются через <code>UNIQUE</code> + <code>ON CONFLICT</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Deadlock и единый порядок блокировок",
        "detail": "**Deadlock** возникает при перекрёстном ожидании блокировок (`1 → 2` и `2 → 1`). PostgreSQL обнаруживает цикл и откатывает одну транзакцию с ошибкой `40P01`. Главная профилактика — захватывать строки строго в едином порядке (например, по возрастанию `id`) и держать транзакции короткими.\n\n❌ Подход Junior: блокирует счета в порядке `from_id → to_id` и ловит случайные `40P01` под нагрузкой.\n✅ Подход Senior: сортирует `id` перед `SELECT ... FOR UPDATE` и обрабатывает ретрай при `40P01`.",
        "syncNoteIds": [
          "К-140"
        ],
        "steps": [
          {
            "ref": "К-140",
            "steps": [
              0,
              1,
              2,
              3,
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "title": "Профилактика deadlock в коде: каноническая сортировка ID и retry 40P01",
            "html": "<h4>Профилактика deadlock в коде: каноническая сортировка ID и retry 40P01</h4>\n<p>Встречные переводы <code>1 → 2</code> и <code>2 → 1</code> приводят к циклу ожидания: PostgreSQL замечает его через <code>deadlock_timeout</code> (~1 сек) и откатывает одну транзакцию с SQLSTATE <code>40P01</code>. Единственная надёжная профилактика — всегда захватывать блокировки в строго одинаковом порядке (по возрастанию <code>id</code>), ограничивать ожидание через <code>lock_timeout</code> и делать ограниченный retry:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>def transfer(ledger, a_id, b_id, amt):\n    if amt &lt;= 0 or a_id == b_id:\n        raise ValueError('Bad transfer')\n    first, second = sorted((a_id, b_id))\n    ledger.lock(first)\n    ledger.lock(second)\n    ledger.debit(a_id, amt)\n    ledger.credit(b_id, amt)</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Счета блокируются в произвольном порядке <code>from_id → to_id</code>, что приводит к взаимной блокировке, а рост таймаута только вешает запросы дольше.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Перед <code>SELECT ... FOR UPDATE</code> идентификаторы всегда отсортированы — дедлоки исключены архитектурно.</li><li>Транзакции короткие, задан <code>lock_timeout</code>, а редкий <code>SQLSTATE 40P01</code> безопасно ретраится.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Политики ON DELETE и разница DELETE / TRUNCATE",
        "detail": "Политики `ON DELETE`: `RESTRICT` запрещает удаление родителя с детьми, `SET NULL` сохраняет историю с обнулением ссылки, `CASCADE` удаляет дочерние записи. `DELETE` удаляет строки по `WHERE` (пишет `WAL`, запускает триггеры, оставляет bloat до `VACUUM`), а `TRUNCATE` мгновенно очищает всю таблицу под блокировкой `ACCESS EXCLUSIVE`.\n\n```sql\nCREATE TABLE order_items (\n  id INT PRIMARY KEY,\n  order_id INT NOT NULL\n    REFERENCES orders(id)\n    ON DELETE CASCADE\n);\n```\n\n❌ Подход Junior: ставит `ON DELETE CASCADE` на все таблицы подряд и путает `DELETE` с `TRUNCATE`.\n✅ Подход Senior: осознанно выбирает `RESTRICT`/`SET NULL`/`CASCADE` и понимает цену `DELETE` vs `TRUNCATE`.",
        "syncNoteIds": [
          "К-128",
          "К-135"
        ],
        "steps": [
          {
            "ref": "К-135",
            "steps": [
              1,
              2,
              3,
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "ref": "К-128",
            "steps": [
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "title": "Три политики ON DELETE в одной схеме и цена DELETE vs TRUNCATE",
            "html": "<h4>Три политики ON DELETE в одной схеме и цена DELETE vs TRUNCATE</h4>\n<p>Выбор политики при проектировании схемы: <code>RESTRICT</code> защищает родителя (категории, клиентов с платежами), <code>SET NULL</code> сохраняет историю с обнулением ссылки, <code>CASCADE</code> удаляет строго подчинённые дочерние строки (<code>order_items</code>).</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">sql</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>PRAGMA foreign_keys = ON;\nCREATE TABLE categories (\n  id INT PRIMARY KEY,\n  name TEXT NOT NULL\n);\nCREATE TABLE products (\n  id INT PRIMARY KEY,\n  cat_id INT NOT NULL REFERENCES\n    categories(id) ON DELETE RESTRICT\n);\nCREATE TABLE order_items (\n  id INT PRIMARY KEY,\n  order_id INT NOT NULL REFERENCES\n    orders(id) ON DELETE CASCADE,\n  promo_id INT REFERENCES\n    promos(id) ON DELETE SET NULL\n);</code></pre></div><p><code>DELETE</code> удаляет строки по <code>WHERE</code>, пишет каждую в <code>WAL</code>, запускает триггеры и оставляет bloat до <code>VACUUM</code>; <code>TRUNCATE</code> мгновенно очищает всю таблицу под тяжёлой блокировкой <code>ACCESS EXCLUSIVE</code>.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li><code>ON DELETE CASCADE</code> на клиентах одним удалением стирает платежи и историю посещений.</li><li><code>DELETE</code> и <code>TRUNCATE</code> считаются взаимозаменяемыми.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Правила <code>RESTRICT</code>, <code>SET NULL</code> и <code>CASCADE</code> выбраны осознанно под бизнес-связи.</li><li>Учитывается нагрузка на WAL и bloat у <code>DELETE</code> против жёсткой блокировки <code>ACCESS EXCLUSIVE</code> у <code>TRUNCATE</code>.</li></ul></div></div>"
          }
        ]
      }
    ],
    "checklist": [
      "Умеете искать записи без связей через LEFT JOIN (ON vs WHERE) и NOT EXISTS",
      "Различаете COUNT(*)/COUNT(col), ROW_NUMBER/RANK/DENSE_RANK и порядок колонок индекса",
      "Читаете EXPLAIN (ANALYZE, BUFFERS), защищаете гонки (FOR UPDATE), дедлоки и политики ON DELETE"
    ]
  },
  {
    "id": "fastapi_pydantic",
    "stepNum": 4,
    "title": "FastAPI и Pydantic v2",
    "subtitle": "Event loop vs threadpool · Depends · Pydantic v2 · JWT · Middleware & Lifespan",
    "shortTitle": "4. FastAPI & Pydantic",
    "icon": "⚡",
    "duration": "60 мин",
    "goal": "Объяснять модель конкурентности (event loop vs threadpool), DI через `Depends` с `yield`, валидацию Pydantic v2, JWT, защиту внешних HTTP API, `Middleware`, lifespan и `BackgroundTasks`.",
    "cheatsheet": [
      {
        "title": "async def vs def, event loop, GIL и asyncio.gather/to_thread",
        "detail": "Связка `Uvicorn` + `FastAPI` обслуживает сотни одновременных запросов в одном `event loop`, переключаясь в точках `await`. Синхронный I/O (`requests`, `psycopg2`) внутри `async def` блокирует весь воркер.\n\n`GIL` в CPython не даёт двум потокам одновременно исполнять Python-байткод, но отпускается на время I/O:\n- **`asyncio`:** тысячи сетевых I/O-запросов в одном потоке (`asyncpg`, `httpx.AsyncClient`, параллельный запуск через `asyncio.gather`).\n- **`threading` / `threadpool`:** синхронные `def`-роуты FastAPI и разовые блокирующие вызовы через `await asyncio.to_thread(...)`.\n- **`multiprocessing` / `Celery`:** тяжёлый CPU-bound код на нескольких ядрах.\n\n```python\n# Параллельный async I/O без блокировки event loop\nuser, orders = await asyncio.gather(\n    fetch_user(uid),\n    fetch_orders(uid),\n)\n```\n\n❌ Подход Junior: ставит `async def` на каждый роут с синхронным `requests` и считает, что `asyncio` ускоряет CPU-вычисления.\n✅ Подход Senior: разделяет `async def` (`await`-драйверы + `asyncio.gather`), `def` (`threadpool` / `to_thread`) и `multiprocessing` для CPU-задач.",
        "syncNoteIds": [
          "К-049",
          "К-050",
          "К-051",
          "К-052",
          "К-053",
          "К-094"
        ],
        "steps": [
          {
            "ref": "К-094",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-050",
            "steps": [
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "ref": "К-052",
            "steps": [
              1,
              2,
              3
            ],
            "stripJvs": true,
            "beadGroup": "Основы asyncio, to_thread и семафоры"
          },
          {
            "ref": "К-053",
            "steps": [
              5
            ],
            "stripJvs": true,
            "beadGroup": "Основы asyncio, to_thread и семафоры"
          },
          {
            "title": "Диспетчеризация async def / def, asyncio.gather и asyncio.to_thread",
            "html": "<h4>Диспетчеризация async def / def, asyncio.gather и asyncio.to_thread</h4>\n<p>Внутри FastAPI роутер проверяет обработчик через <code>inspect.iscoroutinefunction(fn)</code>: корутина <code>async def</code> запускается прямо в основном <code>event loop</code>, а обычная синхронная <code>def</code> автоматически отправляется во внешний <code>anyio</code> threadpool.</p><p>Если внутри <code>async def</code> нужно выполнить разовую синхронную блокирующую операцию (например, тяжёлое хеширование или вызов старой синхронной библиотеки), выносите её через <code>await asyncio.to_thread(fn, *args)</code>, а независимые корутины запускайте параллельно через <code>asyncio.gather</code>:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>import asyncio\nimport hashlib\nimport inspect\n\ndef blocking_hash(data: str) -&gt; str:\n    raw = data.encode('utf-8')\n    return hashlib.sha256(raw).hexdigest()\n\nasync def process_pair(a: str, b: str):\n    return await asyncio.gather(\n        asyncio.to_thread(\n            blocking_hash, a\n        ),\n        asyncio.to_thread(\n            blocking_hash, b\n        ),\n    )\n\nprint(inspect.iscoroutinefunction(\n    process_pair\n))\n# &gt;&gt;&gt; True</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Синхронные <code>requests</code> или <code>psycopg2</code> внутри <code>async def</code> намертво вешают весь event loop воркера.</li><li>Ожидается, что <code>asyncio</code> ускорит тяжёлые CPU-вычисления.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>В <code>async def</code> идут только неблокирующие <code>asyncpg</code> / <code>httpx</code> и <code>asyncio.gather</code>.</li><li>Синхронный I/O вынесен в <code>def</code> (threadpool) / <code>to_thread</code>, а CPU-нагрузка — в <code>multiprocessing</code> или <code>Celery</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Depends с yield и жизненный цикл ресурсов",
        "detail": "`Depends` выносит инфраструктуру (сессию БД, проверку JWT, текущего пользователя) из роутов. FastAPI строит граф зависимостей, кэширует результат в рамках одного запроса (`use_cache=True`) и закрывает ресурсы после ответа.\n\n```python\nasync def get_db() -> AsyncGenerator[AsyncSession, None]:\n    async with session_maker() as db:\n        yield db\n```\n\nКонтекстный менеджер `async with` сам гарантированно закроет сессию при выходе из `yield` (включая исключения). Код после `yield` выполняется уже после отправки ответа, поэтому бизнес-`commit()` делают до `return` в сервисе.\n\n❌ Подход Junior: открывает сессию БД вручную в каждом роуте или пытается поменять HTTP-статус после `yield`.\n✅ Подход Senior: собирает цепочку `Depends` с `yield`, коммитит в сервисе до `return` и подменяет зависимости в тестах.",
        "syncNoteIds": [
          "К-093"
        ],
        "steps": [
          {
            "ref": "К-093",
            "steps": [
              0,
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "title": "Обработка исключений и откат в Depends с yield",
            "html": "<h4>Обработка исключений и откат в Depends с yield</h4>\n<p>В рамках одного HTTP-запроса результат <code>Depends</code> кэшируется по умолчанию (<code>use_cache=True</code>). При исключении внутри роута FastAPI пробрасывает ошибку внутрь генератора в точку <code>yield</code> — поэтому ресурс обязательно оборачивают в <code>try / except / finally</code> (или <code>async with</code>):</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from typing import AsyncGenerator\n\nasync def get_db_session(\n    factory,\n) -&gt; AsyncGenerator:\n    session = factory()\n    try:\n        yield session\n        await session.commit()\n    except Exception:\n        await session.rollback()\n        raise\n    finally:\n        await session.close()</code></pre></div><p>Код после <code>yield</code> выполняется уже после формирования ответа, поэтому бизнес-ошибки и статус-коды обрабатывайте до <code>return</code> в сервисе.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Сессия БД открывается вручную в каждом роуте, а при ошибке без <code>rollback</code> / <code>finally</code> соединение подвисает в пуле.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Сессия и авторизация вынесены в граф <code>Depends</code> с <code>yield</code>.</li><li>При исключении срабатывает откат, а в <code>finally</code> сессия гарантированно закрывается.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Pydantic v2: схемы Create/Read, DTO и валидаторы",
        "detail": "Нельзя возвращать ORM-модель напрямую: схемы входа (`Create`, `Update`) и выхода (`Read` + `response_model`) всегда разделяют, чтобы зафиксировать контракт API и исключить утечку приватных полей (`password_hash`).\n\n```python\nclass EventCreate(BaseModel):\n    starts_at: datetime\n    ends_at: datetime\n    capacity: int = Field(gt=0, le=100)\n\n    @model_validator(mode='after')\n    def check_range(self):\n        if self.ends_at <= self.starts_at:\n            raise ValueError('bad range')\n        return self\n\nclass EventRead(BaseModel):\n    model_config = ConfigDict(from_attributes=True)\n    id: int\n    capacity: int\n```\n\nВ Pydantic v2 вместо `from_orm()` используют `model_validate()`, вместо `dict()` — `model_dump(exclude_unset=True)` (идеально для `PATCH`), вместо `@validator` — `@field_validator` (с `@classmethod`), а вместо `orm_mode = True` — `ConfigDict(from_attributes=True)`.\n\n❌ Подход Junior: возвращает ORM-модель без `response_model`, использует синтаксис Pydantic v1 и затирает поля при `PATCH`.\n✅ Подход Senior: разделяет `Create`/`Update`/`Read` схемы с `ConfigDict(from_attributes=True)` и `exclude_unset=True`.",
        "syncNoteIds": [
          "К-079",
          "К-090"
        ],
        "steps": [
          {
            "ref": "К-079",
            "steps": [
              0,
              1,
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "ref": "К-090",
            "steps": [
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "title": "Валидация полей, кросс-валидация и частичный PATCH (exclude_unset)",
            "html": "<h4>Валидация полей, кросс-валидация и частичный PATCH (exclude_unset)</h4>\n<p>Ядро Pydantic v2 переписано на Rust (<code>pydantic-core</code>) и работает в 5–50× быстрее v1. Вместо v1-синтаксиса используйте: <code>model_validate()</code> вместо <code>from_orm()</code>, <code>model_dump(exclude_unset=True)</code> вместо <code>.dict()</code>, <code>@field_validator</code> + <code>@model_validator(mode='after')</code> и <code>ConfigDict(from_attributes=True)</code>.</p><p>ORM-модель никогда не отдают напрямую — разделяют схемы входа (<code>Create</code>, <code>Patch</code>) и выхода (<code>Read</code> / безопасный DTO без <code>password_hash</code> и <code>salt</code>):</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from pydantic import (\n    BaseModel, ConfigDict,\n    field_validator, model_validator,\n)\n\nclass EventCreate(BaseModel):\n    title: str\n    start_h: int\n    end_h: int\n\n    @field_validator('title')\n    @classmethod\n    def clean(cls, v: str) -&gt; str:\n        return v.strip()\n\n    @model_validator(mode='after')\n    def check_hours(self):\n        if self.end_h &lt;= self.start_h:\n            raise ValueError('bad')\n        return self\n\nclass EventRead(BaseModel):\n    model_config = ConfigDict(\n        from_attributes=True\n    )\n    id: int\n    title: str\n\n# Для PATCH обновляем только переданное\n# patch.model_dump(exclude_unset=True)</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Наружу отдаётся сырая ORM-модель без <code>response_model</code>, код смешивает v1-методы (<code>orm_mode</code>, <code>.dict()</code>), а <code>PATCH</code> затирает непереданные поля значениями <code>None</code>.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>В схемы чётко разделены на <code>Create</code>, <code>Patch</code> и <code>Read</code>.</li><li>Используется чистый API <code>Pydantic v2</code>: <code>ConfigDict</code>, <code>model_validate</code> и <code>exclude_unset=True</code> для <code>PATCH</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "REST-статусы, APIRouter и перенос опыта с DRF на FastAPI",
        "detail": "Предсказуемые HTTP-статусы и чистая структура маршрутов (`APIRouter` с `prefix`/`tags`, слои `routers → services → repositories`) формируют стабильный REST-контракт:\n- **`201 Created` / `204 No Content`:** создание ресурса (`POST`) и удаление без тела ответа.\n- **`401 Unauthorized` vs `403 Forbidden`:** `401` — нет/невалиден токен; `403` — пользователь распознан, но нет прав.\n- **`404 Not Found` / `409 Conflict` / `422 Unprocessable Entity`:** `422` отдаёт `Pydantic` на ошибку схемы, а `409` — бизнес-конфликт состояния.\n\nСтатические маршруты вроде `/users/me` всегда регистрируют раньше параметрических `/users/{user_id}`, иначе `me` перехватится как `user_id`.\n\nПараллели с `Django/DRF`: `Serializer` → `Pydantic v2`, `ViewSet` → `APIRouter` + сервисы, `Permissions` → `Depends`, `Django ORM` → `SQLAlchemy 2.0`, `Django Migrations` → `Alembic`.\n\n❌ Подход Junior: отдаёт `400`/`500` на доменные конфликты, путает `401` с `403` и регистрирует `/users/{id}` выше `/users/me`.\n✅ Подход Senior: чётко разводит `422`/`409`/`401`/`403`, держит роутеры тонкими и следит за порядком маршрутов.",
        "syncNoteIds": [
          "К-067",
          "К-076",
          "К-091",
          "К-092"
        ],
        "steps": [
          {
            "ref": "К-067",
            "steps": [
              0,
              1,
              3,
              5
            ],
            "stripJvs": true,
            "beadGroup": "REST API: проектирование ресурсов и статус-коды"
          },
          {
            "ref": "К-076",
            "steps": [
              0,
              2
            ],
            "stripJvs": true,
            "beadGroup": "REST API: проектирование ресурсов и статус-коды"
          },
          {
            "ref": "К-092",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-091",
            "steps": [
              0,
              1
            ],
            "stripJvs": true
          },
          {
            "title": "Порядок маршрутов (/users/me), заголовки Location и карта DRF → FastAPI",
            "html": "<h4>Порядок маршрутов (/users/me), заголовки Location и карта DRF → FastAPI</h4>\n<p><strong>Две частые ловушки маршрутизации:</strong> 1) статический путь <code>/users/me</code> регистрируют <em>раньше</em> параметрического <code>/users/{user_id}</code>, иначе <code>me</code> перехватится как параметр; 2) при версионировании <code>/api/v1</code> маршруты <code>GET /items/{id}</code> и <code>GET /items/{item_id}</code> структурно конфликтуют (один шаблон сегментов).</p><p>В REST при создании ресурса (<code>POST</code>) возвращают <code>201 Created</code> с заголовком <code>Location: /items/{id}</code>; при удалении — <code>204 No Content</code>; <code>400</code> — битый запрос, <code>401</code> — не аутентифицирован, <code>403</code> — нет прав, <code>404</code> — не найден, <code>409</code> — бизнес-конфликт (дубль/нет мест), <code>422</code> — ошибка схемы Pydantic.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from fastapi import APIRouter, FastAPI\n\nusers = APIRouter(\n    prefix='/users',\n    tags=['users'],\n)\n\n# Статический путь строго выше {id}!\n@users.get('/me')\nasync def read_me():\n    return {'me': True}\n\n@users.get('/{user_id}')\nasync def read_user(user_id: int):\n    return {'id': user_id}\n\napp = FastAPI()\napp.include_router(\n    users, prefix='/api/v1'\n)</code></pre></div><table><tr><th>Django / DRF</th><th>Аналог в FastAPI-стеке</th></tr><tr><td><code>Serializer</code></td><td><code>Pydantic v2 BaseModel</code></td></tr><tr><td><code>ViewSet</code> + <code>urls.py</code></td><td><code>APIRouter</code> + <code>services</code></td></tr><tr><td><code>Permissions</code> / <code>request.user</code></td><td><code>Depends(...)</code></td></tr><tr><td><code>Django ORM</code> + <code>Migrations</code></td><td><code>SQLAlchemy 2.0</code> + <code>Alembic</code></td></tr></table><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Доменные конфликты отдают <code>400</code>/<code>500</code>, <code>401</code> путается с <code>403</code>, маршрут <code>/users/{id}</code> перехватывает <code>/users/me</code>, а SQL лежит прямо в роутерах.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Коды <code>201</code>, <code>204</code>, <code>401</code>, <code>403</code>, <code>404</code>, <code>409</code> и <code>422</code> разведены по смыслу.</li><li>Роутеры остаются тонкими через <code>APIRouter</code> + сервисный слой с правильным порядком путей.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "JWT (Access + Refresh, ротация jti) и RBAC через Depends",
        "detail": "JWT состоит из `header.payload.signature` в `base64url` (`payload` не зашифрован — секреты туда не кладут). Подпись проверяют через `hmac.compare_digest` вместе с сроком `exp`.\n\nДля безопасного logout и защиты от кражи используют короткий `access`-токен (15–30 мин) и `refresh`-токен с ротацией: каждый `refresh` хранит `jti` и `family_id` в `Redis`/БД. Повторное использование уже погашенного `refresh` (reuse detection) отзывает всю семью токенов.\n\n```python\ndef require_roles(*allowed_roles: str):\n    def checker(user=Depends(get_current_user)):\n        if user.role not in allowed_roles:\n            raise HTTPException(status_code=403)\n        return user\n    return checker\n```\n\n❌ Подход Junior: сравнивает подпись через `==`, кладёт секреты в `payload` и отдаёт `401` вместо `403` при нехватке роли.\n✅ Подход Senior: проверяет подпись через `hmac.compare_digest`, реализует ротацию refresh с `jti`/`family_id` и RBAC через фабрику `Depends`.",
        "syncNoteIds": [
          "К-098",
          "К-102"
        ],
        "steps": [
          {
            "ref": "К-098",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-102",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "title": "Подпись HS256 (base64url + hmac.compare_digest), ротация и фабрика RBAC",
            "html": "<h4>Подпись HS256 (base64url + hmac.compare_digest), ротация и фабрика RBAC</h4>\n<p>Внутреннее устройство JWT <code>HS256</code>: <code>header</code> и <code>payload</code> кодируются в URL-safe Base64 без хвостовых <code>=</code> (при декодировании padding восстанавливается кратно 4). Подпись вычисляется через <code>hmac.new(secret, signing_input, hashlib.sha256)</code>, а при верификации сравнивается <strong>строго через <code>hmac.compare_digest</code></strong> (защита от timing-атаки) с проверкой срока <code>exp &gt;= now</code>.</p><p>При ротации <code>refresh</code>-токенов каждому логину присваивается <code>family_id</code> и активный <code>jti</code>. Если приходит уже погашенный <code>jti</code> (<em>reuse detection</em> — признак кражи токена), отзывается вся семья <code>family_id</code>.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>import hmac\nfrom fastapi import Depends, HTTPException\n\ndef verify_sig(a: str, b: str) -&gt; bool:\n    return hmac.compare_digest(a, b)\n\ndef require_roles(*roles: str):\n    def checker(\n        user=Depends(get_current_user),\n    ):\n        if user['role'] not in roles:\n            raise HTTPException(\n                status_code=403,\n                detail='Forbidden',\n            )\n        return user\n    return checker</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Подпись проверяется через <code>==</code> (уязвимость по времени), секреты попадают в payload JWT, забыт <code>exp</code>, а при нехватке роли отдаётся <code>401</code> вместо <code>403</code>.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Подпись сверяется через <code>hmac.compare_digest</code> вместе с проверкой <code>exp</code>.</li><li>Refresh-токены ротируются по <code>jti</code> / <code>family_id</code>, а RBAC-зависимость отдаёт <code>403</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Защита внешних HTTP API: таймауты, ретраи и Idempotency-Key",
        "detail": "При исходящих вызовах к внешним API (оплата, SMS, уведомления) обязательны четыре правила:\n- **Явные таймауты** на соединение и чтение (`httpx.Timeout`).\n- **Никаких открытых транзакций БД** на время сетевого запроса — иначе тормоза внешнего шлюза исчерпают пул соединений `PostgreSQL`.\n- **Ретраи с Exponential Backoff и Full Jitter** только на временные статусы (`429`, `502`, `503`, `504`).\n- **`Idempotency-Key`** для мутирующих запросов (`POST /payments`), чтобы повтор после таймаута не создал дубль списания.\n\n```python\nRETRY_CODES = {429, 502, 503, 504}\n\ndef calc_delay(base: float, step: int) -> float:\n    return random.uniform(0, base * (2 ** (step - 1)))\n```\n\n❌ Подход Junior: вызывает внешний `POST` внутри транзакции БД без таймаутов и ретраит даже `400`.\n✅ Подход Senior: выносит сетевой вызов из транзакции, задаёт таймауты, повторяет только временные статусы с Full Jitter и защищает операции `Idempotency-Key`.",
        "syncNoteIds": [
          "К-224",
          "К-231"
        ],
        "steps": [
          {
            "ref": "К-224",
            "steps": [
              0,
              1,
              2,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "ref": "К-231",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "title": "Четыре правила исходящего HTTP: таймауты, без транзакции БД, Full Jitter и идемпотентность",
            "html": "<h4>Четыре правила исходящего HTTP: таймауты, без транзакции БД, Full Jitter и идемпотентность</h4>\n<p>При обращениях к платёжным шлюзам, SMS и CRM соблюдайте четыре обязательных правила:</p><ol><li><strong>Явные таймауты</strong> (<code>connect</code> и <code>read</code> через <code>httpx.Timeout</code>).</li><li><strong>Никаких открытых транзакций БД</strong> во время сетевого вызова — иначе тормоза внешнего шлюза мгновенно забьют пул соединений PostgreSQL.</li><li><strong>Ретраи с Exponential Backoff и Full Jitter</strong> строго на временные статусы <code>{429, 502, 503, 504}</code> (ошибки <code>400</code>/<code>401</code>/<code>422</code> не повторяют).</li><li><strong><code>Idempotency-Key</code></strong> для мутирующих запросов (<code>POST /payments</code>), чтобы повтор после таймаута вернул сохранённый результат без двойного списания.</li></ol><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>import asyncio\nimport random\n\nRETRY_CODES = {429, 502, 503, 504}\n\ndef full_jitter(base: float, step: int):\n    cap = base * (2 ** (step - 1))\n    return random.uniform(0, cap)\n\nasync def call_safe(req_fn, tries=4):\n    for step in range(1, tries + 1):\n        status, body = await req_fn()\n        if status not in RETRY_CODES:\n            return status, body\n        if step &lt; tries:\n            delay = full_jitter(0.1, step)\n            await asyncio.sleep(delay)\n    return status, body</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Транзакция БД остаётся открытой на время внешнего <code>POST</code> в эквайринг — пул соединений быстро исчерпывается.</li><li>Нет таймаутов, а ретраи гоняются даже на <code>400</code> без <code>Idempotency-Key</code>.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Внешние HTTP-вызовы вынесены за пределы транзакции БД и всегда имеют таймауты.</li><li>Повторяются только <code>429</code> / <code>502</code> / <code>503</code> / <code>504</code> с Full Jitter, а от двойных списаний защищает <code>Idempotency-Key</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Middleware vs Depends, CORS, Lifespan и Graceful Shutdown",
        "detail": "Не смешивайте сквозную инфраструктуру и точечные зависимости маршрутов:\n- **`Middleware`:** работает как «луковица» (вход `A → B`, выход `B → A` в порядке LIFO) вокруг **всех** маршрутов — подходит для `request_id`, замера latency и `CORS`.\n- **`Depends`:** подключается точечно, попадает в OpenAPI и легко подменяется через `dependency_overrides` — подходит для БД, JWT и RBAC.\n- **`lifespan` и Graceful Shutdown:** `@asynccontextmanager` до `yield` поднимает пулы `SQLAlchemy`/`Redis`, а при `SIGTERM` сервер перестаёт принимать новые запросы, дожидается завершения активных (draining) и в `finally` закрывает пулы.\n\n```python\n@asynccontextmanager\nasync def lifespan(app: FastAPI):\n    await init_db_pool()\n    try:\n        yield\n    finally:\n        await close_db_pool()\n```\n\n❌ Подход Junior: кладёт авторизацию и БД в глобальный `Middleware` и обрывает активные запросы при рестарте контейнера.\n✅ Подход Senior: держит `CORS`/`request_id` в `Middleware`, БД и права в `Depends`, а пулы и graceful shutdown — в `lifespan`.",
        "syncNoteIds": [
          "К-104",
          "К-200",
          "К-227"
        ],
        "steps": [
          {
            "ref": "К-227",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-104",
            "steps": [
              0,
              1,
              2,
              4
            ],
            "stripJvs": true
          },
          {
            "ref": "К-200",
            "steps": [
              0,
              3
            ],
            "stripJvs": true
          },
          {
            "title": "CORS-заголовки, порядок «луковицы» Middleware и дренирование запросов",
            "html": "<h4>CORS-заголовки, порядок «луковицы» Middleware и дренирование запросов</h4>\n<p><strong>Middleware</strong> оборачивает все маршруты (вход <code>A → B</code>, выход <code>B → A</code> в порядке LIFO) — держите там <code>request_id</code>, метрики и <code>CORS</code>. <strong>Depends</strong> подключается точечно, попадает в OpenAPI и подменяется через <code>dependency_overrides</code> — держите там БД, JWT и RBAC.</p><p>При обработке <code>CORS</code> проверяйте <code>Origin</code> по белому списку (не <code>*</code> с credentials), отдавайте <code>Access-Control-Allow-Origin</code>, а для preflight-запроса <code>OPTIONS</code> добавляйте <code>Access-Control-Allow-Methods</code> и <code>Access-Control-Allow-Headers</code>. При <code>SIGTERM</code> сервер переходит в режим остановки (новые запросы отклоняются, активные дорабатывают — <em>draining</em>), а <code>lifespan</code> в <code>finally</code> закрывает пулы БД/Redis:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from contextlib import asynccontextmanager\n\n@asynccontextmanager\nasync def lifespan(app):\n    await init_pools()\n    try:\n        yield\n    finally:\n        await close_pools()</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Авторизация и БД зашиты в глобальный Middleware — ломаются <code>/health</code> и моки в тестах, а при рестарте обрываются живые запросы.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>CORS и <code>X-Request-ID</code> живут в Middleware, а БД и RBAC — в <code>Depends</code>.</li><li>Пулы <code>PostgreSQL</code> / <code>Redis</code> и мягкое завершение запросов настроены через <code>lifespan</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "BackgroundTasks vs Celery и Nginx + Uvicorn в продакшене",
        "detail": "- **`BackgroundTasks`:** выполняется в том же процессе `Uvicorn` сразу после отправки HTTP-ответа — годится для лёгкого аудита или письма, но задачи теряются при рестарте процесса и не имеют ретраев.\n- **`Celery` + `Redis`/брокер:** нужен для критичных или тяжёлых задач (биллинг, PDF, массовые рассылки), где важны сохранность в очереди, ретраи и отдельные воркеры.\n- **`Nginx` + `Uvicorn`:** `Nginx` стоит перед `Uvicorn` как reverse proxy — терминирует `HTTPS/TLS`, отдаёт статику, буферизует медленных клиентов и балансирует нагрузку на несколько воркеров.\n\n❌ Подход Junior: отправляет критичные списания в `BackgroundTasks` и выставляет `Uvicorn` напрямую на порт 80.\n✅ Подход Senior: выносит критичный фон в `Celery` с ретраями и ставит `Nginx` перед `Uvicorn`.",
        "syncNoteIds": [
          "К-073",
          "К-203",
          "К-204",
          "К-215"
        ],
        "steps": [
          {
            "ref": "К-227",
            "steps": [
              3
            ],
            "stripJvs": true,
            "beadGroup": "Фоновые задачи: BackgroundTasks и очереди (Celery)"
          },
          {
            "ref": "К-204",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true,
            "beadGroup": "Фоновые задачи: BackgroundTasks и очереди (Celery)"
          },
          {
            "ref": "К-073",
            "steps": [
              2,
              3
            ],
            "stripJvs": true,
            "beadGroup": "Продакшен-контур: WSGI/ASGI и Nginx Reverse Proxy"
          },
          {
            "ref": "К-203",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true,
            "beadGroup": "Продакшен-контур: WSGI/ASGI и Nginx Reverse Proxy"
          },
          {
            "title": "Эндпоинт с BackgroundTasks и граница перехода на Celery",
            "html": "<h4>Эндпоинт с BackgroundTasks и граница перехода на Celery</h4>\n<p><code>BackgroundTasks</code> запускает функцию в том же процессе <code>Uvicorn</code> сразу после отправки HTTP-ответа: это удобно для лёгкого аудита или письма, но задачи <strong>теряются при рестарте процесса</strong> и не имеют ретраев. Биллинг, PDF и тяжёлый CPU выносят в <code>Celery</code> + брокер.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from fastapi import (\n    BackgroundTasks, FastAPI,\n)\n\napp = FastAPI()\nsent: list[tuple[str, str]] = []\n\ndef send_email(email: str, msg: str):\n    sent.append((email, msg))\n\n@app.post('/users/', status_code=202)\ndef create_user(\n    email: str,\n    bg: BackgroundTasks,\n):\n    bg.add_task(\n        send_email, email, 'Welcome!'\n    )\n    return {'queued': True}</code></pre></div><p>Перед <code>Uvicorn</code> в продакшене всегда ставят <code>Nginx</code> как reverse proxy: он терминирует <code>TLS/HTTPS</code>, отдаёт статику, буферизует медленных клиентов и балансирует запросы по воркерам.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Списания счетов и платежи уходят в <code>BackgroundTasks</code> и теряются при рестарте процесса, а <code>Uvicorn</code> торчит напрямую на 80 порту.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>В <code>BackgroundTasks</code> остаётся только лёгкий некритичный фон.</li><li>Биллинг и рассылки вынесены в <code>Celery</code>, а перед <code>Uvicorn</code> стоит <code>Nginx</code>.</li></ul></div></div>"
          }
        ]
      }
    ],
    "checklist": [
      "Не вызываете блокирующий I/O внутри async def (используете def или asyncio.to_thread)",
      "Разделяете Pydantic v2 схемы входа и ответа (response_model) и пишете Depends с yield",
      "Понимаете JWT, ретраи внешних HTTP API, Middleware/lifespan, BackgroundTasks vs Celery и Nginx"
    ]
  },
  {
    "id": "sqlalchemy_alembic",
    "stepNum": 5,
    "title": "SQLAlchemy 2.0 и Alembic",
    "subtitle": "Стиль 2.0 (select/Mapped) · N+1 · Unit of Work · Alembic и Keyset",
    "shortTitle": "5. SQLAlchemy & Alembic",
    "icon": "🧱",
    "duration": "60 мин",
    "goal": "Писать запросы в стиле 2.0 (select/scalars), устранять N+1 через `joinedload`/selectinload, управлять flush/commit, вести миграции Alembic и применять Keyset-пагинацию.",
    "cheatsheet": [
      {
        "title": "SQLAlchemy 2.0: Mapped, select и scalars",
        "detail": "В стиле 2.0 вместо устаревшего `session.query(Model)` используют конструктор `select(...)`, единый для sync и async. Модели типизируются через `Mapped[T]` и `mapped_column()`.\n\n```python\nclass Author(Base):\n    __tablename__ = 'authors'\n    id: Mapped[int] = mapped_column(\n        primary_key=True\n    )\n    name: Mapped[str] = mapped_column(\n        String(100)\n    )\n\nstmt = select(Author).where(\n    Author.id >= min_id\n)\nauthors = session.scalars(stmt).all()\n```\n\n`execute(stmt)` возвращает кортежи `Row`, а `scalars(stmt)` сразу отдаёт ORM-объекты.\n\nБазовый класс наследуют от `DeclarativeBase`, внешние ключи задают через `mapped_column(ForeignKey('authors.id'))`, а двусторонние связи — через `relationship(back_populates=...)`.\n\n❌ Подход Junior: смешивает legacy `session.query()` с асинхронным кодом и путает `execute()` со `scalars()`.\n✅ Подход Senior: описывает схемы через `Mapped`/`mapped_column` и строит запросы через `select()` + `scalars()`.",
        "syncNoteIds": [
          "К-144"
        ],
        "steps": [
          {
            "ref": "К-144",
            "steps": [
              0,
              6
            ],
            "stripJvs": true
          },
          {
            "title": "Отличия SQLAlchemy 2.0 от legacy 1.x и методы execute / scalars / scalar",
            "html": "<h4>Отличия SQLAlchemy 2.0 от legacy 1.x и методы execute / scalars / scalar</h4>\n<p>В стиле 2.0 отказались от устаревшего <code>session.query(Model)</code> — в <code>AsyncSession</code> этого метода вообще нет. Все запросы строятся явными конструкторами <code>select()</code>, <code>update()</code> и <code>delete()</code>, едиными для синхронного и асинхронного движка.</p><table><tr><th>Операция</th><th>Legacy 1.x (устарело)</th><th>SQLAlchemy 2.0 (стандарт)</th></tr><tr><td>Модели</td><td><code>Column(Integer)</code> без типов</td><td><code>id: Mapped[int] = mapped_column(...)</code></td></tr><tr><td>Выборка списка</td><td><code>session.query(User).all()</code></td><td><code>session.scalars(select(User)).all()</code></td></tr><tr><td>Одна запись</td><td><code>.filter_by(...).first()</code></td><td><code>session.scalar(select(User).where(...))</code></td></tr><tr><td>Результат <code>execute</code></td><td>Сразу ORM-объекты</td><td>Кортежи <code>Row</code> (удобно для агрегатов и пар колонок)</td></tr></table><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from sqlalchemy import select\n\nstmt = (\n    select(User)\n    .where(User.email == email)\n)\nuser = await session.scalar(stmt)\n\n# Список ORM-объектов (не Row!)\nusers = (\n    await session.scalars(select(User))\n).all()</code></pre></div>"
          },
          {
            "title": "Связи ForeignKey и relationship(back_populates=...) в стиле 2.0",
            "html": "<h4>Связи ForeignKey и relationship(back_populates=...) в стиле 2.0</h4>\n<p>Базовый класс моделей наследуют от <code>DeclarativeBase</code>, внешние ключи объявляют через <code>mapped_column(ForeignKey('authors.id'))</code>, а двусторонние связи — через <code>relationship(back_populates=...)</code> (без устаревшего <code>backref</code>):</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from sqlalchemy import ForeignKey\nfrom sqlalchemy.orm import (\n    DeclarativeBase, Mapped,\n    mapped_column, relationship,\n)\n\nclass Base(DeclarativeBase):\n    pass\n\nclass Author(Base):\n    __tablename__ = 'authors'\n    id: Mapped[int] = mapped_column(\n        primary_key=True\n    )\n    name: Mapped[str]\n    books: Mapped[list['Book']] = (\n        relationship(\n            back_populates='author'\n        )\n    )\n\nclass Book(Base):\n    __tablename__ = 'books'\n    id: Mapped[int] = mapped_column(\n        primary_key=True\n    )\n    author_id: Mapped[int] = mapped_column(\n        ForeignKey('authors.id')\n    )\n    author: Mapped[Author] = relationship(\n        back_populates='books'\n    )</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>В <code>AsyncSession</code> вызывается устаревший <code>session.query()</code>, связи пишутся через <code>backref</code>, а <code>execute()</code> путается со <code>scalars()</code>.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Модели описаны через <code>DeclarativeBase</code>, <code>Mapped</code> и явный <code>back_populates</code>.</li><li>Запросы строятся через <code>select()</code> с чётким выбором <code>scalars()</code> или <code>scalar()</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Устранение N+1: joinedload vs selectinload",
        "detail": "В `AsyncSession` ленивая подгрузка запрещена (падает с `MissingGreenlet`), поэтому связи загружают явно:\n- **`joinedload`:** один `LEFT OUTER JOIN` — оптимален для `many-to-one`, но для `one-to-many` раздувает строки и искажает `LIMIT`.\n- **`selectinload`:** второй запрос `WHERE id IN (...)` — лучший выбор для коллекций `one-to-many`.\n\n```python\nstmt = select(Author).options(\n    selectinload(Author.books)\n)\n```\n\n❌ Подход Junior: вешает `joinedload` на `one-to-many` с `.limit(20)` или ловит `MissingGreenlet` на ленивом чтении.\n✅ Подход Senior: применяет `selectinload` для коллекций и `joinedload` для одиночных связей.",
        "syncNoteIds": [
          "К-144"
        ],
        "steps": [
          {
            "ref": "К-088",
            "steps": [
              0
            ],
            "stripJvs": true
          },
          {
            "ref": "К-144",
            "steps": [
              4,
              5
            ],
            "stripJvs": true
          },
          {
            "title": "MissingGreenlet, выбор joinedload vs selectinload и ловушка .limit()",
            "html": "<h4>MissingGreenlet, выбор joinedload vs selectinload и ловушка .limit()</h4>\n<p>В <code>AsyncSession</code> неявная ленивая подгрузка запрещена: обращение к незагруженной связи <code>author.books</code> мгновенно падает с <code>MissingGreenlet</code>. Связи всегда подгружают явно через <code>.options(...)</code>:</p><table><tr><th>Стратегия</th><th>Генерируемый SQL</th><th>Когда выбирать</th></tr><tr><td><code>joinedload</code></td><td>Один запрос с <code>LEFT OUTER JOIN</code></td><td><code>many-to-one</code> / <code>one-to-one</code> (у записи один родитель)</td></tr><tr><td><code>selectinload</code></td><td>Два запроса: <code>SELECT</code> + <code>WHERE fk IN (...)</code></td><td>Коллекции <code>one-to-many</code> / <code>many-to-many</code> (не умножает строки и не ломает <code>LIMIT</code>)</td></tr></table><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from sqlalchemy import select\nfrom sqlalchemy.orm import selectinload\n\ndef get_authors_with_books(\n    session, min_id: int = 1\n):\n    stmt = (\n        select(Author)\n        .where(Author.id &gt;= min_id)\n        .options(\n            selectinload(Author.books)\n        )\n    )\n    return list(\n        session.scalars(stmt).all()\n    )</code></pre></div><p><strong>Ловушка <code>joinedload</code> на коллекциях:</strong> <code>LEFT OUTER JOIN</code> размножает строки родителя по числу детей, из-за чего требуется <code>.unique()</code> и ломается <code>.limit(20)</code> по родителю.</p><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li><code>joinedload</code> на коллекции коллекции one-to-many с <code>.limit(20)</code> режет число записей из-за дублирования строк в JOIN.</li><li>Ленивое чтение связи в <code>AsyncSession</code> падает с <code>MissingGreenlet</code>.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Для коллекций (one-to-many / M2M) применяется <code>selectinload</code> — лимит и пагинация остаются точными.</li><li><code>joinedload</code> используется только для одиночных связей вроде many-to-one.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Жизненный цикл сессии: add, flush, commit и DetachedInstanceError",
        "detail": "`session.add(obj)` переводит объект в `pending`; `flush()` отправляет `INSERT` внутри транзакции и получает `obj.id` без фиксации; `commit()` фиксирует транзакцию. При ошибке `rollback()` откатывает всё и очищает pending-буфер.\n\nВ `AsyncSession` ставят `expire_on_commit=False`, иначе чтение атрибута после `commit()`/`close()` приведёт к `MissingGreenlet` или `DetachedInstanceError`. Одну `AsyncSession` нельзя делить между корутинами в `asyncio.gather()`.\n\nДля объединения нескольких репозиториев под одной транзакцией используют паттерн **Unit of Work** (контекстный менеджер): `__enter__` открывает сессию и инициализирует репозитории, а `__exit__` делает `commit()` при успехе, `rollback()` при исключении и `close()` в любом случае.\n\n❌ Подход Junior: путает `flush()` с `commit()` и передаёт общую `AsyncSession` в `asyncio.gather()`.\n✅ Подход Senior: получает PK через `flush()`, включает `expire_on_commit=False` и открывает отдельную сессию на корутину.",
        "syncNoteIds": [
          "К-166",
          "К-228"
        ],
        "steps": [
          {
            "ref": "К-144",
            "steps": [
              1,
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "ref": "К-166",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-228",
            "steps": [
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "title": "AsyncSession (expire_on_commit=False), Repository (ABC) и Unit of Work",
            "html": "<h4>AsyncSession (expire_on_commit=False), Repository (ABC) и Unit of Work</h4>\n<p><strong>Два правила <code>AsyncSession</code>:</strong> 1) всегда ставьте <code>expire_on_commit=False</code>, иначе после <code>await session.commit()</code> чтение поля при сериализации Pydantic попытается сделать синхронный запрос и упадёт с <code>MissingGreenlet</code> / <code>DetachedInstanceError</code>; 2) <strong>никогда не делите одну <code>AsyncSession</code></strong> между корутинами в <code>asyncio.gather()</code> — сессия не coroutine-safe (держит одно соединение и <code>identity map</code>) и падает с <code>InvalidRequestError</code>. Каждая параллельная задача открывает свою сессию из <code>async_sessionmaker</code>.</p><p>Для изоляции ORM от сервисов и объединения нескольких репозиториев под одной транзакцией используют связку <strong>Repository (<code>abc.ABC</code>) + Unit of Work</strong>:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from abc import ABC, abstractmethod\n\nclass IUserRepository(ABC):\n    @abstractmethod\n    def get_by_id(self, uid: int):\n        pass\n\n    @abstractmethod\n    def save(self, user) -&gt; None:\n        pass\n\nclass UnitOfWork:\n    def __init__(self, session_factory):\n        self.factory = session_factory\n\n    def __enter__(self):\n        self.session = self.factory()\n        self.users = UserRepo(self.session)\n        return self\n\n    def __exit__(self, exc_t, exc_v, tb):\n        if exc_t is None:\n            self.session.commit()\n        else:\n            self.session.rollback()\n        self.session.close()\n        return False</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li><code>flush()</code> путается с <code>commit()</code>, ORM-модель после коммита без <code>expire_on_commit=False</code> падает при чтении полей, а одна <code>AsyncSession</code> делится между корутинами в <code>asyncio.gather()</code>.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Первичный ключ получается через <code>flush()</code>, а в конфиге включён <code>expire_on_commit=False</code>.</li><li>У каждой корутины своя сессия, а репозитории объединены в Unit of Work.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Alembic: autogenerate, downgrade и expand-and-contract",
        "detail": "Всегда проверяйте сгенерированную ревизию (`alembic revision --autogenerate`) и симметричный `downgrade()` глазами: автогенерация путает переименование с `drop+add`, пропускает `server_default` у `NOT NULL`, изменения `ENUM` и условия partial-индексов.\n\nДля несовместимых изменений без простоя применяют **expand-and-contract**: добавить nullable-колонки → писать в оба места → выполнить батчевый backfill → переключить чтение → отдельным релизом удалить старую колонку.\n\nВ `upgrade()` и `downgrade()` операции идут строго в обратном порядке (`op.add_column` + `op.create_index` → в `downgrade()` сначала `op.drop_index`, затем `op.drop_column`).\n\nВ живом PostgreSQL опасные DDL-операции берут тяжёлые блокировки или ломают старый код: `CREATE INDEX` без `CONCURRENTLY` блокирует запись, `FOREIGN KEY` без `NOT VALID` сканирует всю таблицу под блокировкой, `ADD COLUMN ... NOT NULL` без `DEFAULT` падает на непустой таблице, `ALTER COLUMN ... TYPE` переписывает таблицу под блокировкой, а `RENAME COLUMN` ломает старые инстансы (требует expand-and-contract).\n\n❌ Подход Junior: выкатывает `autogenerate` не глядя и ломает старые инстансы приложения удалением колонки за один релиз.\n✅ Подход Senior: аудирует `upgrade()`/`downgrade()`, ловит ловушки автогенерации и применяет `expand-and-contract`.",
        "syncNoteIds": [
          "К-127",
          "К-145",
          "К-146"
        ],
        "steps": [
          {
            "ref": "К-127",
            "steps": [
              3,
              4
            ],
            "stripJvs": true,
            "beadGroup": "DDL и эволюция схемы базы данных"
          },
          {
            "ref": "К-145",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true,
            "beadGroup": "DDL и эволюция схемы базы данных"
          },
          {
            "ref": "К-146",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "title": "Анатомия upgrade/downgrade, слепые зоны autogenerate и аудит опасных DDL",
            "html": "<h4>Анатомия upgrade/downgrade, слепые зоны autogenerate и аудит опасных DDL</h4>\n<p>Рабочий цикл: правка модели → <code>alembic revision --autogenerate -m '...'</code> → ручной аудит <code>upgrade()</code> и симметричного <code>downgrade()</code> (в строго обратном порядке) → <code>alembic upgrade head</code> (откат: <code>alembic downgrade -1</code>).</p><p><strong>Что <code>--autogenerate</code> не ловит или портит:</strong> переименование колонок/таблиц (делает <code>drop + add</code> с потерей данных), миграции данных (<code>UPDATE</code>), правки PostgreSQL <code>ENUM</code>, <code>server_default</code> у <code>NOT NULL</code>, триггеры, <code>view</code> и условия partial-индексов.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>from alembic import op\nimport sqlalchemy as sa\n\ndef upgrade() -&gt; None:\n    op.add_column(\n        'users',\n        sa.Column(\n            'is_verified', sa.Boolean(),\n            server_default='false',\n            nullable=False,\n        ),\n    )\n    op.create_index(\n        'idx_users_verified',\n        'users', ['is_verified'],\n    )\n\ndef downgrade() -&gt; None:\n    op.drop_index(\n        'idx_users_verified', 'users'\n    )\n    op.drop_column('users', 'is_verified')</code></pre></div><table><tr><th>Опасный DDL в живом PostgreSQL</th><th>Безопасная замена (Zero-Downtime)</th></tr><tr><td><code>CREATE INDEX</code></td><td><code>CREATE INDEX CONCURRENTLY</code> (без блокировки записи)</td></tr><tr><td><code>ADD FOREIGN KEY</code></td><td><code>NOT VALID</code> → отдельным шагом <code>VALIDATE CONSTRAINT</code></td></tr><tr><td><code>ADD COLUMN ... NOT NULL</code></td><td>Указать <code>DEFAULT</code> или <code>nullable=True → backfill → SET NOT NULL</code></td></tr><tr><td><code>ALTER COLUMN TYPE</code> / <code>RENAME</code></td><td>Паттерн <strong>expand-and-contract</strong> (новая колонка → двойная запись → backfill → переключение → удаление старой)</td></tr></table><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Миграция после <code>--autogenerate</code> уходит в прод без проверки, а переименование или удаление колонки за один релиз ломает работающий API.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li><code>upgrade</code> и <code>downgrade</code> всегда вычитываются вручную с учётом слепых зон <code>autogenerate</code>.</li><li>Опасные DDL проверяются на блокировки, а ломающие изменения проходят через <code>expand-and-contract</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Keyset-пагинация вместо глубокого OFFSET",
        "detail": "Глубокий `OFFSET 100000` работает за `O(N)` (БД читает и отбрасывает все предыдущие строки) и даёт дубли при новых вставках. **Keyset-пагинация** фильтрует по композитному курсору `(created_at, id)` за `O(log N)` и запрашивает `limit + 1` строк для расчёта `has_more`:\n\n```sql\nSELECT id, created_at, title\nFROM events\nWHERE created_at < :ts\n   OR (created_at = :ts AND id < :id)\nORDER BY created_at DESC, id DESC\nLIMIT :limit_plus_one;\n```\n\n❌ Подход Junior: пагинирует большие ленты через `OFFSET` + `COUNT(*)`.\n✅ Подход Senior: использует Keyset-курсор по индексу `(created_at, id)` с `limit + 1`.",
        "syncNoteIds": [
          "К-225"
        ],
        "steps": [
          {
            "ref": "К-225",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-124",
            "steps": [
              6
            ],
            "stripJvs": true
          },
          {
            "title": "SQLAlchemy offset/limit против Keyset-курсора (created_at, id) с limit + 1",
            "html": "<h4>SQLAlchemy offset/limit против Keyset-курсора (created_at, id) с limit + 1</h4>\n<p>Для небольших админских списков в SQLAlchemy 2.0 применяют <code>.order_by(Model.id).limit(page_size).offset((page - 1) * page_size)</code>. Но на больших лентах <code>OFFSET 100000</code> деградирует до <code>O(N)</code> и даёт дубли при новых вставках.</p><p><strong>Keyset-пагинация</strong> работает за <code>O(log N)</code> по составному индексу <code>(created_at DESC, id DESC)</code>. <strong>Критическая ловушка:</strong> курсор только по <code>created_at</code> без вторичного уникального <code>id</code> потеряет строки с одинаковым timestamp. Для флага <code>has_more</code> без дорогого <code>COUNT(*)</code> всегда запрашивают <code>limit + 1</code> строк:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>def fetch_keyset_page(\n    conn, limit: int,\n    cursor: tuple[str, int] | None = None,\n) -&gt; dict:\n    if cursor is None:\n        sql = (\n            'SELECT id, created_at, title '\n            'FROM events '\n            'ORDER BY created_at DESC, '\n            'id DESC LIMIT ?'\n        )\n        params = (limit + 1,)\n    else:\n        ts, last_id = cursor\n        sql = (\n            'SELECT id, created_at, title '\n            'FROM events '\n            'WHERE created_at &lt; ? '\n            'OR (created_at = ? AND id &lt; ?) '\n            'ORDER BY created_at DESC, '\n            'id DESC LIMIT ?'\n        )\n        params = (ts, ts, last_id, limit + 1)\n    cur = conn.execute(sql, params)\n    rows = cur.fetchall()\n    return {\n        'items': rows[:limit],\n        'has_more': len(rows) &gt; limit,\n    }</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Большое лента листается через <code>OFFSET</code> + <code>COUNT(*)</code> — на глубоких страницах база сканирует тысячи лишних строк.</li><li>Курсор только по <code>created_at</code> без <code>id</code> теряет или дублирует записи с одинаковым временем.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Работает Keyset-курсор по паре <code>(created_at, id)</code> поверх составного индекса.</li><li>Приём <code>limit + 1</code> сразу даёт флаг <code>has_more</code> без отдельного <code>COUNT(*)</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Диагностика медленного API в продакшене",
        "detail": "Тормоза эндпоинта диагностируют системно по слоям: логи и метрики (p95, разделение времени Python vs БД vs внешние HTTP) → счётчик SQL-запросов на поиск N+1 → `EXPLAIN (ANALYZE, BUFFERS)` для медленных запросов → `pg_stat_activity`, блокировки и исчерпание пула соединений.\n\n❌ Подход Junior: гадает на кофейной гуще и добавляет индексы или кэш вслепую.\n✅ Подход Senior: локализует узкое место по замерам, числу SQL и плану запроса до любых правок.",
        "syncNoteIds": [
          "К-235"
        ],
        "steps": [
          {
            "ref": "К-235",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-213",
            "steps": [
              2
            ],
            "stripJvs": true
          },
          {
            "ref": "К-229",
            "steps": [
              0
            ],
            "stripJvs": true
          },
          {
            "title": "Четырёхшаговый алгоритм расследования тормозов (2–4 с вместо 50 мс)",
            "html": "<h4>Четырёхшаговый алгоритм расследования тормозов (2–4 с вместо 50 мс)</h4>\n<p>Если эндпоинт в продакшене начал отвечать 2–4 секунды вместо 50 мс, никогда не добавляйте кэш или индексы вслепую — локализуйте слой задержки по чёткому алгоритму:</p><ol><li><strong>Логи и метрики (<code>p95</code>, <code>X-Request-ID</code>):</strong> отделить время Python-сериализации/CPU, внешних HTTP-вызовов и базы данных.</li><li><strong>Счётчик SQL на 1 HTTP-запрос:</strong> проверить логи SQLAlchemy/Django на проблему <code>N+1</code>.</li><li><strong>Медленные запросы (<code>pg_stat_statements</code>):</strong> взять топ запросов по <code>total_exec_time</code> / <code>mean_exec_time</code> и снять <code>EXPLAIN (ANALYZE, BUFFERS)</code>.</li><li><strong>Блокировки и пул (<code>pg_stat_activity</code>):</strong> найти зависшие <code>idle in transaction</code>, ожидания локов (<code>wait_event</code>) и исчерпание пула соединений.</li></ol><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">sql</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>-- Топ тяжёлых запросов в PostgreSQL\nSELECT query, calls, mean_exec_time\nFROM pg_stat_statements\nORDER BY total_exec_time DESC\nLIMIT 5;\n\n-- Висящие транзакции и ожидания локов\nSELECT pid, state, wait_event, query\nFROM pg_stat_activity\nWHERE state &lt;&gt; 'idle';</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Узкое место угадывается на глаз — в проект сразу прикручивается Redis-кэш или случайные индексы без замеров.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Диагностика идёт по шагам: метрики <code>p95</code> по слоям → число SQL-запросов (<code>N+1</code>) → <code>pg_stat_statements</code> + <code>EXPLAIN</code> → <code>pg_stat_activity</code> и пул.</li></ul></div></div>"
          }
        ]
      }
    ],
    "checklist": [
      "Уверенно пишете модели SQLAlchemy 2.0 и устраняете N+1 через selectinload/joinedload",
      "Различаете add, flush, commit, expire_on_commit=False и запрет шаринга AsyncSession",
      "Проверяете слепые зоны Alembic autogenerate, expand-and-contract и Keyset-пагинацию"
    ]
  },
  {
    "id": "pytest_docker_git",
    "stepNum": 6,
    "title": "pytest, Docker и Git",
    "subtitle": "Фикстуры и dependency_overrides · слои Dockerfile · Compose · Git",
    "shortTitle": "6. pytest, Docker & Git",
    "icon": "🐳",
    "duration": "50 мин",
    "goal": "Настраивать фикстуры и изоляцию тестов FastAPI, оптимизировать слои `Dockerfile`, настраивать Docker Compose healthcheck и безопасно работать с историей Git.",
    "cheatsheet": [
      {
        "title": "Pytest: scope фикстур, yield и dependency_overrides",
        "detail": "Фикстуры `pytest` поддерживают `scope` (`function`, `class`, `module`, `session`) и гарантированную очистку после `yield` (откат транзакции БД и закрытие соединения).\n\n```python\n@pytest.fixture\ndef db_conn():\n    conn = FakeDBConnection()\n    yield conn\n    conn.rollback()\n    conn.close()\n```\n\nВ FastAPI зависимости подменяют через `app.dependency_overrides[get_db] = override_db` с обязательным `app.dependency_overrides.clear()` в `finally`, чтобы подмена не протекла в соседние тесты.\n\n❌ Подход Junior: тестирует поверх реальной БД без отката и забывает очищать `dependency_overrides`.\n✅ Подход Senior: изолирует каждый тест откатом транзакции в `yield`-фикстуре и чистит `dependency_overrides` в `finally`.",
        "syncNoteIds": [
          "К-206",
          "К-226"
        ],
        "steps": [
          {
            "ref": "К-206",
            "steps": [
              0,
              1
            ],
            "stripJvs": true
          },
          {
            "ref": "К-223",
            "steps": [
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "ref": "К-226",
            "steps": [
              0,
              1,
              2,
              3
            ],
            "stripJvs": true
          },
          {
            "title": "Пять scope, conftest.py, ROLLBACK и очистка dependency_overrides",
            "html": "<h4>Пять scope, conftest.py, ROLLBACK и очистка dependency_overrides</h4>\n<p>У фикстур <code>pytest</code> ровно <strong>пять уровней <code>scope</code></strong>: <code>function</code> (по умолчанию, на каждый тест), <code>class</code>, <code>module</code>, <code>package</code> и <code>session</code> (один раз на прогон). Изменяемую сессию БД без отката нельзя класть в <code>scope='session'</code> — тесты начнут ломать друг друга.</p><p>Изоляция тестов в чистом CI строится на трёх опорах: дефолтные тестовые переменные в <code>conftest.py</code> (без локального <code>.env</code>), откат транзакции (<code>ROLLBACK</code> / <code>SAVEPOINT</code>) после <code>yield</code> и подмена зависимостей FastAPI с обязательным <code>clear()</code> в <code>finally</code>:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>import pytest\nfrom fastapi.testclient import TestClient\n\n@pytest.fixture\ndef db_conn():\n    conn = FakeDBConnection()\n    yield conn\n    conn.rollback()\n    conn.close()\n\ndef test_me():\n    app.dependency_overrides[\n        get_current_user\n    ] = lambda: {'id': 1, 'role': 'admin'}\n    try:\n        with TestClient(app) as client:\n            r = client.get('/me')\n        assert r.status_code == 200\n    finally:\n        app.dependency_overrides.clear()</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li>Общая БД в <code>scope=session</code> без отката заставляет тесты влиять друг на друга.</li><li>Прогон падает без локального <code>.env</code>, а забытый <code>dependency_overrides.clear()</code> протекает в соседние тесты.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Каждый тест изолирован откатом транзакции в <code>yield</code>-фикстуре.</li><li>Безопасные дефолты заданы в <code>conftest.py</code>, а <code>dependency_overrides</code> чистятся в <code>finally</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Параметризация, monkeypatch, AsyncMock и pytest.raises",
        "detail": "Граничные случаи проверяют через `@pytest.mark.parametrize`, ожидаемые ошибки — через `with pytest.raises(ValueError, match=...)`, а переменные окружения подменяют через `monkeypatch.setenv(...)` (с автоматическим откатом после теста).\n\n```python\n@pytest.mark.parametrize(\n    'val,expected',\n    [('', False), ('admin', True)],\n)\ndef test_login(val, expected):\n    ok = len(val) >= 4 and val.isalpha()\n    assert ok == expected\n```\n\nВнешние асинхронные клиенты изолируют через `AsyncMock`, чтобы тесты не ходили в сеть.\n\nПередавайте `AsyncMock(spec=GatewayClass)`, чтобы тест падал при опечатке в имени метода, и проверяйте вызов через `assert_awaited_once_with(...)`.\n\nПри использовании `unittest.mock.patch` цель всегда указывают **по месту использования**, а не определения, и проверяют вызов через `assert_called_once_with(...)`.\n\n❌ Подход Junior: правит `os.environ` вручную и проверяет ошибки через `try/except` без гарантии выброса.\n✅ Подход Senior: комбинирует `parametrize`, `monkeypatch`, `AsyncMock` и `pytest.raises(..., match=...)`.",
        "syncNoteIds": [
          "К-207",
          "К-223"
        ],
        "steps": [
          {
            "ref": "К-223",
            "steps": [
              1,
              4,
              5,
              6
            ],
            "stripJvs": true
          },
          {
            "ref": "К-207",
            "steps": [
              1,
              3,
              4
            ],
            "stripJvs": true
          },
          {
            "title": "Четыре инструмента тестовой изоляции в одном справочнике",
            "html": "<h4>Четыре инструмента тестовой изоляции в одном справочнике</h4>\n<p>Разделяйте инструменты по задаче: <code>@pytest.mark.parametrize</code> — таблица граничных случаев без копипасты; <code>pytest.raises(Err, match=...)</code> — проверка типа и сообщения ошибки (никогда не заменяйте на ручной <code>try/except</code>); <code>monkeypatch.setenv</code> — временная подмена окружения с авто-откатом; <code>unittest.mock.patch</code> — строго <strong>по месту использования</strong>; <code>AsyncMock(spec=...)</code> — изоляция async-клиентов с защитой от опечаток в имени метода:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">python</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>import pytest\nfrom unittest.mock import (\n    AsyncMock, patch,\n)\n\n@pytest.mark.parametrize(\n    'val,ok',\n    [('', False), ('admin', True)],\n)\ndef test_name(val, ok):\n    res = len(val) &gt;= 4 and val.isalpha()\n    assert res == ok\n\ndef test_zero():\n    with pytest.raises(\n        ValueError, match='ноль'\n    ):\n        divide_safe(10, 0)\n\ndef test_env(monkeypatch):\n    monkeypatch.setenv('API_HOST', 'h')\n    assert 'h' in get_api_dsn()\n\n# AsyncMock с контролем сигнатуры\ngw = AsyncMock(spec=PaymentGateway)\ngw.charge.return_value = {'ok': True}\n# gw.charge.assert_awaited_once_with(...)</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li><code>os.environ</code> правится вручную и протекает между тестами, ошибки проверяются через <code>try/except</code>, а мок ставится по месту определения и без <code>spec=</code>.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Границы покрыты <code>parametrize</code>, ошибки проверяются через <code>pytest.raises(match=...)</code>, а окружение изолировано <code>monkeypatch</code>.</li><li><code>patch</code> ставится по месту использования вместе с <code>AsyncMock(spec=...)</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Dockerfile и Docker Compose: кэш слоёв и healthcheck",
        "detail": "В `Dockerfile` сначала копируют и устанавливают зависимости (`--no-cache-dir`), и только потом копируют код — тогда правки Python не инвалидируют слой пакетов. Контейнер запускают от непривилегированного пользователя (`USER appuser`).\n\n```dockerfile\nFROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir \\\n    -r requirements.txt\nCOPY . .\nUSER appuser\n```\n\nВ `docker-compose.yml` для PostgreSQL задают `healthcheck` (`pg_isready`) + `depends_on: condition: service_healthy`, именованные `volumes` и привязку портов БД к `127.0.0.1`.\n\nВ production применяют **multi-stage сборку**: этап `FROM python:3.12-slim AS builder` собирает зависимости (например, экспорт из Poetry), а финальный образ копирует только артефакты через `COPY --from=builder`, открывает порт (`EXPOSE 8000`) и запускает сервер через `CMD`.\n\n❌ Подход Junior: копирует весь проект до `pip install`, запускает процесс от `root` и не добавляет `healthcheck`.\n✅ Подход Senior: разделяет слои (или multi-stage), запускает от `appuser` и ждёт `service_healthy` через `pg_isready`.",
        "syncNoteIds": [
          "К-181",
          "К-186",
          "К-187",
          "К-189",
          "К-190"
        ],
        "steps": [
          {
            "ref": "К-181",
            "steps": [
              0,
              1
            ],
            "stripJvs": true,
            "beadGroup": "Образы, контекст сборки и Multi-stage Dockerfile"
          },
          {
            "ref": "К-186",
            "steps": [
              1,
              2
            ],
            "stripJvs": true,
            "beadGroup": "Образы, контекст сборки и Multi-stage Dockerfile"
          },
          {
            "ref": "К-187",
            "steps": [
              0,
              1,
              2
            ],
            "stripJvs": true,
            "beadGroup": "Образы, контекст сборки и Multi-stage Dockerfile"
          },
          {
            "ref": "К-189",
            "steps": [
              2
            ],
            "stripJvs": true,
            "beadGroup": "Сети контейнеров и хранение данных (Volumes)"
          },
          {
            "ref": "К-190",
            "steps": [
              0,
              1
            ],
            "stripJvs": true,
            "beadGroup": "Сети контейнеров и хранение данных (Volumes)"
          },
          {
            "ref": "К-191",
            "steps": [
              4
            ],
            "stripJvs": true
          },
          {
            "title": "Эталонный Multi-stage Dockerfile и healthcheck в docker-compose.yml",
            "html": "<h4>Эталонный Multi-stage Dockerfile и healthcheck в docker-compose.yml</h4>\n<p>В <code>Dockerfile</code> зависимости всегда копируют и ставят <strong>до</strong> <code>COPY . .</code>, добавляют <code>.dockerignore</code> (<code>.git</code>, <code>.venv</code>, <code>__pycache__</code>), собирают через <code>multi-stage</code> (<code>AS builder</code> → <code>COPY --from=builder</code>) и запускают процесс от непривилегированного <code>USER appuser</code>.</p><p>В <code>docker-compose.yml</code> простое <code>depends_on: [db]</code> ждёт только старта контейнера, но не готовности БД — обязательно добавляйте <code>healthcheck</code> (<code>pg_isready</code>, <code>redis-cli ping</code>) + <code>condition: service_healthy</code>, именованные <code>volumes</code> и привязку портов к <code>127.0.0.1</code>:</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">dockerfile</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>FROM python:3.12-slim AS builder\nWORKDIR /build\nCOPY requirements.txt .\nRUN pip install --prefix=/install \\\n    --no-cache-dir -r requirements.txt\n\nFROM python:3.12-slim\nWORKDIR /app\nCOPY --from=builder /install /usr/local\nCOPY . .\nUSER appuser\nEXPOSE 8000\nCMD ['uvicorn', 'app.main:app']</code></pre></div><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">yaml</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>postgres:\n  image: postgres:16-alpine\n  ports:\n    - '127.0.0.1:5432:5432'\n  healthcheck:\n    test: ['CMD-SHELL', 'pg_isready -U u']\n    interval: 5s\n    timeout: 5s\n    retries: 5</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li><code>COPY . .</code> до <code>pip install</code> ломает кэш слоёв Docker при каждой правке кода.</li><li>Контейнер работает от <code>root</code>, а <code>depends_on: [db]</code> не ждёт готовности БД.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li>Сборка опирается на <code>multi-stage</code>, <code>.dockerignore</code> и непривилегированного <code>USER appuser</code>.</li><li>Зависимости ждут <code>service_healthy</code> по <code>healthcheck</code>, данные лежат в volumes, а порты закрыты на <code>127.0.0.1</code>.</li></ul></div></div>"
          }
        ]
      },
      {
        "title": "Git в команде (merge, rebase, revert) и базовый CI (GitHub Actions)",
        "detail": "При слиянии веток Git выбирает одну из трёх стратегий по графу коммитов (DAG): `UP_TO_DATE` (коммиты уже в целевой ветке), `FAST_FORWARD` (линейный сдвиг указателя) или `THREE_WAY` (создание merge-коммита с двумя родителями).\n\n`git rebase` выстраивает линейную историю, переписывая хэши коммитов — его применяют только в локальной ветке и никогда в общем `main`. Ошибки в опубликованных ветках откатывают исключительно через `git revert <hash>`.\n\nВ базовом CI (`GitHub Actions`) на каждый `push` и `pull_request` автоматически гоняют линтер (`ruff`) и `pytest`, чтобы не вливать сломанный код в `main`:\n\n```yaml\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: pip install -r requirements.txt\n      - run: ruff check . && pytest -q\n```\n\n❌ Подход Junior: делает `rebase` на общем `main` и пушит с `--force`.\n✅ Подход Senior: оставляет `rebase`/`reset` для локальной ветки, а в `main` откатывает ошибки через `git revert`.",
        "syncNoteIds": [
          "К-171",
          "К-176",
          "К-192",
          "К-196"
        ],
        "steps": [
          {
            "ref": "К-171",
            "steps": [
              0,
              1,
              2,
              3
            ],
            "stripJvs": true,
            "beadGroup": "Git в команде: зоны данных, merge и rebase"
          },
          {
            "ref": "К-176",
            "steps": [
              2,
              3
            ],
            "stripJvs": true,
            "beadGroup": "Git в команде: зоны данных, merge и rebase"
          },
          {
            "ref": "К-192",
            "steps": [
              0,
              2
            ],
            "stripJvs": true,
            "beadGroup": "CI/CD и конфиги GitHub Actions"
          },
          {
            "ref": "К-196",
            "steps": [
              0,
              1
            ],
            "stripJvs": true,
            "beadGroup": "CI/CD и конфиги GitHub Actions"
          },
          {
            "title": "Стратегии слияния по DAG коммитов и боевой workflow GitHub Actions",
            "html": "<h4>Стратегии слияния по DAG коммитов и боевой workflow GitHub Actions</h4>\n<p>В команде работают через короткие ветки от <code>main</code> (например, <code>feat/order-lock</code>). При <code>git merge</code> Git анализирует достижимость в графе коммитов (DAG) и выбирает одну из трёх стратегий:</p><ul><li><strong><code>UP_TO_DATE</code>:</strong> <code>source_head</code> совпадает с <code>target_head</code> или уже является его предком — вливать нечего.</li><li><strong><code>FAST_FORWARD</code>:</strong> <code>target_head</code> является предком <code>source_head</code> — указатель просто сдвигается вперёд без merge-коммита.</li><li><strong><code>THREE_WAY</code>:</strong> ветки разошлись от общего предка — создаётся merge-коммит с двумя родителями.</li></ul><p>Золотое правило: <code>git rebase</code> и <code>reset --hard</code> допустимы только в локальной личной ветке; ошибку в опубликованном <code>main</code> отменяют исключительно через <code>git revert &lt;hash&gt;</code>.</p><div class=\"snippet-wrap\"><div class=\"code-run-bar\"><span class=\"code-lang-tag\">yaml</span><button type=\"button\" class=\"btn-copy-code\" data-copy-code=\"1\" title=\"Скопировать код\">Копировать</button></div><pre><code>name: CI\non:\n  push:\n    branches: [main]\n  pull_request:\n    branches: [main]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: '3.12'\n      - run: pip install -r requirements.txt\n      - run: ruff check . &amp;&amp; pytest -q</code></pre></div><div class=\"jvs-grid\"><div class=\"jvs-box jvs-box--jr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--jr\" aria-hidden=\"true\">✕</span>Подход Junior</span><ul class=\"jvs-list\"><li><code>rebase</code> и <code>push --force</code> в общий <code>main</code> переписывают историю всей команды, а код вливается без автоматических проверок CI.</li></ul></div><div class=\"jvs-box jvs-box--sr\"><span class=\"jvs-title\"><span class=\"jvs-icon jvs-icon--sr\" aria-hidden=\"true\">✓</span>Подход Senior</span><ul class=\"jvs-list\"><li><code>UP_TO_DATE</code>, fast-forward и 3-way merge чётко разведены, а <code>rebase</code> используется только в локальной ветке.</li><li>Откат в <code>main</code> идёт через <code>git revert</code>, а перед мержем в GitHub Actions проходят <code>ruff</code> и <code>pytest</code>.</li></ul></div></div>"
          }
        ]
      }
    ],
    "checklist": [
      "Тесты проходят изолированно (yield, dependency_overrides.clear, monkeypatch, parametrize, AsyncMock)",
      "В Dockerfile кэшируются зависимости и задан non-root USER, а в Compose — healthcheck",
      "Понимаете стратегии merge (FF / 3-way), границы git rebase и откат через git revert"
    ]
  }
];

const TECH_INTERVIEW_CARDS = [
  {
    "id": "ti-pd-1",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "q": "Как кратко и структурированно описать архитектуру вашего основного backend-проекта за 60 секунд?",
    "answer": "Идите сверху вниз по пути запроса:\n1) Клиент и REST API — валидация входа и коды ответов;\n2) Сервисный слой — бизнес-правила и оркестрация;\n3) Хранилище — реляционная БД с индексами, кэш для горячих чтений и фоновые задачи для тяжёлых операций;\n4) Инфраструктура — упаковка в Docker Compose и покрытие тестами.",
    "trap": "Интервьюер проверяет, видите ли вы границы ответственности слоёв, или просто перечисляете модные названия библиотек без понимания потока данных.",
    "syncCardKeys": [
      "Ф-289:0",
      "Ф-289:1"
    ]
  },
  {
    "id": "ti-pd-2",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "q": "Вы называете в проекте метрики ускорения (число SQL-запросов, миллисекунды, p95). Как доказать, что это честные замеры?",
    "answer": "Назовите конкретные условия эксперимента: объём данных (сколько строк в таблицах), инструмент замера (логирование SQL, profiling/middleware, нагрузочный прогон), сравнение медианы и p95 до/после и то, что именно изменилось в плане запроса или кэше.",
    "trap": "Ловушка — сказать «ускорил в 10 раз» без знания объёма выборки, разницы между cold/warm cache и отличия локального теста от продакшена.",
    "syncCardKeys": [
      "Ф-289:2",
      "Ф-289:3",
      "Ф-111:10"
    ]
  },
  {
    "id": "ti-pd-3",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "q": "Какие базовые меры безопасности вы проверяете в репозитории и Docker-конфигурации перед показом кода?",
    "answer": "Отсутствие секретов и `.env` в истории Git, выключенный `DEBUG` в прод-конфиге, отсутствие `print()`/логов с паролями и токенами, закрытие портов БД/кэша через `127.0.0.1` вместо `0.0.0.0`, хеширование паролей и проверка прав доступа на уровне владельца ресурса.",
    "trap": "Частая ошибка джунов — закоммитить `SECRET_KEY` или оставить открытый наружу порт PostgreSQL/Redis в `docker-compose.yml`.",
    "syncCardKeys": [
      "Ф-287:2",
      "Ф-287:5",
      "Ф-185:8"
    ]
  },
  {
    "id": "ti-pd-4",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "q": "Почему вы выбрали именно этот стек в проекте и какие у него ограничения при росте нагрузки?",
    "answer": "Объясните выбор через требования задачи: быстрая разработка CRUD и админки (Django) или строгие контракты и асинхронный I/O (FastAPI). Честно назовите узкие места: например, синхронный воркер, один инстанс БД или отсутствие горизонтального шардирования — и как бы вы их снимали (индексы, кэш, очереди, read-реплики).",
    "trap": "Ответ «потому что все так пишут» или «это самый быстрый фреймворк» сразу показывает отсутствие инженерного мышления.",
    "syncCardKeys": [
      "Ф-289:4",
      "Ф-289:5",
      "Ф-288:3"
    ]
  },
  {
    "id": "ti-pd-5",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "q": "Если часть пет-проекта или инструментов вы делали с помощью ИИ-ассистентов, как честно защищать такой проект на техсобесе?",
    "answer": "Говорите прямо: что именно вы проектировали и писали руками, а где использовали ИИ как ускоритель рутины (шаблоны, UI, генерация заготовок), при этом вы сами проверяли архитектуру, запускали тесты и можете объяснить ключевые модули кода.",
    "trap": "Попытка выдать чужой или полностью сгенерированный код за полностью ручной мгновенно вскрывается на первом уточняющем вопросе по файлу.",
    "syncCardKeys": [
      "Ф-288:3",
      "Ф-288:4"
    ]
  },
  {
    "id": "ti-pd-6",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "q": "Как спокойно отвечать, если интервьюер находит расхождение или амбициозную формулировку в резюме (покрытие, опыт, CI/CD)?",
    "answer": "Не уходите в глухую оборону и не придумывайте детали на ходу. Спокойно уточните реальный масштаб: где использовался локальный деплой/контейнеры вместо сложного CI, какой именно процент модулей покрыт тестами и какие задачи вы готовы сразу закрывать под код-ревью.",
    "trap": "Смотрят на инженерную честность и адекватность под давлением: спокойное признание границ опыта ценится выше, чем попытка выкрутиться.",
    "syncCardKeys": [
      "Ф-288:2",
      "Ф-291:1"
    ]
  },
  {
    "id": "ti-pd-7",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "q": "Как обеспечить воспроизводимость автотестов в чистом окружении (CI) без локального `.env` и живых внешних сервисов?",
    "answer": "Задавать безопасные тестовые настройки по умолчанию в `conftest.py` или фабрике конфигурации, переключать кэш и очереди на in-memory/eager-режим, а внешние HTTP API изолировать через моки (`respx`, `AsyncMock`, `monkeypatch`).",
    "trap": "Держать тесты завязанными на ручной `.env`, локальный Redis или живую БД — такой проект не проходит проверку в CI.",
    "syncCardKeys": [
      "Ф-287:11",
      "Ф-209:0"
    ]
  },
  {
    "id": "ti-pd-8",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "q": "Какие компромиссы появляются при добавлении кэша (Redis) ради ускорения эндпоинтов и как вы решаете инвалидацию?",
    "answer": "Главный компромисс — устаревшие данные после записи и риск cache stampede при сбросе горячего ключа. Используют связку `TTL` + явный сброс ключа или версионирование префикса при `UPDATE`/`DELETE`, а в замерах честно разделяют cold и warm cache.",
    "trap": "Показать ускорение на прогретом кэше без объяснения, как пользователь увидит свежие данные сразу после редактирования.",
    "syncCardKeys": [
      "Ф-275:1",
      "Ф-275:2",
      "Ф-217:10"
    ]
  },
  {
    "id": "ti-pd-9",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "syncCardKeys": [
      "Ф-175:0",
      "Ф-175:6",
      "Ф-175:10",
      "Ф-175:11"
    ],
    "q": "В чём суть принципа `Separation of Concerns` в слоистом бэкенде и почему «толстые контроллеры» убивают тестируемость и поддержку?",
    "answer": "Три слоя с чёткими границами:\n• **Presentation (Router/View)** — парсит HTTP/DTO, вызывает сервис и маппит доменные ошибки в статус-коды.\n• **Business (Service)** — бизнес-правила, оркестрация и границы транзакции (ничего не знает про HTTP).\n• **Data (Repository/ORM)** — запросы к БД и кэшу.\n\nКогда SQL и бизнес-правила свалены прямо в контроллер, логику невозможно переиспользовать из Celery/CLI и приходится тестировать только медленными HTTP-тестами.",
    "trap": "Думать, что разделение слоёв — это просто «раскидать код по разным файлам», оставив `HTTPException` внутри сервисов и `session.commit()` внутри репозиториев."
  },
  {
    "id": "ti-pd-10",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "syncCardKeys": [
      "Ф-275:1",
      "Ф-275:2"
    ],
    "q": "Как работает паттерн `Cache-Aside` и почему при обновлении записи в БД надёжнее удалить ключ (`DEL`) в Redis, чем перезаписывать его новым значением?",
    "answer": "В **Cache-Aside** приложение сначала читает Redis; при промахе (`cache miss`) читает БД, кладёт результат в Redis с `TTL` и отдаёт клиенту.\n\nПри записи надёжнее обновлять БД и делать **`DEL key`** (инвалидация), чем `SET key new_val`: при двух параллельных обновлениях `SET` может прийти в Redis не по порядку и навечно закрепить в кэше устаревшие данные (race condition), а `DEL` заставит следующее чтение взять свежую версию из БД.",
    "trap": "Класть данные в Redis без `TTL` — любая пропущенная инвалидация оставит протухший кэш навсегда и забьёт память Redis."
  },
  {
    "id": "ti-pd-11",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "syncCardKeys": [
      "Ф-275:3",
      "Ф-275:4",
      "Ф-275:5",
      "Ф-275:9"
    ],
    "q": "Что такое `Cache Stampede` (эффект стада) и какими способами от него защищают БД (`TTL Jitter`, singleflight/lock, `Negative Caching`)?",
    "answer": "Когда у горячего ключа истекает `TTL`, сотни параллельных запросов одновременно получают `cache miss` и бьют тяжёлым SQL-запросом в PostgreSQL, кладя БД.\n\nЗащита:\n1) **TTL Jitter** (`ttl + random.randint(0, 60)`) — разносит протухание ключей во времени.\n2) **Mutex / Distributed Lock** — только один воркер пересчитывает кэш, остальные ждут или получают старое значение.\n3) **Negative Caching** — короткий кэш «не найдено» защищает БД от шквала запросов по несуществующим ID.",
    "trap": "Ставить всем ключам каталога одинаковый жёсткий `TTL=3600` при прогреве кэша — через ровно час вся база получит одновременный удар."
  },
  {
    "id": "ti-pd-12",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "syncCardKeys": [
      "Ф-275:6",
      "Ф-275:7",
      "Ф-275:8"
    ],
    "q": "Как в Redis атомарно захватить распределённую блокировку (`SET ... NX PX`) и почему нельзя снимать её обычным `DEL`?",
    "answer": "```text\nSET lock:job:42 <uuid> NX PX 10000\n```\n`NX` ставит ключ только если его нет, `PX` задаёт автосброс TTL на случай падения воркера (одной атомарной командой).\n\nЕсли воркер А завис дольше `TTL`, блокировку уже захватил воркер Б. Когда А проснётся и вызовет обычный `DEL lock:job:42`, он **удалит чужой лок Б**. Безопасное снятие делается атомарным **Lua-скриптом**: проверить `GET key == my_uuid` и только тогда выполнить `DEL`.",
    "trap": "Делать `SETNX` и `EXPIRE` двумя отдельными командами — падение между ними оставит вечную блокировку в Redis."
  },
  {
    "id": "ti-pd-13",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "syncCardKeys": [
      "Ф-287:2",
      "Ф-287:3",
      "Ф-287:4",
      "Ф-197:10"
    ],
    "q": "Файл `.env` с ключами случайно попал в Git и ушёл в удалённый репозиторий. Каков правильный порядок действий и почему обычного `git rm` недостаточно?",
    "answer": "Удаление в новом коммите **не убирает секрет из истории Git** — любой посмотрит его через `git log -p`, а боты сканируют публичный GitHub за секунды.\n\nПравильный порядок:\n1) **Немедленно отозвать и перевыпустить (ротировать)** все утёкшие ключи/пароли.\n2) Убрать файл из индекса `git rm --cached .env` и добавить в `.gitignore`.\n3) Вычистить историю через `git filter-repo` (или BFG) и обновить удалённую ветку.",
    "trap": "Сначала тратить час на чистку истории Git вместо немедленной ротации скомпрометированных секретов."
  },
  {
    "id": "ti-pd-14",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "syncCardKeys": [
      "Ф-287:5",
      "Ф-287:8",
      "Ф-185:1"
    ],
    "q": "Почему нельзя передавать пароли через `ARG` / `ENV` в `Dockerfile`, и какую роль играют `.env.example` и `pre-commit`?",
    "answer": "Значения `ARG` и `ENV` навсегда впекаются в слои образа и легко читаются командами `docker history` и `docker inspect` любым, у кого есть доступ к реестру.\n\nСекреты передают строго **в рантайме** (`--env-file`, Docker/K8s secrets, Vault) или при сборке через BuildKit `--mount=type=secret`. В Git коммитят только шаблон `.env.example` с заглушками, а `pre-commit` хуки (gitleaks/detect-secrets, ruff) не дают секрету попасть даже в локальный коммит.",
    "trap": "Надеяться, что `ARG SECRET=...` исчезает после сборки образа — он остаётся в метаданных истории слоёв."
  },
  {
    "id": "ti-pd-15",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "syncCardKeys": [
      "Ф-279:0",
      "Ф-279:1",
      "Ф-279:2",
      "Ф-185:2"
    ],
    "q": "В чём 3-й принцип `12-Factor App`, зачем валидировать конфиг через `pydantic-settings` и какую проблему решает тип `SecretStr`?",
    "answer": "3-й принцип `12-Factor App`: конфигурация строго отделена от кода и читается из переменных окружения — один и тот же Docker-образ без пересборки катится в dev, stage и prod.\n\n`pydantic-settings` (`BaseSettings`) даёт **Fail-Fast**: при отсутствии обязательной переменной или неверном типе сервис упадёт сразу при старте, а не в 3 ночи на первом платеже. `SecretStr` маскирует пароли (`**********`) при печати в логи и трейсбеки.",
    "trap": "Читать конфиг разбросанными `os.getenv(...)` с молчаливым дефолтом `None` — ошибка проявится только в рантайме на редкой ветке кода."
  },
  {
    "id": "ti-pd-16",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "syncCardKeys": [
      "Ф-282:1",
      "Ф-282:3",
      "Ф-289:5"
    ],
    "q": "Как аргументировать выбор `FastAPI` vs `Django + DRF`, и почему для нового проекта модульный монолит почти всегда лучше микросервисов?",
    "answer": "• **Django + DRF** («батарейки в комплекте»): админка, ORM, миграции, auth из коробки — идеален для быстрых контент-/CRM-продуктов с богатой админкой.\n• **FastAPI**: нативный `async`/ASGI, высокая скорость на I/O, строгая типизация Pydantic v2, автогенерация OpenAPI и лёгкий стек под API-сервисы.\n• **Модульный монолит**: одна БД с ACID-транзакциями, простой деплой и рефакторинг; микросервисы окупаются только при росте команды и независимых профилях нагрузки.",
    "trap": "Отвечать «выбрал FastAPI/микросервисы, потому что это модно» вместо аргументации через задачи продукта, размер команды и компромиссы."
  },
  {
    "id": "ti-pd-17",
    "stageId": "project_defense",
    "stageLabel": "1. Защита проектов",
    "syncCardKeys": [
      "Ф-289:6",
      "Ф-289:8",
      "Ф-291:3",
      "Ф-291:4"
    ],
    "q": "Как отвечать на техсобесе на вопрос «что бы вы переделали в своём проекте сейчас» и что говорить, если не помнишь конкретную деталь?",
    "answer": "• На вопрос про рефакторинг называют **2–3 конкретных инженерных улучшения** (например: перейти на `Keyset`-пагинацию, добавить `outbox` для идемпотентности событий, вынести CI-тесты на реальный PostgreSQL) — это показывает рост и понимание компромиссов.\n• Если забыли узкий флаг или API — спокойно признать: «точный флаг не помню, но механика устроена так-то; в работе сверюсь с документацией за минуту».",
    "trap": "Отвечать «в проекте всё идеально» или начинать гадать наугад — техлид мгновенно видит нехватку инженерной честности."
  },
  {
    "id": "ti-py-1",
    "syncCardKeys": [
      "Ф-034:3"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Чем изменяемые типы в Python отличаются от неизменяемых, и почему опасно писать `def add_item(item, bucket=[])`?",
    "answer": "Неизменяемые типы (`int`, `str`, `tuple`) при модификации создают новый объект, а изменяемые (`list`, `dict`, `set`) меняются на месте. Значение по умолчанию вычисляется один раз при `def`, поэтому все вызовы без аргумента делят один общий список. Правильно ставить `None` и проверять `if bucket is None: bucket = []`.",
    "trap": "Проверять `if not bucket:` вместо `if bucket is None:` — переданный пустой список будет проигнорирован."
  },
  {
    "id": "ti-py-2",
    "syncCardKeys": [
      "Ф-068:1",
      "Ф-068:5"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "В чём разница между `==` и `is`, а также между поверхностной (`copy`) и глубокой (`deepcopy`) копией?",
    "answer": "`==` сравнивает значения (`__eq__`), а `is` — идентичность объектов в памяти (используйте `is` только для `None`). Поверхностная копия создаёт новый внешний контейнер с общими ссылками на вложенные объекты, а `copy.deepcopy` рекурсивно клонирует всю структуру.",
    "trap": "Сравнивать числа через `is` — кэширование малых целых `-5..256` в CPython скрывает баг до первых больших чисел."
  },
  {
    "id": "ti-py-3",
    "syncCardKeys": [
      "Ф-008:9"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Почему поиск в `dict` и `set` работает за `O(1)` против `O(n)` в `list`, и какие требования предъявляются к ключу словаря?",
    "answer": "`dict` и `set` построены на хеш-таблицах: хеш ключа напрямую даёт индекс слота за `O(1)`. Ключом может быть только хешируемый объект с неизменным `__hash__` и согласованным `__eq__`. Кортеж со списком внутри `(1, [2, 3])` нехешируем и бросит `TypeError`.",
    "trap": "Считать, что любой `tuple` годится в ключ `dict` без проверки хешируемости вложенных элементов."
  },
  {
    "id": "ti-py-3b",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Что такое коллизия в хеш-таблице, как работает метод цепочек (separate chaining) и почему нельзя инициализировать бакеты через `[[]] * size`?",
    "answer": "Коллизия возникает, когда два разных ключа дают один индекс бакета (`hash(key) % size`). В методе цепочек каждый бакет хранит список пар `(key, value)`: `put` обновляет существующий ключ или добавляет пару в конец, а `get` ищет ключ в бакете и при отсутствии бросает `KeyError(key)`. Бакеты создают через `[[] for _ in range(size)]`, так как `[[]] * size` копирует ссылку на один и тот же список во все слоты.",
    "trap": "Забыть обновление существующего ключа в `put` (создавая дубли в бакете) или вернуть `None` вместо `raise KeyError(key)` в `get`.",
    "syncCardKeys": [
      "Ф-135:5",
      "Ф-135:2"
    ]
  },
  {
    "id": "ti-py-4",
    "syncCardKeys": [
      "Ф-069:0"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Как в CPython освобождается память — зачем кроме подсчёта ссылок нужен ещё и циклический сборщик мусора (`gc`)?",
    "answer": "Основной механизм — подсчёт ссылок (`refcount`): как только счётчик падает до 0, память освобождается немедленно. Но при циклических ссылках (A ссылается на B, а B на A) счётчики не обнуляются — для их обнаружения и очистки работает поколенческий сборщик мусора `gc`.",
    "trap": "Путать порядок: `refcount` — основной и мгновенный механизм, а `gc` нужен именно для циклов ссылок."
  },
  {
    "id": "ti-py-5",
    "syncCardKeys": [
      "Ф-026:6",
      "Ф-029:6",
      "Ф-029:13"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Как работает декоратор в Python, зачем нужен `@functools.wraps` и в чём ловушка позднего связывания в замыканиях?",
    "answer": "Декоратор оборачивает функцию в `wrapper(*args, **kwargs)` и возвращает её результат; `@wraps(fn)` сохраняет `__name__`, `__doc__` и сигнатуру. В замыкании внутри цикла переменные читаются в момент вызова (late binding) — фиксируйте значение через аргумент по умолчанию.",
    "trap": "Забыть `return` внутри `wrapper`, из-за чего декорированная функция всегда возвращает `None`."
  },
  {
    "id": "ti-py-6",
    "syncCardKeys": [
      "Ф-236:2"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Чем генератор с `yield` отличается от функции, возвращающей список, и почему генераторы полезны в бэкенде?",
    "answer": "Функция со списком загружает весь результат в память сразу, а генератор с `yield` вычисляет элементы лениво по одному, удерживая расход RAM на уровне `O(1)` при потоковой обработке логов, CSV и больших выборок.",
    "trap": "Пытаться повторно пройти по уже исчерпанному генератору — второй цикл вернёт 0 элементов."
  },
  {
    "id": "ti-py-7",
    "syncCardKeys": [
      "Ф-039:3",
      "Ф-039:7"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Как работает протокол контекстного менеджера (`__enter__` / `__exit__` и `@contextmanager`) и что означает возврат `True` из `__exit__`?",
    "answer": "`__enter__` подготавливает и отдаёт ресурс, а `__exit__` гарантированно освобождает или откатывает его даже при ошибке (в `@contextmanager` очистку кладут в `finally` после `yield`). Возврат `True` из `__exit__` молча подавляет исключение, поэтому обычно возвращают `False`.",
    "trap": "Забыть `try ... finally` вокруг `yield` в `@contextmanager` — при ошибке очистка не выполнится."
  },
  {
    "id": "ti-py-8",
    "syncCardKeys": [
      "Ф-066:0",
      "Ф-066:8"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Почему свои ошибки наследуют от `Exception`, а не от `BaseException`, и чем опасен голый `except:`?",
    "answer": "От `BaseException` наследуются системные сигналы (`KeyboardInterrupt`, `SystemExit`). Голый `except:` или перехват `BaseException` перехватывают их и мешают остановке процесса. Доменные ошибки наследуют от `Exception` и ловят конкретно.",
    "trap": "Писать `except Exception: pass` без логирования, скрывая реальные баги и сбои."
  },
  {
    "id": "ti-py-9",
    "syncCardKeys": [
      "Ф-044:8"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "В чём разница между `@classmethod`, `@staticmethod` и `@property`, и как `super()` работает с `MRO` при множественном наследовании?",
    "answer": "`@classmethod` получает `cls` (альтернативные конструкторы), `@staticmethod` не привязан к классу/экземпляру, `@property` делает метод вычисляемым атрибутом. При множественном наследовании Python строит `MRO` по C3-линеаризации, и `super()` передаёт вызов следующему классу в цепочке без дублей.",
    "trap": "Вызывать `Base.__init__(self)` напрямую в миксинах вместо кооперативного `super().__init__(**kwargs)`."
  },
  {
    "id": "ti-py-10",
    "syncCardKeys": [
      "Ф-064:1",
      "Ф-064:3"
    ],
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Зачем в Python используют `@dataclass` с `frozen=True` и `slots=True`, и когда выбрать `dataclass`, а когда `Pydantic BaseModel`?",
    "answer": "`@dataclass` автоматически генерирует `__init__`, `__repr__` и `__eq__`; `frozen=True` делает объект неизменяемым и хешируемым, а `slots=True` экономит память. `Pydantic` применяют на внешней границе API для валидации JSON, а лёгкий `dataclass` — для внутренних DTO.",
    "trap": "Объявлять изменяемый дефолт `items: list = []` без `field(default_factory=list)`."
  },
  {
    "id": "ti-py-11",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "q": "Как объединить пересекающиеся интервалы (например, занятые слоты расписания) быстрее `O(N^2)` и какие краевые случаи проверить?",
    "answer": "Отсортировать интервалы по началу за `O(N log N)` и пройти один раз: если `start <= merged[-1][1]`, расширить правую границу через `max(merged[-1][1], end)`, иначе добавить новый интервал. Краевые случаи: пустой список, 1 интервал, полностью вложенный отрезок `[1, 10]` + `[2, 5]` и касание границ `[1, 3]` + `[3, 5]`.",
    "trap": "Перезаписать `merged[-1][1] = end` без `max(...)` — тогда вложенный интервал `[2, 5]` обрежет `[1, 10]` до `[1, 5]`.",
    "syncCardKeys": [
      "Ф-009:1"
    ]
  },
  {
    "id": "ti-py-12",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-034:4",
      "Ф-068:0"
    ],
    "q": "Почему `None` всегда проверяют через `is None` (а не `not x` или `== None`), и в чём ловушка `is` на числах и строках?",
    "answer": "`None` в Python — синглтон, поэтому `x is None` проверяет тождество указателя за `O(1)` и не ломается на переопределённом `__eq__`.\n\nКонструкция `if not x:` ошибочно отбрасывает валидные пустые значения `0`, `\"\"`, `[]` (например, `limit=0`). А оператор `is` на числах и строках обманчив: CPython кэширует малые целые (`-5..256`) и короткие строки-идентификаторы, поэтому `a is b` может случайно дать `True` на малых значениях и `False` на `1000`.",
    "trap": "Писать `if not bucket: bucket = []` вместо `if bucket is None:` — переданный вызывающим кодом пустой список `[]` молча подменится новым."
  },
  {
    "id": "ti-py-13",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-069:4",
      "Ф-069:8",
      "Ф-069:11"
    ],
    "q": "Как устроены три поколения сборщика мусора (`gc`) в CPython и почему `reference counting` не справляется с циклическими ссылками?",
    "answer": "При циклической ссылке (`a.ref = b; b.ref = a`) счётчик ссылок обоих объектов остаётся `>= 1` даже после удаления внешних переменных — `refcount` никогда не обнулит их.\n\nЦиклический `gc` отслеживает контейнерные объекты и делит их на **3 поколения (`0`, `1`, `2`)**: молодые объекты в поколении `0` проверяются часто, выжившие переводятся в `1` и `2` и сканируются всё реже (гипотеза поколений).",
    "trap": "Считать, что `del obj` немедленно освобождает память: `del` лишь удаляет имя и уменьшает `refcount` на 1, а при наличии других ссылок или цикла объект остаётся в памяти."
  },
  {
    "id": "ti-py-14",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-068:2",
      "Ф-068:8"
    ],
    "q": "Почему кортеж `([1, 2], 3)` нельзя положить ключом в `dict`, и почему присваивание `b = a` — это не копирование?",
    "answer": "Кортеж хэшируем только тогда, когда **все его элементы рекурсивно хэшируемы**: наличие `list` внутри делает хэш нестабильным и вызывает `TypeError: unhashable type: 'list'`.\n\nПрисваивание `b = a` просто создаёт вторую ссылку на тот же объект в памяти (`b is a`). Даже поверхностная копия `a.copy()` копирует только внешний контейнер, оставляя вложенные списки общими.",
    "trap": "Утверждать, что любой `tuple` неизменяем и хэшируем — ссылки внутри кортежа менять нельзя, но сам вложенный `list` мутировать можно."
  },
  {
    "id": "ti-py-15",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-135:0",
      "Ф-135:8",
      "Ф-135:10"
    ],
    "q": "Как CPython `dict` разрешает коллизии (`Open Addressing`), зачем нужен `load factor` и почему средняя сложность остаётся `O(1)`?",
    "answer": "В отличие от классического метода цепочек, CPython `dict` использует **открытую адресацию (Open Addressing)**: при коллизии индекс пробируется по псевдослучайной последовательности внутри компактного массива.\n\nКогда заполненность (`load factor`) доходит примерно до `2/3`, таблица расширяется и перехэшируется за `O(n)`. Поскольку расширение происходит в геометрической прогрессии, амортизированная стоимость вставки и поиска остаётся `O(1)`.",
    "trap": "Забыть контракт хэшируемости: если `a == b`, то `hash(a) == hash(b)` обязано выполняться (обратное не требуется — при равных хэшах выполняется проверка `==`)."
  },
  {
    "id": "ti-py-16",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-010:1",
      "Ф-015:0",
      "Ф-015:6",
      "Ф-015:10"
    ],
    "q": "Когда в бэкенд-коде выбирать `frozenset`, `collections.Counter` и `defaultdict` вместо обычных `set` и `dict`?",
    "answer": "• `frozenset` — неизменяемое хэшируемое множество; его можно класть в `set` и использовать ключом словаря или кэша (например, набор ролей/тегов).\n• `Counter` — подсчёт частот, топ элементов `most_common(k)` и арифметика мультимножеств за `O(n)`.\n• `defaultdict(list)` / `defaultdict(int)` — группировка и аккумуляция без проверок `if k not in d` и `KeyError`.",
    "trap": "Обращение `dd[missing]` в `defaultdict` молча **создаёт** запись с фабричным значением — при простом чтении это раздувает словарь (для чтения без создания используйте `dd.get(k)`)."
  },
  {
    "id": "ti-py-17",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-135:1",
      "Ф-015:10"
    ],
    "q": "Как решить `Two Sum` и группировку анаграмм за линейное время через `dict`, и какой ключ выбрать для анаграмм?",
    "answer": "```python\nseen = {}\nfor i, x in enumerate(nums):\n    need = target - x\n    if need in seen:\n        return [seen[need], i]\n    seen[x] = i\n```\nВ `Two Sum` храним `число -> индекс` и за один проход `O(N)` проверяем наличие `target - x`.\n\nДля группировки анаграмм используем `defaultdict(list)` с ключом `tuple(sorted(word))` (`O(N * K log K)`) или частотным кортежем из 26 счётчиков (`O(N * K)` для латиницы).",
    "trap": "В `Two Sum` проверять `target - x` после вставки текущего элемента — тогда `target = 6` ошибочно сматчит элемент `3` сам с собой."
  },
  {
    "id": "ti-py-18",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-025:0",
      "Ф-025:9",
      "Ф-025:11"
    ],
    "q": "Как CPython хранит переменные замыкания (`__closure__`, `cell`) и когда внутри вложенной функции нужен `nonlocal`?",
    "answer": "Когда вложенная функция ссылается на переменную из внешней области, CPython помещает её в объект-ячейку `cell`, ссылка на который лежит в кортеже `fn.__closure__`.\n\nЕсли вложенная функция лишь читает переменную — достаточно области видимости. Если нужно **переприсвоить** её (`count += 1`), без объявления `nonlocal count` Python посчитает `count` локальной и бросит `UnboundLocalError`.",
    "trap": "Путать `global` (ищет строго на уровне модуля) и `nonlocal` (ищет в ближайшей внешней функции-обёртке)."
  },
  {
    "id": "ti-py-19",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-029:0",
      "Ф-029:1",
      "Ф-029:5"
    ],
    "q": "Сколько уровней вложенности у параметризованного декоратора (`@retry(n=3)`), и в каком порядке оборачивается и вызывается стек `@A` над `@B`?",
    "answer": "```python\ndef repeat(n):\n    def deco(fn):\n        @wraps(fn)\n        def wrap(*a, **kw):\n            return fn(*a, **kw)\n        return wrap\n    return deco\n```\nПараметризованный декоратор требует **3 уровня**: фабрика параметров → сам декоратор (принимает `fn`) → `wrapper`.\n\nСтек `@A` над `@B` эквивалентен `A(B(f))`: **оборачивается снизу вверх** (`B`, затем `A`), а **при вызове исполняется сверху вниз** (сначала код `A`, затем `B`, затем `f`).",
    "trap": "Забыть `return fn(*args, **kwargs)` внутри `wrapper` — декорированная функция молча вернёт `None`."
  },
  {
    "id": "ti-py-20",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-031:8",
      "Ф-031:10",
      "Ф-275:0"
    ],
    "q": "Зачем нужны `functools.partial` и `@lru_cache`, и почему `@lru_cache` не подходит для кэширования изменяемых бизнес-данных в проде?",
    "answer": "`functools.partial(fn, arg=val)` фиксирует часть аргументов и возвращает новую вызываемую функцию (удобно для колбэков и DI).\n\n`@lru_cache` мемоизирует результаты чистых функций в памяти одного процесса по хэшируемым аргументам. В продакшене с несколькими воркерами он не подходит для бизнес-данных: кэш не синхронизируется между процессами, не имеет TTL и не инвалидируется при обновлении БД (для этого нужен Redis).",
    "trap": "Вешать `@lru_cache` на метод класса (`self`) — кэш удержит ссылки на экземпляры `self` и вызовет утечку памяти."
  },
  {
    "id": "ti-py-21",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-035:1",
      "Ф-035:4",
      "Ф-035:5"
    ],
    "q": "В чём разница между `Iterable` и `Iterator` на уровне dunder-методов и что происходит при повторном обходе генератора?",
    "answer": "• `Iterable` (`list`, `str`, `dict`) реализует `__iter__()` и при каждом вызове `iter(obj)` выдаёт свежий итератор — обходить можно сколько угодно раз.\n• `Iterator` реализует оба метода: `__iter__()` (возвращает `self`) и `__next__()` (выдаёт следующий элемент или бросает `StopIteration`).\n\nГенератор — это итератор: после одного полного прохода он **исчерпан**, и второй цикл `for` по нему сразу завершится без элементов.",
    "trap": "Дважды пройтись по генератору (например, сначала `len(list(gen))` или `sum(gen)`, потом цикл) и получить пустой результат во втором проходе."
  },
  {
    "id": "ti-py-22",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-037:0",
      "Ф-037:2",
      "Ф-037:5"
    ],
    "q": "Как работает `yield from` и зачем объединять генераторы в ленивый конвейер (`generator pipeline`)?",
    "answer": "```python\ndef flatten(chunks):\n    for chunk in chunks:\n        yield from chunk\n```\n`yield from iterable` делегирует отдачу элементов вложенному итерируемому объекту (а в субгенераторах также прозрачно пробрасывает `send()`, `throw()` и `return`).\n\nКонвейер генераторов (`read → filter → transform`) тянет по одному элементу за раз с расходом памяти `O(1)` — файл логов на 10 ГБ обрабатывается без загрузки в RAM.",
    "trap": "Обернуть промежуточный шаг конвейера в список `[x for x in ...]` вместо генераторного выражения `(x for x in ...)` — это сразу уничтожит экономию `O(1)` по памяти."
  },
  {
    "id": "ti-py-23",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-237:0",
      "Ф-237:1",
      "Ф-237:3"
    ],
    "q": "Почему в `@contextmanager` инструкцию `yield` обязательно оборачивать в `try ... finally`, и зачем нужен `contextlib.suppress`?",
    "answer": "```python\n@contextmanager\ndef open_res():\n    res = acquire()\n    try:\n        yield res\n    finally:\n        res.close()\n```\nЕсли внутри блока `with` возникает исключение, оно пробрасывается ровно в точку `yield`. Без `try ... finally` код очистки после `yield` просто не выполнится, и ресурс утечёт.\n\n`contextlib.suppress(FileNotFoundError)` декларативно подавляет только перечисленные типы ошибок, пропуская остальные.",
    "trap": "Поставить `yield` в `@contextmanager` больше одного раза или не поставить ни разу — Python выбросит `RuntimeError`."
  },
  {
    "id": "ti-py-24",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-237:5",
      "Ф-237:6",
      "Ф-237:11"
    ],
    "q": "Чем `@asynccontextmanager` отличается от `@contextmanager`, и какую задачу решает `ExitStack` / `AsyncExitStack`?",
    "answer": "`@asynccontextmanager` превращает `async def`-генератор с `yield` в асинхронный контекстный менеджер (`__aenter__` / `__aexit__`) для `async with` (сессии БД, `httpx.AsyncClient`, `lifespan` в FastAPI).\n\n`ExitStack` / `AsyncExitStack` позволяет динамически открывать заранее неизвестное число ресурсов и гарантированно закрывает их в обратном порядке (LIFO), даже если на 3-м ресурсе упала ошибка.",
    "trap": "Забыть `async` перед `with` при работе с `@asynccontextmanager` — получите `TypeError` («does not support the context manager protocol»)."
  },
  {
    "id": "ti-py-25",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-065:0",
      "Ф-065:1",
      "Ф-065:4",
      "Ф-065:5"
    ],
    "q": "В каком порядке работают `try / except / else / finally` и зачем выносить код в `else`, вместо того чтобы оставить его в `try`?",
    "answer": "• Если в `try` нет ошибки: `try` → `else` → `finally`.\n• Если есть ошибка: `try` → `except` → `finally` (`else` пропускается).\n\nБлок `else` нужен, чтобы блок `try` оборачивал только одну конкретную рискованную строку (например, `open()` или `json.loads()`), и `except` не перехватил случайно чужую ошибку из последующей логики обработки.",
    "trap": "Писать `return` внутри `finally` — он молча **перезапишет** и проглотит исключение или `return` из блоков `try`/`except`."
  },
  {
    "id": "ti-py-26",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-066:2",
      "Ф-066:9"
    ],
    "q": "Зачем в Python используют `raise DomainError(...) from err` и `raise ... from None` при трансляции исключений между слоями?",
    "answer": "```python\ntry:\n    row = fetch_user(uid)\nexcept DBError as err:\n    raise StorageError('fail') from err\n```\n`raise ... from err` явно привязывает первопричину в `__cause__`, сохраняя полный стек отладки в логах.\n\n`raise ... from None` подавляет вывод технического трейсбека (например, чтобы скрыть внутреннюю деталь библиотеки при формировании чистой ошибки API).",
    "trap": "Выбрасывать `raise e` вместо голого `raise` внутри `except` при пробросе той же ошибки — или терять исходный контекст без `from err`."
  },
  {
    "id": "ti-py-27",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-051:4",
      "Ф-051:6",
      "Ф-054:0",
      "Ф-054:3"
    ],
    "q": "Как Python строит `MRO` (`C3-линеаризация`) при ромбовидном наследовании и почему прямой вызов `Parent.__init__(self)` ломает цепочку?",
    "answer": "Для `class D(B, C)` при `B(A)` и `C(A)` алгоритм C3-линеаризации строит порядок `[D, B, C, A, object]`: каждый класс посещается **ровно один раз**, а базовый `A` идёт строго после всех своих наследников (монотонность).\n\nЕсли `B` и `C` вызовут `A.__init__(self)` напрямую, конструктор `A` выполнится **дважды**. А `super().__init__()` делегирует следующему классу в `MRO` (`D → B → C → A`), гарантируя однократный вызов.",
    "trap": "Если порядок родителей противоречит монотонности (`class X(A, B)` и `class Y(B, A)` -> `class Z(X, Y)`), Python сразу бросит `TypeError` на этапе создания класса."
  },
  {
    "id": "ti-py-28",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-055:2",
      "Ф-055:6",
      "Ф-055:11"
    ],
    "q": "За счёт чего `__slots__` экономит память в CPython и какие ограничения он вводит для экземпляров класса?",
    "answer": "По умолчанию каждый экземпляр хранит атрибуты в индивидуальном словаре `__dict__` (хэш-таблица на сотни байт). `__slots__ = ('x', 'y')` заменяет `__dict__` на фиксированный массив дескрипторов в памяти объекта (`member_descriptor`), кратно снижая RAM на миллионах объектов и ускоряя доступ.\n\nОграничения: нельзя динамически добавлять незадекларированные атрибуты (`AttributeError`), а для слабых ссылок нужно явно добавить `'__weakref__'` в `__slots__`.",
    "trap": "Отнаследоваться от класса со `__slots__` и не объявить `__slots__ = ()` в подклассе — у наследника снова появится `__dict__`, и экономия памяти исчезнет."
  },
  {
    "id": "ti-py-29",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-054:0",
      "Ф-052:6"
    ],
    "q": "Как правильно принимать аргументы в кооперативных миксинах при множественном наследовании с `super()`?",
    "answer": "```python\nclass LogMixin:\n    def __init__(self, level='INFO', **kw):\n        self.level = level\n        super().__init__(**kw)\n```\nКаждый класс в цепочке `MRO` забирает только свои именованные аргументы и пробрасывает оставшиеся `**kw` дальше в `super().__init__(**kw)`.\n\nПоскольку `super()` в `B` может вызвать не `A`, а соседний миксин `C` из `MRO`, жёсткие позиционные аргументы или отсутствие `**kw` ломают инициализацию.",
    "trap": "Дойти до `object.__init__()` с непустым `**kw` — `object.__init__` не принимает аргументов и бросит `TypeError`."
  },
  {
    "id": "ti-py-30",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-009:0",
      "Ф-009:7",
      "Ф-009:10",
      "Ф-015:11"
    ],
    "q": "Какова временная сложность ключевых операций у `list`, `dict`, `set` и `collections.deque` в CPython?",
    "answer": "• `list`: индекс `a[i]`, `append`, `pop()` — `O(1)`; `pop(0)`, `insert(0, x)`, `x in a`, `remove(x)` — `O(N)`.\n• `dict` / `set`: поиск `in`, вставка, удаление — `O(1)` в среднем (`O(N)` в худшем при коллизиях).\n• `deque`: `append`, `appendleft`, `pop`, `popleft` — `O(1)`, но доступ по индексу в середине — `O(N)`.\n• `sorted()` / `list.sort()` — `O(N log N)`.",
    "trap": "Делать очередь `BFS` или буфер задач через `list.pop(0)` — на каждом шаге сдвигаются все элементы, превращая `O(N)` в `O(N^2)`."
  },
  {
    "id": "ti-py-31",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-139:2",
      "Ф-009:1"
    ],
    "q": "Какой алгоритм сортировки использует Python (`Timsort`), что означает его стабильность и чем `list.sort()` отличается от `sorted()`?",
    "answer": "Python использует гибридный алгоритм **Timsort** (`Merge Sort + Insertion Sort`): `O(N log N)` в худшем и среднем, до `O(N)` на почти отсортированных данных, доп. память `O(N)`.\n\n**Стабильность** гарантирует, что элементы с равным ключом сохранят исходный относительный порядок. `list.sort()` мутирует список на месте и возвращает `None`; `sorted(iterable)` принимает любой итерируемый объект и возвращает новый `list`.",
    "trap": "Писать `res = items.sort()` и получать `None`, либо забывать про стабильность при многопроходной сортировке."
  },
  {
    "id": "ti-py-32",
    "stageId": "python_core",
    "stageLabel": "2. Python Core",
    "syncCardKeys": [
      "Ф-009:7",
      "Ф-139:2"
    ],
    "q": "Как удалить дубликаты с сохранением порядка за `O(N)` и как выполнить разнонаправленную сортировку (например, по рейтингу `DESC`, по имени `ASC`)?",
    "answer": "```python\nunique = list(dict.fromkeys(items))\n\n# Разнонаправленная сортировка\nrows.sort(key=lambda r: (-r.score, r.name))\n```\nВ Python 3.7+ `dict` сохраняет порядок вставки, поэтому `dict.fromkeys(items)` (или проход с `seen = set()`) дедуплицирует за `O(N)`.\n\nДля разнонаправленной сортировки по числовому полю ставят минус `-r.score`, а если оба поля строковые — пользуются стабильностью Timsort: два прохода от второстепенного ключа к главному.",
    "trap": "Дедуплицировать через `if x not in res: res.append(x)` (это `O(N^2)`) или через `list(set(items))` (теряется исходный порядок)."
  },
  {
    "id": "ti-sql-1",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "В чём критическая разница между фильтром правой таблицы в `ON` и в `WHERE` при `LEFT JOIN`?",
    "answer": "```sql\nSELECT u.id, o.id\nFROM users u\nLEFT JOIN orders o\n  ON o.user_id = u.id\n AND o.status = 'paid';\n```\nУсловие в `ON` фильтрует строки `orders` до соединения и сохраняет пользователей без оплаченных заказов (`o.id IS NULL`). Если перенести `o.status = 'paid'` в `WHERE`, все строки с `NULL` отбросятся, и `LEFT JOIN` фактически превратится в `INNER JOIN`.",
    "trap": "Классическая ловушка на лайвкодинге: кандидат пишет `LEFT JOIN ... WHERE right.status = ...` и теряет строки с нулём связей.",
    "syncCardKeys": [
      "Ф-145:29",
      "Ф-145:6"
    ]
  },
  {
    "id": "ti-sql-2",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Чем `WHERE` отличается от `HAVING` и в каком логическом порядке выполняется SQL-запрос?",
    "answer": "Порядок выполнения: `FROM / JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `DISTINCT` → `ORDER BY` → `LIMIT`. `WHERE` отсекает отдельные строки до группировки (и работает с индексами), а `HAVING` фильтрует уже сформированные группы (обычно по агрегатам `COUNT`, `SUM`).",
    "trap": "Интервьюер проверяет, не пытаетесь ли вы фильтровать обычные поля в `HAVING` (теряя индексную оптимизацию) или использовать алиас из `SELECT` внутри `WHERE`.",
    "syncCardKeys": [
      "Ф-142:3",
      "Ф-142:5",
      "Ф-142:13"
    ]
  },
  {
    "id": "ti-sql-3",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "В чём разница между `COUNT(*)`, `COUNT(col)` и `COUNT(DISTINCT col)` при наличии `NULL` и в `LEFT JOIN`?",
    "answer": "`COUNT(*)` считает все строки группы, включая те, где все колонки `NULL`. `COUNT(col)` считает только строки, где `col IS NOT NULL`. При `LEFT JOIN` для подсчёта связанных записей важно писать `COUNT(right.id)`, иначе `COUNT(*)` вернёт `1` вместо `0` для сущности без связей.",
    "trap": "На собеседовании просят вывести элементы с `0` связей, и кандидат получает `1` из-за `COUNT(*)` после `LEFT JOIN`.",
    "syncCardKeys": [
      "Ф-142:7",
      "Ф-147:0",
      "Ф-147:30"
    ]
  },
  {
    "id": "ti-sql-4",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Как работает составной B-Tree индекс `(a, b)` в PostgreSQL и в каком порядке выбирать колонки?",
    "answer": "B-Tree отсортирован сначала по `a`, затем при равных `a` — по `b` (правило левого префикса). Индекс `(a, b)` эффективен для `a = 1`, `a = 1 AND b = 2`, `a = 1 ORDER BY b`, но обычно бесполезен для фильтра только по `b`. Сначала ставят колонку с равенством (`=`) и высокой селективностью, потом диапазоны (`>`, `BETWEEN`) или сортировку.",
    "trap": "Распространённая ошибка — поставить колонку с диапазоном (`created_at >= ...`) первой перед равенством (`status = 'active'`), ломая эффективный поиск по второй колонке.",
    "syncCardKeys": [
      "Ф-158:6",
      "Ф-158:17"
    ]
  },
  {
    "id": "ti-sql-5",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "На какие метрики смотреть в выводе `EXPLAIN (ANALYZE, BUFFERS)` при поиске тормозов?",
    "answer": "1) Тип сканирования: `Seq Scan` на большой таблице вместо `Index Scan` / `Index Only Scan`;\n2) `actual rows` vs `estimated rows` — сильный перекос означает устаревшую статистику (нужен `ANALYZE`);\n3) `Buffers: shared hit` (кэш памяти) vs `shared read` (чтение с диска);\n4) `loops` и дорогие узлы `Sort` / `Nested Loop`.",
    "trap": "Не путайте `EXPLAIN` (только оценка планировщика) и `EXPLAIN ANALYZE` (реальное выполнение запроса с замером времени и строк — осторожнее с `UPDATE`/`DELETE` без `ROLLBACK`!).",
    "syncCardKeys": [
      "Ф-160:1",
      "Ф-160:3",
      "Ф-160:13"
    ]
  },
  {
    "id": "ti-sql-6",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Чем `Read Committed` отличается от `Repeatable Read` в PostgreSQL и зачем нужен `SELECT ... FOR UPDATE`?",
    "answer": "При `Read Committed` каждый оператор внутри транзакции видит свой свежий снимок зафиксированных данных (возможны неповторяемое чтение и гонка read-then-write). При `Repeatable Read` вся транзакция работает со снимком на момент первого запроса (при конфликте обновления кидает serialization failure). `SELECT ... FOR UPDATE` ставит строковую блокировку до конца транзакции, заставляя конкурентные транзакции ждать.",
    "trap": "Многие думают, что оборачивания чтения и записи в `BEGIN ... COMMIT` на дефолтном `Read Committed` достаточно от race condition — это не так без блокировки или атомарного `UPDATE`.",
    "syncCardKeys": [
      "Ф-274:4",
      "Ф-274:5"
    ]
  },
  {
    "id": "ti-sql-9",
    "syncCardKeys": [
      "Ф-146:9",
      "Ф-159:2",
      "Ф-159:5",
      "Ф-159:6"
    ],
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Что такое `Deadlock` (взаимная блокировка) в PostgreSQL, как СУБД его разрешает и как предотвратить его в коде бэкенда?",
    "answer": "Deadlock возникает при перекрёстном ожидании блокировок (`1 → 2` и `2 → 1`). PostgreSQL обнаруживает цикл (~1 сек) и откатывает одну транзакцию с кодом `40P01`. Главная профилактика — захватывать блокировки в едином порядке (сортировка `id` по возрастанию) плюс `lock_timeout` и retry.",
    "trap": "Блокировать строки в произвольном порядке `from_id → to_id` и надеяться на увеличение таймаута."
  },
  {
    "id": "ti-sql-10",
    "syncCardKeys": [
      "Ф-153:0",
      "Ф-153:5",
      "Ф-153:6",
      "Ф-153:11"
    ],
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Какую политику `ON DELETE` (`RESTRICT`, `NO ACTION`, `SET NULL`, `CASCADE`) выбрать для внешнего ключа при проектировании схемы?",
    "answer": "• `RESTRICT` / `NO ACTION` (по умолчанию) — запрещает удалять родителя, пока есть связанные строки; стандарт для пользователей, клиентов, категорий и финансовых записей.\n• `SET NULL` — обнуляет ссылку, сохраняя историю (например, `promo_id` или `manager_id` в заказе).\n• `CASCADE` — удаляет строго подчинённые строки-придатки (`order_items`, временные токены).",
    "trap": "Вешать `ON DELETE CASCADE` на пользователей или клиентов — одно удаление сотрёт историю заказов и платежей."
  },
  {
    "id": "ti-sql-11",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-143:6",
      "Ф-143:10",
      "Ф-142:9"
    ],
    "q": "Почему алиас из `SELECT` нельзя использовать в `WHERE` и `HAVING`, но можно в `ORDER BY`?",
    "answer": "```sql\nSELECT id, price * 2 AS total\nFROM orders\nWHERE price * 2 > 100\nORDER BY total DESC;\n```\nЛогический конвейер СУБД выполняет `FROM` → `WHERE` → `GROUP BY` → `HAVING` до вычисления выражений в `SELECT`. К моменту `WHERE` и `HAVING` алиаса `total` ещё не существует, а к фазе `ORDER BY` (после `SELECT`) он уже вычислен.",
    "trap": "Попытка написать `WHERE total > 100` или `HAVING total > 100` в PostgreSQL падает с `column \"total\" does not exist`."
  },
  {
    "id": "ti-sql-12",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-143:14"
    ],
    "q": "Как работает трёхзначная логика `NULL` в SQL и почему `WHERE phone != NULL` ничего не вернёт?",
    "answer": "`NULL` означает «значение неизвестно», а не ноль и не пустую строку. Любое сравнение с ним (`= NULL`, `!= NULL`, `<> NULL`) даёт `UNKNOWN`, а `WHERE` пропускает только `TRUE`.\n\nДля проверки пустоты пишут строго `IS NULL` / `IS NOT NULL`, а для безопасного сравнения двух nullable-полей — `IS DISTINCT FROM` / `IS NOT DISTINCT FROM`.",
    "trap": "Писать `WHERE deleted_at = NULL` или `WHERE status != 'cancelled'` по nullable-колонке — строки с `NULL` молча пропадут из выборки."
  },
  {
    "id": "ti-sql-13",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-145:0",
      "Ф-145:11",
      "Ф-145:13",
      "Ф-145:20"
    ],
    "q": "Чем отличаются `INNER`, `LEFT`, `RIGHT`, `FULL` и `CROSS JOIN`, и чем опасен `JOIN` к таблице `1:M`?",
    "answer": "• `INNER JOIN` — только совпавшие пары (пересечение).\n• `LEFT` / `RIGHT JOIN` — все строки опорной таблицы + `NULL` там, где пары нет.\n• `FULL OUTER JOIN` — все строки обеих таблиц.\n• `CROSS JOIN` — декартово произведение (`N × M` строк без `ON`).\n\nПри `JOIN` с дочерней таблицей `1:M` каждая строка родителя размножается на число детей (fan-out), что завышает `SUM()` по полям родителя.",
    "trap": "Джойнить сразу две дочерние таблицы `1:M` и считать `SUM()` без предварительной агрегации в подзапросе или `CTE` — суммы умножатся на число строк."
  },
  {
    "id": "ti-sql-14",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-147:25",
      "Ф-147:27"
    ],
    "q": "Почему после `LEFT JOIN` сумма `SUM(o.amount)` возвращает `NULL` для записей без связей и как это исправить?",
    "answer": "```sql\nSELECT u.id,\n       COALESCE(SUM(o.amount), 0) AS sum\nFROM users u\nLEFT JOIN orders o\n  ON o.user_id = u.id\n AND o.status = 'paid'\nGROUP BY u.id;\n```\nЕсли у пользователя нет совпадений справа, все значения `o.amount` в группе равны `NULL`, и `SUM()` вернёт `NULL` (а не `0`). Оборачивание `COALESCE(SUM(o.amount), 0)` гарантирует числовой ноль.",
    "trap": "Складывать `SUM(a) + SUM(b)` без `COALESCE` — любое `NULL` превратит всю арифметическую сумму в `NULL`."
  },
  {
    "id": "ti-sql-15",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-147:2",
      "Ф-147:9",
      "Ф-147:24",
      "Ф-147:32"
    ],
    "q": "В чём ловушка `AVG(col)` при наличии `NULL` и как правильно учитывать пустые значения как ноль?",
    "answer": "Все агрегаты кроме `COUNT(*)` игнорируют `NULL`. Для значений `(100, NULL)` функция `AVG(bonus)` разделит `100` на `1` и вернёт `100`, а не `50`.\n\nЕсли `NULL` по смыслу бизнеса означает отсутствие бонуса (`0`), пишут `AVG(COALESCE(bonus, 0))` — тогда знаменатель включает все строки группы.",
    "trap": "Считать средний чек или средний бонус по всем пользователям через `AVG(col)` без `COALESCE` и завышать метрику."
  },
  {
    "id": "ti-sql-16",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-148:4",
      "Ф-148:31",
      "Ф-148:37"
    ],
    "q": "Зачем использовать `CTE` (`WITH ... AS`) в многошаговых запросах и как защитить деление от `ZeroDivision` и целочисленного обрезания?",
    "answer": "```sql\nWITH stats AS (\n  SELECT channel, v_cnt, b_cnt\n  FROM funnel\n)\nSELECT channel,\n  ROUND(\n    100.0 * b_cnt / NULLIF(v_cnt, 0),\n    2\n  ) AS conv_pct\nFROM stats;\n```\n`CTE` раскладывает сложную воронку на именованные шаги вместо вложенных подзапросов и позволяет переиспользовать шаг. `NULLIF(v_cnt, 0)` превращает ноль в `NULL` вместо падения с ошибкой деления на ноль, а `100.0` переводит расчёт из целочисленного деления (`1 / 4 = 0`) в вещественное.",
    "trap": "В PostgreSQL деление `INT / INT` отбрасывает дробную часть (`3 / 4 = 0`), а делитель `0` роняет весь запрос без `NULLIF`."
  },
  {
    "id": "ti-sql-17",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-149:3",
      "Ф-149:5",
      "Ф-149:8",
      "Ф-149:13"
    ],
    "q": "Чем `UNION` отличается от `UNION ALL` по скорости и дублям, и какие требования предъявляются к объединяемым `SELECT`?",
    "answer": "`UNION ALL` просто склеивает результаты выборок подряд за линейное время. `UNION` дополнительно удаляет дубликаты через сортировку или хэширование (дороже по CPU и памяти).\n\nОба оператора требуют одинаковое число колонок и совместимые типы данных на соответствующих позициях; имена колонок берутся из первого `SELECT`.",
    "trap": "Ставить `UNION` по привычке, когда дубли невозможны или не мешают — на миллионах строк это вызывает лишний `Sort` / `HashAggregate`."
  },
  {
    "id": "ti-sql-18",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-150:1",
      "Ф-150:17",
      "Ф-150:21",
      "Ф-150:24"
    ],
    "q": "Чем оконная функция `OVER(...)` принципиально отличается от `GROUP BY` и за что отвечают `PARTITION BY` и `ORDER BY` внутри окна?",
    "answer": "`GROUP BY` схлопывает строки группы в одну итоговую строку, а оконная функция сохраняет **все исходные строки** и дописывает к каждой расчёт по её окну.\n\n• `PARTITION BY` делит выборку на независимые группы-окна (без него окно — вся таблица).\n• `ORDER BY` задаёт порядок строк внутри окна (для рангов, `LAG`/`LEAD` и нарастающих итогов).",
    "trap": "Считать, что без `ORDER BY` функция `ROW_NUMBER()` выдаст стабильный порядок — он зависит от физического плана и может меняться."
  },
  {
    "id": "ti-sql-19",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-150:4",
      "Ф-150:6",
      "Ф-150:12",
      "Ф-150:29",
      "Ф-150:37"
    ],
    "q": "Как работают `LAG()` и `LEAD()` в оконных функциях и почему они лучше `SELF JOIN`?",
    "answer": "```sql\nSELECT user_id, paid_at, amount,\n  LAG(amount, 1, 0) OVER (\n    PARTITION BY user_id\n    ORDER BY paid_at, id\n  ) AS prev_amount\nFROM payments;\n```\n`LAG(col, offset, default)` читает значение из предыдущей строки окна, `LEAD` — из следующей. Если соседней строки нет (первая/последняя в окне), возвращается `default` (по умолчанию `NULL`). В отличие от `SELF JOIN`, данные читаются за один проход окна без квадратичного соединения.",
    "trap": "Забыть `PARTITION BY user_id` — тогда `LAG()` подтянет сумму чужого пользователя из предыдущей строки."
  },
  {
    "id": "ti-sql-20",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-150:10",
      "Ф-150:13"
    ],
    "q": "Как посчитать нарастающий итог (Running Total) через `SUM() OVER` и чем он отличается от `SUM() OVER (PARTITION BY ...)` без `ORDER BY`?",
    "answer": "```sql\nSELECT day, revenue,\n  SUM(revenue) OVER (\n    ORDER BY day\n  ) AS running_total\nFROM daily_sales;\n```\nБез `ORDER BY` функция `SUM(revenue) OVER (PARTITION BY dept)` возвращает общую сумму по всей партиции в каждой строке. При добавлении `ORDER BY` фрейм по умолчанию становится:\n```sql\nRANGE BETWEEN UNBOUNDED PRECEDING\n  AND CURRENT ROW\n```\nСумма накапливается от начала окна до текущей строки.",
    "trap": "При дублях даты `RANGE` (дефолт) сложит все строки с одинаковым `day` сразу; для строго построчного накопления указывают:\n```sql\nROWS BETWEEN UNBOUNDED PRECEDING\n  AND CURRENT ROW\n```"
  },
  {
    "id": "ti-sql-21",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-158:9",
      "Ф-158:14",
      "Ф-158:15",
      "Ф-158:21"
    ],
    "q": "Какие типы индексов есть в PostgreSQL (`B-Tree`, `Hash`, `GIN`, `GiST`) и для каких задач выбирают каждый?",
    "answer": "• `B-Tree` (по умолчанию) — равенство `=`, диапазоны `<, >, BETWEEN`, сортировка `ORDER BY`, префиксный `LIKE 'abc%'`, поиск за `O(log n)`.\n• `Hash` — только точное равенство `=`, не поддерживает диапазоны и сортировку.\n• `GIN` (инвертированный) — поиск внутри `JSONB` (`@>`), массивов и полнотекстового поиска (`tsvector`).\n• `GiST` — геоданные (`PostGIS`), диапазоны дат (`tsrange`, `EXCLUDE`) и нечёткий поиск `pg_trgm`.",
    "trap": "Создать обычный `B-Tree` на `JSONB` и ждать ускорения оператора `@>` — для вложенного поиска по ключам/массивам нужен `GIN`."
  },
  {
    "id": "ti-sql-22",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-158:2",
      "Ф-158:3"
    ],
    "q": "Что такое покрывающий индекс (`INCLUDE`) и при каких условиях PostgreSQL выполняет `Index Only Scan`?",
    "answer": "```sql\nCREATE INDEX idx_users_email_inc\nON users (email)\nINCLUDE (name, is_active);\n```\nПокрывающий индекс содержит все колонки, нужные в `WHERE` и `SELECT`. Колонки в `INCLUDE` лежат только в листьях B-Tree (не участвуют в сортировке), и СУБД может отдать результат прямо из индекса (`Index Only Scan`) без обращений к куче таблицы (heap), если страница помечена как видимая в `Visibility Map` (поддерживается `VACUUM`).",
    "trap": "Писать `SELECT *` вместо нужных полей — лишние колонки ломают `Index Only Scan` и заставляют ходить в таблицу за каждой строкой."
  },
  {
    "id": "ti-sql-23",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-158:1",
      "Ф-158:5",
      "Ф-158:7",
      "Ф-158:10"
    ],
    "q": "В чём цена индексов на запись и по каким причинам PostgreSQL может проигнорировать созданный `B-Tree` индекс?",
    "answer": "Каждый индекс занимает RAM/диск и замедляет `INSERT`, `UPDATE` и `DELETE` (дерево нужно перестраивать).\n\nИндекс не используется при:\n1) функции над колонкой (`LOWER(email) = ...` без функционального индекса);\n2) шаблоне `LIKE '%abc'` с `%` в начале;\n3) низкой селективности (флаг `is_active`, выборка > 15–20% строк);\n4) несовпадении типов (неявный cast) или слишком маленькой таблице.",
    "trap": "Навесить индекс на булевый столбец или искать через `WHERE LOWER(email) = ...` по обычному индексу `email` и удивляться `Seq Scan`."
  },
  {
    "id": "ti-sql-24",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-158:12",
      "Ф-155:15"
    ],
    "q": "Почему при Soft Delete ограничение `UNIQUE(email, deleted_at)` пропускает дубли, и как решить задачу правильно?",
    "answer": "```sql\nCREATE UNIQUE INDEX uq_active_email\nON users (email)\nWHERE deleted_at IS NULL;\n```\nВ стандарте SQL `NULL != NULL`, поэтому две активные строки `('a@b.io', NULL)` и `('a@b.io', NULL)` не считаются дубликатами в обычном `UNIQUE(email, deleted_at)`. Частичный уникальный индекс `WHERE deleted_at IS NULL` гарантирует уникальность среди живых записей и разрешает сколько угодно удалённых копий в истории.",
    "trap": "В PostgreSQL 15+ есть также `UNIQUE NULLS NOT DISTINCT`, но для Soft Delete он запретит удалить один и тот же email дважды, если `deleted_at` совпадает или снова `NULL` — частичный индекс гибче."
  },
  {
    "id": "ti-sql-25",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-160:4",
      "Ф-160:5",
      "Ф-160:11",
      "Ф-160:17"
    ],
    "q": "Чем в плане `EXPLAIN` отличаются `Seq Scan`, `Index Scan`, `Index Only Scan` и `Bitmap Heap Scan`?",
    "answer": "• `Seq Scan` — последовательное чтение всей таблицы; оптимально для малых таблиц или выборки большой доли строк.\n• `Index Scan` — поиск по B-Tree + точечные переходы в таблицу (heap) по `TID`; идеален для малого числа строк.\n• `Index Only Scan` — чтение целиком из индекса без визита в таблицу.\n• `Bitmap Index/Heap Scan` — сначала собирает битовую карту страниц из одного или нескольких индексов, затем читает нужные страницы таблицы последовательно (середина между `Index` и `Seq Scan`).",
    "trap": "Запускать `EXPLAIN ANALYZE` на `UPDATE`/`DELETE` без `BEGIN; ... ROLLBACK;` — команда реально изменит данные в БД."
  },
  {
    "id": "ti-sql-26",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-160:12"
    ],
    "q": "Как работают три физических алгоритма `JOIN` в PostgreSQL (`Nested Loop`, `Hash Join`, `Merge Join`) и когда какой выбирает планировщик?",
    "answer": "• `Nested Loop` — цикл по внешней выборке с поиском пары во внутренней; быстр, когда внешняя выборка мала, а во внутренней есть индекс.\n• `Hash Join` — строит хэш-таблицу по меньшей выборке в `work_mem` и за один проход сверяет большую; стандарт для крупных соединений по `=` без сортировки.\n• `Merge Join` — сливает два уже отсортированных потока (например, из B-Tree индексов) за линейный проход.",
    "trap": "`Nested Loop` на 50 000 внешних строк из-за устаревшей статистики (`estimated=10`) превращает запрос в секунды — лечится `ANALYZE` и индексами."
  },
  {
    "id": "ti-sql-27",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-156:0",
      "Ф-156:1",
      "Ф-156:9",
      "Ф-156:11",
      "Ф-156:13"
    ],
    "q": "Что гарантирует каждый из четырёх столпов `ACID` и как журнал `WAL` обеспечивает `Durability` без тормозов?",
    "answer": "• `Atomicity` — транзакция выполняется целиком или откатывается полностью.\n• `Consistency` — соблюдение всех ограничений (`PK`, `FK`, `CHECK`, `UNIQUE`) и инвариантов.\n• `Isolation` — параллельные транзакции не искажают результат друг друга в рамках выбранного уровня.\n• `Durability` — после `COMMIT` данные переживут сбой питания.\n\n`WAL` (Write-Ahead Log) пишет изменения последовательно в журнал на диск до подтверждения `COMMIT`, а разбросанные страницы таблиц сбрасывает асинхронно позже.",
    "trap": "Думать, что `COMMIT` сразу перезаписывает основные файлы таблиц — на самом деле скорость и надёжность даёт последовательный `fsync` в `WAL`."
  },
  {
    "id": "ti-sql-28",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-146:18"
    ],
    "q": "Зачем нужен `SAVEPOINT` внутри транзакции PostgreSQL и как он связан с `session.begin_nested()`?",
    "answer": "```sql\nBEGIN;\nINSERT INTO orders VALUES (1);\nSAVEPOINT sp_bonus;\nINSERT INTO bonuses VALUES (1);\nROLLBACK TO SAVEPOINT sp_bonus;\nCOMMIT;\n```\nВ PostgreSQL любая ошибка SQL переводит транзакцию в состояние aborted до полного `ROLLBACK`. `SAVEPOINT` ставит внутреннюю точку отката: при сбое второстепенного шага `ROLLBACK TO SAVEPOINT` отменяет только его, сохраняя основную работу транзакции (в SQLAlchemy — `begin_nested()`).",
    "trap": "Создавать сотни `SAVEPOINT` в цикле (например, по одному на каждую строку импорта) — это создаёт subtransaction overflow и резко просаживает производительность PostgreSQL."
  },
  {
    "id": "ti-sql-29",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-157:2",
      "Ф-157:12",
      "Ф-157:13",
      "Ф-157:15"
    ],
    "q": "Чем отличаются аномалии `Dirty Read`, `Non-Repeatable Read`, `Phantom Read`, `Lost Update` и `Write Skew`?",
    "answer": "• `Dirty Read` — чтение незафиксированных данных чужой транзакции.\n• `Non-Repeatable Read` — повторное чтение той же строки внутри транзакции даёт новое значение.\n• `Phantom Read` — повторный запрос по условию находит новые/исчезнувшие строки.\n• `Lost Update` — две транзакции читают баланс `100` и перезаписывают его, теряя одно списание.\n• `Write Skew` — две транзакции читают пересекающееся множество и меняют *разные* строки, нарушая общий инвариант (например, оба дежурных врача ушли со смены).",
    "trap": "Путать `Non-Repeatable Read` (изменилась уже прочитанная строка) и `Phantom Read` (изменился сам набор строк по `WHERE`)."
  },
  {
    "id": "ti-sql-30",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-157:4",
      "Ф-157:5",
      "Ф-157:19"
    ],
    "q": "Как устроен `MVCC` в PostgreSQL и чем реальные уровни изоляции PostgreSQL строже стандарта SQL?",
    "answer": "В `MVCC` (Multi-Version Concurrency Control) `UPDATE` создаёт новую версию строки вместо перезаписи на месте, поэтому читатели не блокируют писателей, а писатели не блокируют читателей.\n\nПо сравнению со стандартом SQL в PostgreSQL:\n• `Read Uncommitted` ведёт себя как `Read Committed` — `Dirty Read` невозможен вообще.\n• `Repeatable Read` (Snapshot Isolation) устраняет и `Phantom Read` тоже, но всё ещё допускает `Write Skew` (закрывается только в `Serializable`).",
    "trap": "На собеседовании по таблице стандарта SQL ответить, что в PostgreSQL на `Repeatable Read` возможен `Phantom Read` — интервьюер ждёт уточнения про Snapshot Isolation."
  },
  {
    "id": "ti-sql-31",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-157:1",
      "Ф-157:6",
      "Ф-157:17"
    ],
    "q": "Как работает уровень `SERIALIZABLE` (`SSI`) в PostgreSQL и что обязан делать код бэкенда при конфликте?",
    "answer": "PostgreSQL использует оптимистичный механизм `SSI` (Serializable Snapshot Isolation): он не ставит глобальные блокировки, а отслеживает опасные циклы чтение-запись между снимками.\n\nЕсли возникает риск `Write Skew`, одна из транзакций откатывается с `SQLSTATE 40001` (`serialization_failure`). Код приложения обязан перехватить `40001` и безопасно повторить всю транзакцию (retry с ограниченным числом попыток).",
    "trap": "Включить `SERIALIZABLE` в БД и не написать цикл retry на `40001` — под конкурентной нагрузкой пользователи начнут получать `500 Internal Server Error`."
  },
  {
    "id": "ti-sql-32",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-155:4",
      "Ф-155:8",
      "Ф-155:13",
      "Ф-155:20"
    ],
    "q": "Почему проверки уникальности и баланса только в Python уязвимы к гонке `TOCTOU`, и зачем дублировать их через `UNIQUE` и `CHECK` в БД?",
    "answer": "```sql\nCREATE TABLE accounts (\n  id INT PRIMARY KEY,\n  email TEXT NOT NULL UNIQUE,\n  balance INT NOT NULL\n    CHECK (balance >= 0)\n);\n```\nМежду `SELECT` (проверкой в коде) и `INSERT`/`UPDATE` (Time-of-Check to Time-of-Use) второй параллельный запрос успевает пройти ту же проверку. Ограничения БД (`UNIQUE`, `CHECK`, `NOT NULL`) атомарно защищают данные от всех сервисов, миграций и гонок; при нарушении приложение ловит `IntegrityError` и возвращает `409 Conflict`.",
    "trap": "Помните про `NULL` в `CHECK`: если выражение `CHECK (balance >= 0)` вычисляется в `UNKNOWN` (при `balance IS NULL`), `CHECK` пропустит строку — всегда сочетайте с `NOT NULL`."
  },
  {
    "id": "ti-sql-33",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-274:5",
      "Ф-274:7",
      "Ф-274:8"
    ],
    "q": "Чем пессимистичная блокировка (`SELECT ... FOR UPDATE`) отличается от оптимистичной (`WHERE version = :v`) и когда какую выбрать?",
    "answer": "```sql\nUPDATE orders\nSET status = 'paid',\n    version = version + 1\nWHERE id = :oid AND version = :v;\n```\n• **Пессимистичная (`FOR UPDATE`)** блокирует строку до `COMMIT` — конкуренты ждут; выбирают при частых конфликтах на одной горячей строке (баланс, последнее место).\n• **Оптимистичная (`version`)** не держит блокировок: при `rowcount == 0` строку уже успели изменить, и запрос повторяют или отдают `409`; идеальна при редких конфликтах и долгом редактировании формы.",
    "trap": "Держать `SELECT ... FOR UPDATE` открытым во время долгого внешнего HTTP-запроса (оплата/SMS) — это выстраивает очередь и забивает пул соединений БД."
  },
  {
    "id": "ti-sql-34",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-146:28",
      "Ф-161:3",
      "Ф-161:25"
    ],
    "q": "Как работает условный `UPSERT` (`ON CONFLICT DO UPDATE` с `WHERE`) и как с его помощью отбрасывать устаревшие события?",
    "answer": "```sql\nINSERT INTO inventory (sku, qty, ts)\nVALUES (:sku, :qty, :ts)\nON CONFLICT (sku) DO UPDATE\nSET qty = EXCLUDED.qty,\n    ts = EXCLUDED.ts\nWHERE EXCLUDED.ts > inventory.ts;\n```\n`EXCLUDED` ссылается на строку, которую пытались вставить. Предикат `WHERE` в `DO UPDATE` обновляет запись только если входящее событие свежее текущего — так устаревший сетевой ретрай не затрёт актуальное состояние.",
    "trap": "Для `ON CONFLICT (sku)` обязателен `UNIQUE`-индекс или `PRIMARY KEY` по `sku` (для частичного индекса нужно повторить его предикат `WHERE`)."
  },
  {
    "id": "ti-sql-35",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-274:6"
    ],
    "q": "Чем `FOR UPDATE NOWAIT` отличается от `FOR UPDATE SKIP LOCKED`, и почему `SKIP LOCKED` используют для очередей задач на PostgreSQL?",
    "answer": "```sql\nSELECT id FROM jobs\nWHERE status = 'pending'\nORDER BY created_at\nLIMIT 1\nFOR UPDATE SKIP LOCKED;\n```\n• `FOR UPDATE NOWAIT` не ждёт освобождения чужой блокировки, а сразу бросает ошибку (`55P03`) — удобно для быстрого отказа пользователю.\n• `FOR UPDATE SKIP LOCKED` молча пропускает уже заблокированные строки и отдаёт воркеру следующую свободную задачу без простоя и конкуренции.",
    "trap": "В очереди воркеров на БД обычный `FOR UPDATE` без `SKIP LOCKED` заставляет все 50 воркеров стоять в очереди на одной и той же первой строке."
  },
  {
    "id": "ti-sql-36",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-146:0",
      "Ф-146:13",
      "Ф-146:17",
      "Ф-146:20"
    ],
    "q": "Чем `DELETE`, `TRUNCATE` и `DROP` отличаются по `WAL`, триггерам, `VACUUM`/bloat, блокировкам и откату в транзакции PostgreSQL?",
    "answer": "• `DELETE` (DML) — удаляет строки по `WHERE`, пишет каждую в `WAL`, запускает построчные триггеры и помечает мёртвые версии строк (bloat до очистки `VACUUM`).\n• `TRUNCATE` (DDL) — мгновенно сбрасывает все страницы таблицы без `WHERE`, не вызывает `ON DELETE`-триггеры строк, берёт жёсткую блокировку `ACCESS EXCLUSIVE`.\n• `DROP` (DDL) — удаляет саму таблицу, индексы и метаданные.\n\nВ PostgreSQL и `TRUNCATE`, и `DROP` транзакционны (их можно откатить через `ROLLBACK` внутри `BEGIN`).",
    "trap": "Утверждать, что `TRUNCATE` нельзя откатить в PostgreSQL (это особенность MySQL/Oracle, а в PostgreSQL DDL транзакционен), либо запускать `TRUNCATE` на продакшене, забывая про `ACCESS EXCLUSIVE`."
  },
  {
    "id": "ti-sql-37",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "syncCardKeys": [
      "Ф-153:1",
      "Ф-153:15"
    ],
    "q": "Почему PostgreSQL автоматически создаёт индекс для `PRIMARY KEY`, но НЕ создаёт для `FOREIGN KEY`, и зачем проверять `cursor.rowcount`?",
    "answer": "Для `PRIMARY KEY` и `UNIQUE` индекс нужен самой СУБД для проверки уникальности, поэтому он создаётся автоматически. Для `FOREIGN KEY` PostgreSQL индекс **не создаёт**: без ручного `CREATE INDEX` на колонке внешнего ключа любой `JOIN` и проверка при `DELETE` родителя вызовут `Seq Scan` дочерней таблицы.\n\nАтрибут `cursor.rowcount` после `UPDATE`/`DELETE` показывает точное число затронутых строк — по `rowcount == 0` удобно определять, что запись не найдена или не прошла условие оптимистичной блокировки.",
    "trap": "Полагать, что `REFERENCES users(id)` автоматически ускорит `WHERE orders.user_id = 42` и удаление из `users` — индекс по `user_id` нужно создавать явно."
  },
  {
    "id": "ti-fa-1",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "В чём разница между `async def` и обычной `def` функцией эндпоинта в FastAPI?",
    "answer": "```python\n@router.get('/fast')\nasync def fast_route():\n    return await fetch_async()\n\n@router.get('/sync')\ndef sync_route():\n    return sync_db_call()\n```\n`async def` выполняется прямо в основном event loop: любой блокирующий вызов (`time.sleep`, `requests.get`, синхронный драйвер БД) замораживает весь воркер. Обычный `def` FastAPI автоматически запускает во внешнем `anyio` threadpool.",
    "trap": "Главная ошибка — объявить `async def`, а внутри вызвать синхронный SQLAlchemy `Session` или `requests`, убив конкурентность.",
    "syncCardKeys": [
      "Ф-280:0",
      "Ф-280:1",
      "Ф-264:2"
    ]
  },
  {
    "id": "ti-fa-2",
    "syncCardKeys": [
      "Ф-280:11",
      "Ф-115:8"
    ],
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "Как работает `Depends` с генератором `yield` и что происходит с ним при исключении в роуте?",
    "answer": "```python\nasync def get_db():\n    async with SessionLocal() as db:\n        try:\n            yield db\n        finally:\n            await db.close()\n```\nКод до `yield` выполняется до обработчика маршрута и передаёт ресурс внутрь. После формирования ответа или при ошибке в роуте FastAPI возобновляет генератор и пробрасывает исключение, поэтому блок `finally` гарантированно закрывает ресурс. В рамках одного запроса результат `Depends` по умолчанию кэшируется благодаря флагу `use_cache=True`.",
    "trap": "Если не обернуть `yield` в блок `try ... finally` или сделать `commit()` после `yield` без отката при ошибке, транзакция может повести себя непредсказуемо."
  },
  {
    "id": "ti-fa-3",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "Какие ключевые возможности и изменения появились в Pydantic v2 (`model_validate`, `from_attributes`, валидаторы)?",
    "answer": "Ядро переписано на Rust (`pydantic-core`), в 5–50× быстрее. Вместо `parse_obj`/`from_orm` используется `Model.model_validate(obj)` с `model_config = ConfigDict(from_attributes=True)`. Для сериализации — `model_dump()` / `model_dump_json()`. Валидаторы объявляются через `@field_validator` (`@classmethod`) и `@model_validator(mode='after')`.",
    "trap": "Смешивание синтаксиса Pydantic v1 (`class Config: orm_mode = True`, `@validator`, `.dict()`) и v2 в новом коде вызывает предупреждения или ошибки.",
    "syncCardKeys": [
      "Ф-282:4",
      "Ф-282:6",
      "Ф-282:9"
    ]
  },
  {
    "id": "ti-fa-4",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "Когда в REST API возвращать `400`, `401`, `403`, `404`, `409` и `422`?",
    "answer": "• `400 Bad Request` — синтаксически битый запрос или бизнес-невозможность операции.\n• `401 Unauthorized` — клиент не аутентифицирован (нет/просрочен токен).\n• `403 Forbidden` — пользователь известен, но нет прав на действие.\n• `404 Not Found` — ресурс не найден (или скрыт из соображений приватности).\n• `409 Conflict` — конфликт состояния (дубликат email, нет мест, гонка версий).\n• `422 Unprocessable Entity` — валидация типов/схемы (дефолт FastAPI/Pydantic).",
    "trap": "Путаница между `401` (кто ты?) и `403` (мы тебя знаем, но тебе нельзя), а также возврат `400` там, где нарушен конфликт состояния ресурса (`409`).",
    "syncCardKeys": [
      "Ф-093:4",
      "Ф-093:6",
      "Ф-093:8"
    ]
  },
  {
    "id": "ti-fa-5",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "Зачем в FastAPI разделять проект через `APIRouter`, `schemas`, `services` и `repositories`?",
    "answer": "`APIRouter` группирует маршруты по доменам с общим `prefix`, `tags` и `dependencies`. Слой `routers` отвечает только за HTTP: параметры, коды ответов и DI. Слой `schemas` держит DTO-контракты, `services` — бизнес-логику и границы транзакций, а репозитории и ORM — работу с SQL. Так бизнес-логику легко тестировать и переиспользовать вне HTTP, например из CLI или фонового воркера.",
    "trap": "«Толстые контроллеры» с сырым SQL и бизнес-правилами прямо внутри `@router.post` быстро становятся нетестируемыми и дублируют логику.",
    "syncCardKeys": [
      "Ф-114:4",
      "Ф-273:0",
      "Ф-273:1"
    ]
  },
  {
    "id": "ti-fa-6",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "В чём главные архитектурные отличия FastAPI от Django/DRF при переходе с одного фреймворка на другой?",
    "answer": "Django и DRF — это «батарейки в комплекте»: единая ORM, встроенные миграции, админка, аутентификация и синхронный пайплайн с middleware и viewsets. FastAPI — микрофреймворк поверх Starlette и Pydantic: здесь асинхронность из коробки, явный Dependency Injection через `Depends`, автогенерация OpenAPI по аннотациям типов, а SQLAlchemy и миграции Alembic подключаются и управляются явно.",
    "trap": "Кандидат с опытом Django иногда пытается искать в FastAPI встроенную магию вроде `ModelViewSet` или глобального `request.user` без понимания `Depends`.",
    "syncCardKeys": [
      "Ф-282:1",
      "Ф-282:3"
    ]
  },
  {
    "id": "ti-fa-8",
    "syncCardKeys": [
      "Ф-075:1",
      "Ф-075:8",
      "Ф-075:11"
    ],
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "В чём разница между `Middleware` и `Depends` в FastAPI, и зачем нужен `lifespan` вместо устаревшего `@app.on_event`?",
    "answer": "`Middleware` оборачивает каждый запрос «луковицей» (LIFO) и подходит для `request_id`, логирования и `CORS`. `Depends` работает точечно на роутах, виден в OpenAPI и подменяется через `dependency_overrides` (БД, JWT, права). `lifespan` (`@asynccontextmanager`) инициализирует пулы БД/Redis до `yield` и гарантированно закрывает их в `finally`.",
    "trap": "Выносить авторизацию и сессию БД в глобальный `Middleware`, ломая `/health` и `dependency_overrides`."
  },
  {
    "id": "ti-fa-9",
    "syncCardKeys": [
      "Ф-097:41",
      "Ф-222:0"
    ],
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "Когда в FastAPI хватает `BackgroundTasks`, а когда нужен `Celery`, и зачем в продакшене ставить `Nginx` перед `Uvicorn`?",
    "answer": "`BackgroundTasks` крутится в процессе `Uvicorn` после HTTP-ответа без брокера и ретраев — годится только для лёгких некритичных задач. Для надёжной или CPU-тяжёлой работы нужен `Celery`. `Nginx` перед `Uvicorn` терминирует TLS/HTTPS, отдаёт статику, буферизует медленных клиентов и балансирует воркеры.",
    "trap": "Класть биллинг или тяжёлый CPU-код в `BackgroundTasks` — задачи пропадут при рестарте контейнера."
  },
  {
    "id": "ti-fa-10",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "Как в FastAPI реализовать переиспользуемую проверку ролей (RBAC) через `Depends`?",
    "answer": "Написать фабрику зависимостей, которая возвращает внутреннюю проверку роли:\n```python\ndef require_roles(*allowed):\n    def checker(\n        user=Depends(get_current_user)\n    ):\n        ...\n    return checker\n```\nЕсли роль пользователя не входит в `allowed`, выбрасывать `HTTPException(status_code=403)`, иначе возвращать `user`.",
    "trap": "Возвращать `401` вместо `403`, когда пользователь уже аутентифицирован, но не имеет нужной роли.",
    "syncCardKeys": [
      "Ф-115:0",
      "Ф-115:11"
    ]
  },
  {
    "id": "ti-fa-11",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-280:9",
      "Ф-280:10",
      "Ф-074:0"
    ],
    "q": "Чем `asyncio.TaskGroup` (Python 3.11+) лучше `asyncio.gather()`, и почему нельзя терять ссылку на `asyncio.create_task()`?",
    "answer": "```python\nasync with asyncio.TaskGroup() as tg:\n    t1 = tg.create_task(get_user(uid))\n    t2 = tg.create_task(get_orders(uid))\n```\n`asyncio.gather(*coros)` запускает корутины конкурентно, но при падении одной остальные по умолчанию продолжают работать в фоне без отмены.\n\n`TaskGroup` реализует структурную конкурентность: при ошибке в одной задаче автоматически отменяет остальные и поднимает `ExceptionGroup`. А если создать `asyncio.create_task()` без сохранения ссылки в `set`, сборщик мусора может удалить незавершённую задачу.",
    "trap": "Вызывать `await f1(); await f2()` последовательно внутри `async def` и считать, что код стал конкурентным."
  },
  {
    "id": "ti-fa-12",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-280:4",
      "Ф-077:6",
      "Ф-077:10"
    ],
    "q": "Как безопасно вызвать синхронную библиотеку внутри `async def` (`asyncio.to_thread`) и ограничить число параллельных запросов (`Semaphore`)?",
    "answer": "```python\nsem = asyncio.Semaphore(10)\n\nasync def fetch_limited(url):\n    async with sem:\n        return await client.get(url)\n\nres = await asyncio.to_thread(sync_fn)\n```\n`await asyncio.to_thread(fn, *args)` отправляет блокирующий I/O в пул потоков, освобождая Event Loop. `asyncio.Semaphore(N)` ограничивает максимум `N` одновременных запросов, защищая внешний API от `429 Rate Limit` и собственный сервис от нехватки сокетов.",
    "trap": "Использовать `asyncio.to_thread` для тяжёлых CPU-вычислений на Python — из-за GIL поток всё равно тормозит процесс; для CPU нужен `ProcessPoolExecutor` или `Celery`."
  },
  {
    "id": "ti-fa-13",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-280:2",
      "Ф-280:3",
      "Ф-280:6",
      "Ф-280:7"
    ],
    "q": "Какой лимит потоков использует FastAPI для `def`-роутов, зачем нужен `uvloop` и как работает `uvicorn --workers 4`?",
    "answer": "Обычные `def`-эндпоинты и синхронные `Depends` FastAPI/Starlette отправляет в пул потоков `anyio` (по умолчанию **40 потоков** на воркер). Если все 40 потоков зависнут на медленном I/O, новые `def`-запросы встанут в очередь.\n\n`uvloop` — быстрая Cython-реализация Event Loop поверх `libuv`. Флаг `--workers 4` запускает 4 независимых OS-процесса со своими Event Loop и памятью (никаких общих in-memory кэшей между ними).",
    "trap": "Хранить сессии, rate-limit или кэш в глобальном `dict` при `--workers 4` — каждый процесс увидит только свою четверть состояния."
  },
  {
    "id": "ti-fa-14",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-115:7",
      "Ф-115:11"
    ],
    "q": "Как работает кэширование вложенных зависимостей `Depends` в рамках одного запроса и когда используют классы с `__call__`?",
    "answer": "Зависимости в FastAPI образуют граф (`route → get_current_user → get_db`). Если `get_db` указана в нескольких узлах графа одного HTTP-запроса, FastAPI по умолчанию вызовет её **один раз** и вернёт кэшированный результат (`use_cache=True`).\n\nКласс с `__call__` (или фабрика-функция) используется для параметризованных зависимостей вроде `Depends(RequireRole('admin'))`.",
    "trap": "Если одной ручке реально нужны две независимые инстанции зависимости (например, две отдельные транзакции), нужно явно указать `Depends(get_db, use_cache=False)`."
  },
  {
    "id": "ti-fa-15",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-115:3",
      "Ф-115:8"
    ],
    "q": "Как правильно оформить `commit` и `rollback` внутри `Depends` с `yield` для `AsyncSession`, чтобы ошибка в роуте не сломала сессию?",
    "answer": "```python\nasync def get_db():\n    async with SessionLocal() as db:\n        try:\n            yield db\n            await db.commit()\n        except Exception:\n            await db.rollback()\n            raise\n```\nПри исключении в эндпоинте FastAPI пробрасывает его в `yield`: срабатывает `except`, откатывает незафиксированные изменения (`rollback`) и пробрасывает ошибку дальше через `raise`, а `async with` гарантированно закрывает сессию.",
    "trap": "Проглотить исключение в `except` без `raise` — FastAPI не узнает об ошибке, или делать `commit()` после `yield` без `try/except`, маскируя исходный сбой."
  },
  {
    "id": "ti-fa-16",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-102:0",
      "Ф-102:10",
      "Ф-282:10"
    ],
    "q": "Зачем разделять схемы `Create` / `Update` / `Read` (DTO) и как `response_model` предотвращает утечку приватных полей?",
    "answer": "Одна общая модель смешивает поля ввода (например, `password`), поля БД (`id`, `created_at`) и секреты (`password_hash`, `is_superuser`).\n\nРаздельные DTO (`UserCreate`, `UserUpdate`, `UserRead`) задают точный контракт для каждого эндпоинта. Параметр `response_model=UserRead` фильтрует возвращаемый ORM-объект или словарь и **гарантированно отбрасывает** лишние поля до сериализации в JSON.",
    "trap": "Возвращать ORM-модель напрямую без `response_model` или принимать `is_admin: bool` в `UserCreate` (уязвимость Mass Assignment)."
  },
  {
    "id": "ti-fa-17",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-282:7",
      "Ф-282:5"
    ],
    "q": "В чём разница между `@field_validator` и `@model_validator(mode='after')` в Pydantic v2, и что значит принцип «Parse, don't validate»?",
    "answer": "• `@field_validator('email', mode='before'|'after')` (`@classmethod`) проверяет и нормализует одно конкретное поле (например, `.strip().lower()`).\n• `@model_validator(mode='after')` (метод экземпляра `self`) проверяет связи между несколькими полями (например, `ends_at > starts_at` или совпадение паролей).\n\n«Parse, don't validate» означает, что на входе сырой JSON сразу превращается в строго типизированный объект (`UUID`, `datetime`, `Decimal`), и ниже по слоям типы уже гарантированы.",
    "trap": "Пытаться сравнивать два поля внутри `@field_validator` — при падении валидации первого поля второго может ещё не быть в `info.data`; для кросс-проверок нужен `@model_validator(mode='after')`."
  },
  {
    "id": "ti-fa-18",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-282:8",
      "Ф-282:6"
    ],
    "q": "Как реализовать частичное обновление `PATCH` в FastAPI/Pydantic v2 и чем `exclude_unset=True` отличается от `exclude_none=True`?",
    "answer": "```python\ndata = payload.model_dump(\n    exclude_unset=True\n)\nfor k, v in data.items():\n    setattr(obj, k, v)\n```\n• `exclude_unset=True` оставляет только поля, **явно переданные** в JSON-запросе — это позволяет отличить «клиент не прислал `phone`» от «клиент прислал `{\"phone\": null}`, чтобы очистить номер».\n• `exclude_none=True` выкидывает все `None`, делая невозможным обнуление nullable-поля через `PATCH`.",
    "trap": "Использовать `model_dump(exclude_none=True)` в `PATCH` — пользователь никогда не сможет стереть необязательное поле, передав `null`."
  },
  {
    "id": "ti-fa-19",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-093:6",
      "Ф-114:2",
      "Ф-282:11"
    ],
    "q": "Почему `/users/me` нужно объявлять раньше `/users/{user_id}`, как FastAPI различает Path/Query/Body и когда возвращать `201` и `204`?",
    "answer": "FastAPI сопоставляет маршруты **в порядке регистрации**: если `/users/{user_id: int}` стоит выше `/users/me`, запрос `/users/me` попадёт в динамический роут и упадёт с `422` при парсинге `'me'` в `int`.\n\nПараметры пути из шаблона URL становятся `Path`, простые типы вне пути — `Query`, Pydantic-модели — `Body`. Для `POST` создания возвращают `201 Created` (желательно с заголовком `Location`), для `DELETE` без тела — `204 No Content`.",
    "trap": "Возвращать тело ответа (например, `{\"ok\": true}`) при `status_code=204` — FastAPI поднимет ошибку, так как по RFC `204` запрещает body."
  },
  {
    "id": "ti-fa-20",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-114:4",
      "Ф-114:6",
      "Ф-114:8"
    ],
    "q": "Как в `APIRouter` повесить общую проверку прав сразу на 15 эндпоинтов админки и подключить вложенные роутеры?",
    "answer": "```python\nadmin_router = APIRouter(\n    prefix='/admin',\n    tags=['admin'],\n    dependencies=[Depends(require_admin)],\n)\napp.include_router(admin_router)\n```\nПараметр `dependencies=[...]` в конструкторе `APIRouter` (или в `include_router`) автоматически применяет проверку ко всем эндпоинтам роутера без дублирования аргументов в каждой ручке.",
    "trap": "Полагать, что возвращаемое значение зависимости из `dependencies=[Depends(...)]` попадёт в аргументы роута — оно отбрасывается; если нужен сам объект `user`, зависимость пишут в сигнатуре функции."
  },
  {
    "id": "ti-fa-21",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-100:8",
      "Ф-099:5",
      "Ф-099:14"
    ],
    "q": "Какие HTTP-методы безопасны и идемпотентны в REST, чем `PUT` отличается от `PATCH` и что означает ограничение `Stateless`?",
    "answer": "• `GET` — безопасный (не меняет состояние) и идемпотентный.\n• `PUT` (полная замена ресурса) и `DELETE` — идемпотентны: повторный вызов приводит к тому же состоянию.\n• `POST` (создание) — не идемпотентен без `Idempotency-Key`; `PATCH` (частичное обновление) идемпотентен, если задаёт поля напрямую, но не при `balance += 10`.\n• `Stateless` означает, что сервер не хранит сессию в RAM процесса — каждый запрос несёт весь контекст авторизации сам, позволяя горизонтально масштабировать воркеры.",
    "trap": "Делать изменение состояния (например, подтверждение брони или удаление) через `GET /bookings/12/cancel` — боты, префетч браузера и кэши сломают данные."
  },
  {
    "id": "ti-fa-22",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-118:0",
      "Ф-118:2",
      "Ф-115:6"
    ],
    "q": "Как защитить проверку JWT от атаки `alg: none` / подмены алгоритма и где на клиенте безопаснее хранить Access и Refresh токены?",
    "answer": "При верификации в `jwt.decode(token, SECRET, algorithms=['HS256'])` обязательно передавать **жёсткий белый список алгоритмов** на сервере, не доверяя полю `alg` из заголовка токена (иначе злоумышленник подсунет `alg: none` без подписи или подпишет публичным RSA-ключом как `HS256`).\n\nНа клиенте `refresh_token` хранят в `HttpOnly; Secure; SameSite` cookie (недоступна JS при XSS), а короткоживущий `access_token` — в памяти приложения (не в `localStorage`).",
    "trap": "Класть `refresh_token` в `localStorage` — любая XSS-инъекция мгновенно украдёт долгоживущую сессию."
  },
  {
    "id": "ti-fa-23",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-118:5",
      "Ф-118:8"
    ],
    "q": "Как работает ротация `refresh`-токенов по `jti` и обнаружение повторного использования (Refresh Token Reuse Detection)?",
    "answer": "Каждому `refresh`-токену выдаётся уникальный `jti` и идентификатор семейства (`family_id`), хранимые в БД/Redis. При каждом `/auth/refresh` старый `jti` помечается использованным и выпускается новая пара.\n\nЕсли приходит запрос со **старым уже использованным `jti`**, это признак кражи токена: сервер немедленно отзывает **всё семейство** (`family_id`), разлогинивая и атакующего, и жертву.",
    "trap": "Разрешать многократное использование одного `refresh`-токена до истечения `exp` — при краже злоумышленник будет незаметно выпускать новые `access`-токены неделями."
  },
  {
    "id": "ti-fa-24",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-115:0",
      "Ф-115:5"
    ],
    "q": "Что такое уязвимость `BOLA` / `IDOR` (OWASP API1) и почему одной проверки роли RBAC на эндпоинте недостаточно?",
    "answer": "```sql\nSELECT * FROM bookings\nWHERE id = :bid\n  AND client_id = :current_user_id;\n```\n`RBAC` проверяет лишь право роли на действие («роль `client` может смотреть брони»), но не проверяет **владение конкретным объектом** (`BOLA` — Broken Object Level Authorization).\n\nЕсли клиент №5 передаст `GET /bookings/99`, принадлежащую клиенту №8, запрос без фильтра владельца `AND client_id = current_user.id` отдаст чужие данные. Владельца всегда проверяют прямо в запросе к БД или в доменном сервисе.",
    "trap": "Скрывать ID в `UUID` вместо проверки владельца в коде — `UUID` усложняет перебор, но не закрывает уязвимость BOLA при утечке ссылки."
  },
  {
    "id": "ti-fa-25",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-264:0",
      "Ф-264:3",
      "Ф-264:4",
      "Ф-264:10"
    ],
    "q": "Почему `requests.get(url)` без `timeout` опасен, зачем держать единый `httpx.AsyncClient` в `lifespan` и проверять `raise_for_status()`?",
    "answer": "• Без явного `timeout` (connect + read) зависший внешний сервис бесконечно держит воркер/поток и кладёт весь API.\n• Создание `httpx.AsyncClient()` на каждый запрос каждый раз заново делает TCP + TLS handshake и тратит сокеты; один общий клиент в `lifespan` переиспользует keep-alive пул (`httpx.Limits`).\n• Ни `requests`, ни `httpx` сами не кидают исключение на `4xx`/`5xx` — нужно явно вызывать `resp.raise_for_status()`.",
    "trap": "Проверять только `try/except httpx.HTTPError` без `raise_for_status()` — ответ `500` от платёжного шлюза тихо пройдёт как успешный."
  },
  {
    "id": "ti-fa-26",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-264:6",
      "Ф-264:7",
      "Ф-264:8",
      "Ф-264:9"
    ],
    "q": "Как работает `Exponential Backoff + Full Jitter`, какие статусы можно ретраить и почему нельзя слепо ретраить `POST /payments`?",
    "answer": "При сбое задержку удваивают (`base * 2^attempt` с потолком `cap`), а **Full Jitter** выбирает случайную паузу в `[0, delay]`, чтобы тысячи клиентов не ударили по восстанавливающемуся сервису синхронно (thundering herd).\n\nРетраят только временные сбои: сетевые таймауты, `429` (уважая `Retry-After`), `502`, `503`, `504` — но **не `400/401/403/404/422`**. Неидемпотентный `POST` можно ретраить строго при наличии `Idempotency-Key`.",
    "trap": "Делать синхронные ретраи с `time.sleep` в цикле без джиттера — вы сами устроите DDoS упавшему партнёру."
  },
  {
    "id": "ti-fa-27",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-276:3",
      "Ф-276:4",
      "Ф-276:6",
      "Ф-276:7"
    ],
    "q": "Как работают три состояния `Circuit Breaker`, и как защитить обработчик входящего вебхука от подделки и replay-атаки?",
    "answer": "**Circuit Breaker**: `CLOSED` (обычная работа) → при пороге ошибок `OPEN` (мгновенный отказ fail-fast без ожидания таймаутов) → по таймауту `HALF-OPEN` (пробные запросы: успех возвращает в `CLOSED`, сбой обратно в `OPEN`).\n\n**Входящий вебхук** защищают: 1) проверкой `HMAC`-подписи строго через `hmac.compare_digest` (защита от timing-атаки); 2) проверкой окна `timestamp` от replay-атаки; 3) идемпотентностью по `event_id` (`UNIQUE`).",
    "trap": "Сравнивать HMAC-подпись через `==` и выполнять тяжёлую обработку синхронно до ответа `200 OK` (шлюз по таймауту начнёт слать дубли)."
  },
  {
    "id": "ti-fa-28",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-122:3",
      "Ф-122:5",
      "Ф-122:7",
      "Ф-122:10"
    ],
    "q": "Что такое `Origin`, когда браузер шлёт preflight `OPTIONS`, почему нельзя `allow_origins=['*']` с `credentials`, и защищает ли `CORS` бэкенд?",
    "answer": "`Origin` — это тройка `схема + хост + порт` (отличие даже порта или поддомена — уже другой Origin). Для нестандартных методов (`PUT`/`DELETE`) или заголовков (`Authorization`, `application/json`) браузер сначала шлёт `OPTIONS` (preflight) и ждёт `Access-Control-Allow-Origin`, `...-Methods` и `...-Headers`.\n\nПри `allow_credentials=True` (cookie) стандарт запрещает `*` — нужен явный белый список доменов. **CORS — политика браузера**, она не защищает API от `curl`/Python-скриптов.",
    "trap": "Выставить `allow_origins=['*']` вместе с `allow_credentials=True` — браузер заблокирует ответ с ошибкой CORS."
  },
  {
    "id": "ti-fa-29",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-097:7",
      "Ф-097:9",
      "Ф-175:0"
    ],
    "q": "В каком порядке работает стек `ASGI Middleware` («луковица») и зачем нужны глобальные `exception_handler` в FastAPI?",
    "answer": "В FastAPI последний добавленный `add_middleware` оказывается **снаружи** (LIFO): входящий запрос проходит middleware сверху вниз к роуту, а ответ возвращается в обратном порядке (удобно ставить CORS самым внешним, чтобы заголовки прикреплялись даже к ответам с ошибками).\n\n`@app.exception_handler(DomainError)` переводит чистые доменные исключения из сервисов (`InsufficientBalanceError` → `409`) в HTTP-ответы без импорта `HTTPException` внутри бизнес-логики.",
    "trap": "Импортировать `fastapi.HTTPException` внутрь слоя `services` или `repositories` — это жёстко связывает бизнес-логику с HTTP и мешает вызывать её из воркера/CLI."
  },
  {
    "id": "ti-fa-30",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-263:9",
      "Ф-280:6"
    ],
    "q": "Чем `SIGTERM` отличается от `SIGKILL` и как организован `Graceful Shutdown` в FastAPI/Uvicorn при выкатке релиза?",
    "answer": "`SIGTERM` (15) — вежливый сигнал остановки, который процесс может перехватить; `SIGKILL` (9) — мгновенное принудительное убийство ядром ОС без очистки ресурсов.\n\nПри `SIGTERM` оркестратор снимает инстанс с балансировщика, Uvicorn перестаёт принимать новые соединения, **дожидается завершения активных запросов** (дренирование в пределах таймаута) и выполняет финальную часть `lifespan` (после `yield`): закрывает пулы БД, Redis и `httpx`.",
    "trap": "Убивать контейнер по `SIGKILL` (или запускать Uvicorn в shell-форме `CMD uvicorn ...`, где сигналы ест `/bin/sh`) — активные платёжные запросы оборвутся на полпути."
  },
  {
    "id": "ti-fa-31",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-217:3",
      "Ф-217:4",
      "Ф-217:9",
      "Ф-217:10"
    ],
    "q": "Из каких 4 компонентов состоит архитектура `Celery` и какие два «смертных греха» допускают при постановке задач в очередь?",
    "answer": "4 компонента: **Producer** (API ставит задачу `.delay()`), **Broker** (Redis или RabbitMQ хранит очередь), **Worker** (процессы-исполнители), опционально **Result Backend** (хранит статусы/результаты).\n\nДва главных правила:\n1) Передавать в задачу только **ID сущности** (не сериализованный ORM-объект — к моменту запуска данные устареют).\n2) Делать каждую задачу **идемпотентной** (при `acks_late=True` и падении воркера задача может выполниться повторно).",
    "trap": "Ставить задачу Celery **до** `session.commit()` — быстрый воркер успеет прочитать БД раньше коммита и получит `NotFound`."
  },
  {
    "id": "ti-fa-32",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "syncCardKeys": [
      "Ф-263:7",
      "Ф-263:8",
      "Ф-093:1",
      "Ф-093:2"
    ],
    "q": "Зачем ставить `Nginx` перед `Gunicorn/Uvicorn`, для чего заголовок `X-Forwarded-For` и в чём разница между `502 Bad Gateway` и `504 Gateway Timeout`?",
    "answer": "`Nginx` берёт на себя TLS-терминацию, буферизацию медленных клиентов (защита от Slowloris), отдачу статики, gzip и балансировку. Поскольку TCP-соединение к бэкенду идёт от Nginx, реальный IP клиента передаётся в `X-Forwarded-For` (доверять ему можно только от своего прокси).\n\n• `502 Bad Gateway` — бэкенд-воркер упал, перезагружается или не слушает сокет.\n• `504 Gateway Timeout` — бэкенд принял запрос, но не успел ответить за `proxy_read_timeout` (тормозит SQL, внешний API или забит Event Loop).",
    "trap": "При `504` бездумно поднимать таймаут Nginx до 5 минут вместо поиска медленного SQL-запроса или блокировки Event Loop."
  },
  {
    "id": "ti-sa-1",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "q": "Как выглядит современный стиль SQLAlchemy 2.0 (`select`, `scalars`, `Mapped`) в отличие от legacy 1.x?",
    "answer": "```python\nclass User(Base):\n    __tablename__ = 'users'\n    id: Mapped[int] = mapped_column(\n        primary_key=True\n    )\n    email: Mapped[str] = mapped_column(\n        unique=True\n    )\n\nstmt = select(User).where(\n    User.email == email\n)\nuser = await session.scalar(stmt)\n```\nВместо старого стиля `session.query(User).filter_by(...)` в версии 2.0 строятся явные объекты `select()`, `update()` и `delete()`, которые выполняются через `session.execute()` или `session.scalars()`, а модели строго типизированы через `Mapped`.",
    "trap": "Использование `session.query()` в асинхронном проекте: в `AsyncSession` метода `.query()` вообще нет.",
    "syncCardKeys": [
      "Ф-162:8",
      "Ф-162:9",
      "Ф-162:6"
    ]
  },
  {
    "id": "ti-sa-2",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "q": "Как бороться с проблемой N+1 в SQLAlchemy: когда выбирать `joinedload`, а когда `selectinload`?",
    "answer": "По умолчанию в `AsyncSession` ленивые связи при обращении падают с ошибкой (`MissingGreenlet`).\n• `joinedload` делает `LEFT OUTER JOIN` в одном запросе — идеален для `many-to-one` / `one-to-one` (у записи 1 родитель).\n• `selectinload` делает второй запрос `SELECT ... WHERE fk IN (...)` — лучший выбор для коллекций `one-to-many` / `many-to-many`, чтобы `JOIN` не умножал строки и не ломал `LIMIT` по родителю.",
    "trap": "Использовать `joinedload` для коллекции `one-to-many` с `.limit(20)`: без `.unique()` или `selectinload` можно получить дубликаты или урезанную страницу.",
    "syncCardKeys": [
      "Ф-111:6",
      "Ф-111:9",
      "Ф-111:10"
    ]
  },
  {
    "id": "ti-sa-3",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "q": "Чем `session.flush()` отличается от `session.commit()` и зачем в `AsyncSession` ставят `expire_on_commit=False`?",
    "answer": "`flush()` отправляет накопленные `INSERT`, `UPDATE` и `DELETE` в базу в рамках текущей транзакции: можно сразу прочитать сгенерированный `id`, но изменения ещё не видны другим и откатятся при `rollback()`. `commit()` фиксирует транзакцию и по умолчанию помечает атрибуты ORM-объектов как устаревшие. В `AsyncSession` обращение к такому полю после `commit()` попытается сделать ленивый синхронный запрос и упадёт, поэтому ставят `expire_on_commit=False`.",
    "trap": "Классическая ошибка в связке FastAPI и `AsyncSession`: вернуть ORM-объект после `await session.commit()` и получить `MissingGreenlet` при сериализации Pydantic.",
    "syncCardKeys": [
      "Ф-273:7",
      "Ф-162:5"
    ]
  },
  {
    "id": "ti-sa-4",
    "syncCardKeys": [
      "Ф-280:15"
    ],
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "q": "Почему нельзя делить одну `AsyncSession` между параллельными задачами в `asyncio.gather()`?",
    "answer": "`AsyncSession` не является coroutine-safe, она держит одно соединение и свой буфер состояния `identity map`. Конкурентное использование одной сессии в `asyncio.gather()` приводит к гонкам состояний и ошибке `InvalidRequestError` на драйвере вроде `asyncpg`. Каждая независимая задача должна создавать свою сессию из `async_sessionmaker`.",
    "trap": "Передача одной `session` из `Depends` в несколько фоновых корутин через `asyncio.gather`."
  },
  {
    "id": "ti-sa-5",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "q": "Как устроен рабочий цикл миграций Alembic и что `alembic revision --autogenerate` НЕ умеет отслеживать?",
    "answer": "Рабочий цикл такой: меняем модель, затем генерируем ревизию через `alembic revision --autogenerate -m \"...\"`, вручную читаем функции `upgrade` и `downgrade` в файле и применяем `alembic upgrade head`. При этом `autogenerate` не ловит переименование таблиц и колонок, потому что генерирует удаление и добавление с потерей данных. Также он пропускает миграции данных через `UPDATE`, часть правок в PostgreSQL `ENUM`, кастомные триггеры, представления view и сложные функциональные индексы.",
    "trap": "Слепо накатывать `--autogenerate` в прод без чтения файла миграции — верный способ потерять колонку с данными при её переименовании.",
    "syncCardKeys": [
      "Ф-163:8",
      "Ф-163:9"
    ]
  },
  {
    "id": "ti-sa-6",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "q": "Как безопасно откатывать миграции и делать несовместимые изменения схемы без простоя (zero-downtime)?",
    "answer": "Откат схемы делается через `alembic downgrade -1` или до целевой ревизии, но при уже удалённой колонке данные не вернутся. Поэтому в проде используют паттерн **expand-and-contract**: сначала добавляют новую nullable-колонку или новый индекс через `CONCURRENTLY`, затем выкатывают код, пишущий в оба поля, потом переливают данные и переключают чтение, и только отдельным релизом удаляют старую колонку.",
    "trap": "На собеседовании проверяют, понимаете ли вы, что во время деплоя старая и новая версии кода работают одновременно против одной БД.",
    "syncCardKeys": [
      "Ф-163:0",
      "Ф-163:6",
      "Ф-163:10"
    ]
  },
  {
    "id": "ti-sa-7",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-162:5",
      "Ф-162:9",
      "Ф-162:10",
      "Ф-162:11"
    ],
    "q": "Как разделены роли `Engine`, `Core` и `ORM (Session)` в SQLAlchemy 2.0, и чем отличаются `execute()`, `scalars().all()`, `scalar_one_or_none()` и `unique()`?",
    "answer": "• `Engine` — фабрика соединений и `Connection Pool` (создаётся один на процесс).\n• `Core` — SQL-конструктор (`select`, `insert`, `Table`) без ORM-объектов.\n• `Session` — Unit of Work и `Identity Map` для ORM-моделей (создаётся на один запрос).\n\n`execute(stmt)` возвращает строки-кортежи `Row`; `.scalars().all()` распаковывает первый столбец (список моделей); `.scalar_one_or_none()` ждёт 0 или 1 запись (падает при >1); `.unique()` обязателен для дедупликации родительских строк после `joinedload` коллекций `1:M`.",
    "trap": "Забыть `.unique()` при `joinedload` коллекции `1:M` — SQLAlchemy 2.0 выбросит `InvalidRequestError`."
  },
  {
    "id": "ti-sa-8",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-162:1",
      "Ф-162:3"
    ],
    "q": "Как в SQLAlchemy 2.0 объявляют двустороннюю связь `1:M` через `ForeignKey` и `relationship(back_populates=...)`, и почему `back_populates` лучше `backref`?",
    "answer": "```python\nclass Book(Base):\n    author_id: Mapped[int] = mapped_column(\n        ForeignKey('authors.id'),\n        index=True,\n    )\n    author: Mapped['Author'] = relationship(\n        back_populates='books'\n    )\n```\n`ForeignKey` задаёт ограничение на уровне БД, а `relationship` — навигацию в Python. `back_populates` явно объявляется на обеих моделях, поэтому IDE и `mypy` видят атрибуты и типы `Mapped[list['Book']]`, тогда как устаревший `backref` скрыто дописывает атрибут в рантайме.",
    "trap": "Забыть `index=True` на колонке `ForeignKey` — PostgreSQL сам индекс на внешний ключ не создаёт."
  },
  {
    "id": "ti-sa-9",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-111:1",
      "Ф-111:6"
    ],
    "q": "Почему в `AsyncSession` обращение к ленивой связи падает с `MissingGreenlet`, и какая ловушка возникает при `joinedload` коллекции `1:M` вместе с `.limit()`?",
    "answer": "Асинхронная сессия не умеет делать скрытый синхронный SQL-запрос при обращении к атрибуту `user.orders` (нет `await`), поэтому ленивая подгрузка сразу падает с `MissingGreenlet`. Все нужные связи подгружают явно через `selectinload`/`joinedload` (или ставят `lazy='raise'`).\n\nЕсли соединить коллекцию `1:M` через `joinedload` с `.limit(20)`, SQL ограничит **20 дочерних строк** после `JOIN`, а не 20 родителей — для коллекций с пагинацией всегда берут `selectinload`.",
    "trap": "Использовать `joinedload` на коллекции `1:M` с `LIMIT` — вернётся меньше родителей, чем запросил клиент, и сломается пагинация."
  },
  {
    "id": "ti-sa-10",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-162:5",
      "Ф-273:7"
    ],
    "q": "Какие четыре состояния проходит ORM-объект в сессии SQLAlchemy и почему возникает `DetachedInstanceError`?",
    "answer": "1. `Transient` — только создан в Python, ещё не добавлен в сессию и нет в БД.\n2. `Pending` — добавлен через `session.add()`, ждёт `flush`/`commit`.\n3. `Persistent` — связан с активной сессией и строкой в БД.\n4. `Detached` — строка есть в БД, но сессия уже закрыта (или вызван `expunge`).\n\n`DetachedInstanceError` возникает, когда после закрытия сессии код обращается к протухшему (expired) атрибуту или непредзагруженной связи, и объект пытается сходить в БД через мёртвую сессию.",
    "trap": "Вернуть ORM-модель из `async with SessionLocal()` без `expire_on_commit=False` и без конвертации в Pydantic DTO — сериализация ответа упадёт с `DetachedInstanceError`."
  },
  {
    "id": "ti-sa-11",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-183:1",
      "Ф-183:3",
      "Ф-273:2",
      "Ф-273:4"
    ],
    "q": "Зачем внедрять паттерн `Repository` (`ABC` + SQLAlchemy-реализация) поверх ORM и почему методы репозитория НЕ должны вызывать `session.commit()`?",
    "answer": "Репозиторий изолирует SQL/ORM от бизнес-логики (`services`) за абстрактным интерфейсом (принцип DIP): в юнит-тестах его легко подменить на `InMemoryRepository` без реальной БД.\n\nЕсли каждый метод репозитория (`order_repo.add()`, `balance_repo.debit()`) будет сам вызывать `session.commit()`, единая бизнес-операция развалится на несколько транзакций — при ошибке на втором шаге первый уже нельзя откатить. Репозиторий делает максимум `flush()`, а `commit()` — строго на границе сервиса / `Unit of Work`.",
    "trap": "Вызывать `await self.session.commit()` внутри `UserRepository.create()` — это ломает атомарность сценариев, где участвуют две таблицы."
  },
  {
    "id": "ti-sa-12",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-162:0",
      "Ф-273:5",
      "Ф-273:6"
    ],
    "q": "Какую задачу решает паттерн `Unit of Work` в паре с `Repository` и почему его оформляют контекстным менеджером (`async with uow:`)?",
    "answer": "```python\nasync with uow:\n    uow.bookings.add(booking)\n    await uow.memberships.debit(mid)\n    await uow.commit()\n```\n`Unit of Work` объединяет все репозитории вокруг **одной общей сессии и транзакции**. Контекстный менеджер (`__aenter__` / `__aexit__`) гарантирует: если до `await uow.commit()` вылетит любое исключение, в `__aexit__` автоматически выполнится `rollback()` и закроется сессия.",
    "trap": "Создавать отдельную `AsyncSession` внутри каждого репозитория — тогда репозитории перестанут видеть незафиксированные изменения друг друга и потеряют общую транзакцию."
  },
  {
    "id": "ti-sa-13",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-163:10",
      "Ф-144:4"
    ],
    "q": "Какие DDL-операции опасны на живой таблице PostgreSQL (берут `ACCESS EXCLUSIVE`), и как безопасно строить индекс в проде?",
    "answer": "Опасные операции, блокирующие чтение/запись всей таблицы:\n• `ALTER COLUMN ... TYPE` (полная перезапись таблицы);\n• `CREATE INDEX` без `CONCURRENTLY` (блокирует запись);\n• `ADD COLUMN ... NOT NULL` с volatile-дефолтом (например, `random()`).\n\nВ продакшене индекс создают через `CREATE INDEX CONCURRENTLY`, причём в Alembic его выполняют внутри `with op.get_context().autocommit_block():`, потому что `CONCURRENTLY` нельзя запускать внутри транзакции.",
    "trap": "Запустить `CREATE INDEX CONCURRENTLY` без `autocommit_block()` в Alembic — миграция сразу упадёт с ошибкой «CREATE INDEX CONCURRENTLY cannot run inside a transaction block»."
  },
  {
    "id": "ti-sa-14",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-163:8",
      "Ф-163:9",
      "Ф-163:10",
      "Ф-163:11"
    ],
    "q": "Как безопасно добавить `NOT NULL`-колонку в большую таблицу без простоя и почему нельзя править уже применённую миграцию в `main`?",
    "answer": "Добавление `NOT NULL` без долгой блокировки делают в **3 шага**:\n1) `ADD COLUMN col ... NULL` (мгновенно) + код начинает писать поле;\n2) заполнить старые строки батчами (backfill);\n3) повесить `CHECK (col IS NOT NULL) NOT VALID`, затем `VALIDATE CONSTRAINT` (без блокировки чтения/записи) и `SET NOT NULL`.\n\nПрименённая в `main` миграция **неизменна (immutable)**: её хеш уже записан в `alembic_version` на стейдже/проде, поэтому правки оформляют строго новой ревизией.",
    "trap": "Подправить старый файл ревизии после деплоя — на продакшене изменения не применятся, а локальная БД и прод разойдутся по схеме."
  },
  {
    "id": "ti-sa-15",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-266:2",
      "Ф-266:4",
      "Ф-266:5",
      "Ф-266:6"
    ],
    "q": "Что такое «дрейф строк» (Row Drift) в `OFFSET`-пагинации, зачем в Keyset-курсоре пара `(created_at, id)` и какое главное ограничение у Keyset?",
    "answer": "При `OFFSET` вставка новой записи в начало ленты сдвигает все последующие строки — при переходе на страницу 2 пользователь увидит дубли со страницы 1 (Row Drift).\n\nВ Keyset-пагинации (`O(log N)` по индексу) одного `created_at` недостаточно: при совпадении времени записи потеряются, поэтому нужен детерминированный tie-breaker `(created_at, id) < (:ts, :id)`. Главное ограничение Keyset — нельзя мгновенно прыгнуть на произвольную страницу №47.",
    "trap": "Сортировать в Keyset только по неуникальному `created_at DESC` — записи с одинаковым timestamp пропадут на стыке страниц."
  },
  {
    "id": "ti-sa-16",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-266:7",
      "Ф-266:8"
    ],
    "q": "Как узнать флаг `has_more` без тяжёлого `SELECT COUNT(*)`, и зачем курсор пагинации кодируют в `base64`?",
    "answer": "```python\nrows = await fetch(limit=page_size + 1)\nhas_more = len(rows) > page_size\nitems = rows[:page_size]\n```\nТрюк **`LIMIT + 1`**: запрашиваем на 1 строку больше размера страницы — если вернулась лишняя строка, значит следующая страница точно есть, и дорогой `COUNT(*)` по всей таблице не нужен.\n\nКодирование курсора `(created_at, id)` в непрозрачный `base64` скрывает внутренние ID/схему БД и позволяет менять формат курсора без поломки клиентов.",
    "trap": "Возвращать `total_count` через `SELECT COUNT(*)` на каждой странице многомиллионной ленты — этот запрос часто медленнее самой выборки данных."
  },
  {
    "id": "ti-sa-17",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-279:3",
      "Ф-279:4"
    ],
    "q": "Из каких трёх столпов состоит наблюдаемость (Observability), и почему `X-Request-ID` в FastAPI хранят в `contextvars.ContextVar`, а не в `threading.local`?",
    "answer": "Три столпа: **структурированные JSON-логи** (в `stdout` для Loki/ELK), **метрики** (Prometheus) и **распределённые трейсы** (OpenTelemetry).\n\nВ асинхронном Python десятки корутин выполняются в **одном потоке**, поэтому `threading.local` смешает `X-Request-ID` разных пользователей. `contextvars.ContextVar` привязан к контексту конкретной задачи `asyncio` и автоматически пробрасывается в дочерние корутины.",
    "trap": "Использовать `threading.local()` или глобальную переменную в FastAPI для хранения `request_id` — логи разных клиентов перемешаются под нагрузкой."
  },
  {
    "id": "ti-sa-18",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-279:5",
      "Ф-279:6",
      "Ф-279:7",
      "Ф-289:2"
    ],
    "q": "Что измеряет метод `RED` в Prometheus, почему `p95`/`p99` важнее среднего и чем опасен `High Cardinality` в метках метрик?",
    "answer": "**RED**: `Rate` (запросов/сек, `Counter`), `Errors` (доля ошибок `5xx`, `Counter`), `Duration` (время ответа, `Histogram` -> `p50/p95/p99`). Среднее скрывает длинный хвост тормозов (95 запросов по 20 мс и 5 по 4 сек дадут «красивое» среднее ~220 мс).\n\n**High Cardinality**: передача `user_id`, `order_id` или сырого URL `/users/42` в `labels` создаёт миллионы временных рядов и роняет Prometheus по OOM — в метки кладут только шаблоны маршрутов (`/users/{id}`).",
    "trap": "Класть `request.url.path` вместо шаблона роута в лейбл метрики Prometheus — каждый новый ID пользователя создаст отдельную серию в памяти."
  },
  {
    "id": "ti-sa-19",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "syncCardKeys": [
      "Ф-274:0",
      "Ф-274:1",
      "Ф-274:2",
      "Ф-274:3"
    ],
    "q": "Зачем SQLAlchemy использует `Connection Pool`, за что отвечают `pool_size`, `max_overflow` и `pool_pre_ping=True`, и почему нельзя делать HTTP-вызовы внутри открытой транзакции?",
    "answer": "Открытие нового TCP+TLS+процесса PostgreSQL на каждый запрос дорого; пул держит готовые соединения: `pool_size` — базовый размер, `max_overflow` — временный запас сверх него при пиках, `pool_pre_ping=True` проверяет живость сокета перед выдачей (спасает после рестарта БД).\n\nЕсли делать `await httpx.post(...)` внутри открытой транзакции БД, соединение из пула (и строковые блокировки) зависают на секунды сетевого ожидания — под нагрузкой пул мгновенно исчерпывается (`QueuePool limit reached`).",
    "trap": "Выставлять `pool_size=100` на 8 воркеров (`800` коннектов) — это превысит `max_connections` PostgreSQL; при многих воркерах ставят PgBouncer."
  },
  {
    "id": "ti-pdg-1",
    "syncCardKeys": [
      "Ф-256:1",
      "Ф-256:2"
    ],
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker & Git",
    "q": "Какие `scope` есть у фикстур `pytest` и как правильно очищать ресурсы после теста?",
    "answer": "Уровни `scope` бывают пяти видов: `function` по умолчанию на каждый тест, `class`, `module`, `package` и `session` один раз за весь запуск. Для подготовки и очистки ресурсов используют генераторную фикстуру с `yield`: код до `yield` создаёт ресурс, а код после `yield` выполняется даже при падении теста, как блок `finally`.",
    "trap": "Поместить изменяемый ресурс, например общую сессию базы без отката, в `scope=\"session\"` и получить взаимовлияние тестов друг на друга."
  },
  {
    "id": "ti-pdg-2",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker & Git",
    "q": "Как тестировать эндпоинты FastAPI с подменой зависимостей (`dependency_overrides`)?",
    "answer": "```python\noverrides = app.dependency_overrides\noverrides[get_db] = override_get_db\ntry:\n    with TestClient(app) as client:\n        res = client.get('/items')\nfinally:\n    overrides.clear()\n```\nЧерез `app.dependency_overrides` подменяют БД, текущего пользователя или внешний клиент на тестовые дублёры. Обязательно очищать `dependency_overrides` в teardown (`yield`-фикстуры), чтобы оверрайд не протёк в соседние тесты.",
    "trap": "Забыть сделать `app.dependency_overrides.clear()` после теста, из-за чего следующие тесты неожиданно используют мок вместо своей зависимости.",
    "syncCardKeys": [
      "Ф-269:2",
      "Ф-269:3"
    ]
  },
  {
    "id": "ti-pdg-3",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker & Git",
    "q": "Как обеспечить полную изоляцию БД, кэша и настроек в автотестах, чтобы `pytest` запускался в чистом окружении?",
    "answer": "1) Тесты не должны зависеть от ручного `.env` — задавайте тестовые переменные по умолчанию в `conftest.py` или фабриках настроек.\n2) Каждому тесту даётся откат транзакции через `ROLLBACK` и savepoint или полная очистка таблиц.\n3) Кэш и очереди в юнит- и интеграционных тестах подменяются на режим в памяти, eager-режим или отдельные тестовые инстансы, а внешние HTTP API мокаются через `respx` или `monkeypatch`.",
    "trap": "Тесты, падающие на машине коллеги или в CI, потому что требуют локально запущенного Redis или секретов из незакоммиченного `.env`.",
    "syncCardKeys": [
      "Ф-269:4",
      "Ф-185:8"
    ]
  },
  {
    "id": "ti-pdg-4",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker & Git",
    "q": "Как правильно организовать слои `Dockerfile` для Python-приложения, чтобы сборка и образ были оптимальными?",
    "answer": "```dockerfile\nFROM python:3.12-slim\nWORKDIR /app\n\nCOPY requirements.txt .\nRUN pip install --no-cache-dir \\\n    -r requirements.txt\n\nCOPY . .\n```\nЗависимости копируются и ставятся до копирования исходников, чтобы при правке кода переиспользовался кэш Docker-слоя. Также добавляют `.dockerignore` для исключения `.git`, `.venv` и `__pycache__`, используют флаг `--no-cache-dir`, многоэтапную сборку при компиляции и запуск от непривилегированного пользователя.",
    "trap": "Сделать `COPY . .` перед `pip install -r requirements.txt` — тогда любое изменение в `.py`-файле инвалидирует кэш и заново качает все пакеты.",
    "syncCardKeys": [
      "Ф-198:1",
      "Ф-198:4",
      "Ф-198:11"
    ]
  },
  {
    "id": "ti-pdg-5",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker & Git",
    "q": "На что обращают внимание в `docker-compose.yml` для связки API + PostgreSQL + Redis?",
    "answer": "1) Настраивают `healthcheck` у базы и брокера, например `pg_isready` и `redis-cli ping`, в паре с `depends_on: condition: service_healthy`, чтобы приложение не падало при холодном старте.\n2) Используют именованные тома named volumes для сохранности данных PostgreSQL.\n3) Привязывают служебные порты к `127.0.0.1:5432:5432`, чтобы не светить базу в публичную сеть сервера.",
    "trap": "Простое `depends_on: [db]` ждёт только старта контейнера, но не готовности PostgreSQL принимать TCP-подключения.",
    "syncCardKeys": [
      "Ф-200:0",
      "Ф-200:1",
      "Ф-200:10"
    ]
  },
  {
    "id": "ti-pdg-6",
    "syncCardKeys": [
      "Ф-193:6",
      "Ф-193:7"
    ],
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker & Git",
    "q": "В чём разница между `git merge` и `git rebase`, и как безопасно исправить ошибку в уже запушенной ветке?",
    "answer": "`git merge` создаёт merge-коммит и сохраняет точную ветвистую историю. `git rebase` переносит ваши коммиты поверх целевой ветки, делая историю линейной, но переписывает хэши коммитов. Золотое правило: не делать `rebase` и `reset --hard` на общих ветках вроде `main` и `develop`, уже открытых команде — ошибку в опубликованной ветке отменяют новым коммитом через `git revert`.",
    "trap": "Сделать `git push --force` в общую ветку после `rebase` — это ломает историю всем участникам команды."
  },
  {
    "id": "ti-pdg-7",
    "syncCardKeys": [
      "Ф-215:2",
      "Ф-256:4",
      "Ф-256:5"
    ],
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker & Git",
    "q": "Зачем в `pytest` используют `@pytest.mark.parametrize` и как правильно проверять выбрасывание ожидаемых исключений?",
    "answer": "Декоратор `@pytest.mark.parametrize` прогоняет один тест на таблице входных данных и граничных случаев без копипасты. Ожидаемые исключения проверяют через `with pytest.raises(ValueError, match=...)`, что одновременно валидирует тип ошибки и её сообщение.",
    "trap": "Ловить ошибку ручным `try/except` без `assert False` в конце `try` — тест тихо пройдёт, даже если исключение не выбросилось."
  },
  {
    "id": "ti-pdg-8",
    "syncCardKeys": [
      "Ф-256:9",
      "Ф-256:12"
    ],
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker & Git",
    "q": "Когда в тестах FastAPI используют `monkeypatch`, когда `AsyncMock`, а когда `app.dependency_overrides`?",
    "answer": "`monkeypatch` временно подменяет переменные окружения (`setenv`) и атрибуты модулей с автоматическим откатом после теста. `AsyncMock` мокает асинхронные вызовы внешних сервисов без сетевых запросов. `app.dependency_overrides` подменяет зависимости FastAPI (`get_db`, `get_current_user`) на уровне приложения с очисткой в `finally`.",
    "trap": "Менять `os.environ` напрямую без `monkeypatch` — такие правки протекают в соседние тесты и делают прогон нестабильным."
  },
  {
    "id": "ti-pdg-9",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-256:3",
      "Ф-216:3"
    ],
    "q": "Как строится тест по паттерну `AAA`, чем Unit-тесты отличаются от Integration-тестов и зачем нужен файл `conftest.py`?",
    "answer": "• `AAA`: **Arrange** (подготовка данных/моков) → **Act** (один вызов тестируемой функции/эндпоинта) → **Assert** (проверка результата и побочных эффектов).\n• **Unit** проверяет изолированную бизнес-логику за миллисекунды с моками; **Integration** проверяет реальную связку FastAPI + SQLAlchemy + PostgreSQL.\n• `conftest.py` хранит общие фикстуры и автоматически подхватывается `pytest` для своей директории и всех вложенных папок без явных `import`.",
    "trap": "Импортировать фикстуры из `conftest.py` вручную через `from tests.conftest import db` — это ломает механизм DI pytest и вызывает двойное выполнение."
  },
  {
    "id": "ti-pdg-10",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-269:0",
      "Ф-269:1",
      "Ф-269:8"
    ],
    "q": "Когда в тестах FastAPI хватает `TestClient`, когда нужен `httpx.AsyncClient` с `ASGITransport`, и как проверить `lifespan`?",
    "answer": "`TestClient` вызывает ASGI-приложение синхронно в памяти (без поднятия Uvicorn на порту), но внутри крутит свой собственный Event Loop.\n\nЕсли тест использует асинхронную фикстуру `AsyncSession` (`asyncpg`), `TestClient` упадёт с конфликтом Event Loop (`attached to a different loop`) — тогда берут асинхронный клиент в том же цикле `pytest-asyncio`:\n```python\ntransport = ASGITransport(app=app)\nasync with AsyncClient(\n    transport=transport,\n    base_url='http://test'\n) as client:\n    resp = await client.get('/items')\n```\nДля запуска `lifespan` синхронный `TestClient` обязательно открывают через `with TestClient(app) as client:`",
    "trap": "Создавать `client = TestClient(app)` без `with` и удивляться, почему код старта из `lifespan` не выполнился."
  },
  {
    "id": "ti-pdg-11",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-269:4"
    ],
    "q": "Как в интеграционных тестах изолировать PostgreSQL между тестами через Transactional Rollback (без медленного `DROP/CREATE TABLE`)?",
    "answer": "Перед тестом открывают внешнее `connection` + транзакцию (`await conn.begin()`), а сессию привязывают к ней в режиме `join_transaction_mode='create_savepoint'`. Даже если тестируемый эндпоинт вызовет `session.commit()`, он закоммитит лишь внутренний `SAVEPOINT`.\n\nВ `teardown` фикстуры (после `yield`) выполняется `await outer_tx.rollback()` — БД за доли миллисекунды возвращается в идеально чистое состояние.",
    "trap": "Очищать таблицы после каждого теста через `DROP/CREATE` или не сбрасывать `app.dependency_overrides.clear()` в `finally` — тесты начнут зависеть от порядка запуска."
  },
  {
    "id": "ti-pdg-12",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-256:0"
    ],
    "q": "Что означает главное правило `unittest.mock.patch()`: «мокай там, где используется, а не где определено»?",
    "answer": "```python\n# app/service.py:\n# from app.pay import charge\nwith patch('app.service.charge') as m:\n    run_checkout()\n```\nКогда `app/service.py` делает `from app.pay import charge`, в его пространстве имён создаётся собственная локальная ссылка на функцию. Если пропатчить исходник `app.pay.charge`, ссылка внутри `app.service` останется указывать на реальную функцию, и тест сходит в живой API.",
    "trap": "Патчить исходный модуль определения `app.pay.charge` вместо места импорта `app.service.charge` — самая частая причина, почему «мок не сработал»."
  },
  {
    "id": "ti-pdg-13",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-256:6",
      "Ф-256:7",
      "Ф-256:11"
    ],
    "q": "Чем `return_value` отличается от `side_effect` в `Mock` / `AsyncMock`, и как проверить, что асинхронный клиент вызвали с нужными аргументами?",
    "answer": "```python\ngw.charge = AsyncMock(\n    side_effect=[\n        TimeoutError(),\n        {'ok': True},\n    ]\n)\n```\n• `return_value` всегда возвращает одно и то же значение.\n• `side_effect` позволяет бросить исключение (`TimeoutError`), проиграть **последовательность** результатов на каждом вызове (идеально для теста retry!) или подставить кастомную функцию.\n\nФакт вызова проверяют через `assert_awaited_once_with(...)` (для синхронного — `assert_called_once_with(...)`).",
    "trap": "Использовать обычный `MagicMock` вместо `AsyncMock` для `async def` метода — при `await` код упадёт с `TypeError` («object MagicMock can't be used in await»)."
  },
  {
    "id": "ti-pdg-14",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-256:10",
      "Ф-256:8"
    ],
    "q": "Зачем при мокировании передавать `autospec=True` (или использовать `create_autospec`) и какую ловушку он предотвращает?",
    "answer": "Обычный `MagicMock()` принимает любые выдуманные методы и любые аргументы: если в сервисе переименовали метод `charge()` → `charge_card()` или ошиблись в имени проверки (`assert_calle_once()`), тест без `autospec` всё равно останется **ложно зелёным**.\n\n`autospec=True` копирует реальную сигнатуру функции/класса и мгновенно падает с `AttributeError` / `TypeError` при рассинхронизации с настоящим кодом.",
    "trap": "Доверять зелёным тестам на «слепых» `MagicMock()` после рефакторинга сигнатуры сервиса — в продакшене код упадёт с `TypeError`."
  },
  {
    "id": "ti-pdg-15",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-203:0",
      "Ф-203:3",
      "Ф-203:5"
    ],
    "q": "Что такое Docker-контейнер на уровне ядра Linux (`Namespaces`, `cgroups`, `UnionFS` / CoW) и чем он отличается от виртуальной машины?",
    "answer": "Контейнер — это обычный изолированный процесс на **общем ядре хоста** (без гипервизора и гостевой ОС, старт за миллисекунды):\n• `Namespaces` изолируют видимость (PID, сеть, файловая система, пользователи).\n• `cgroups` ограничивают ресурсы (CPU, RAM, I/O).\n• `UnionFS` + **Copy-on-Write**: 20 контейнеров из одного образа делят общие read-only слои образа и выделяют место только под изменённые файлы в верхнем writable-слое.",
    "trap": "Считать, что Docker запускает отдельную операционную систему как VirtualBox — поэтому Linux-контейнер не может нативно запустить Windows-бинарник."
  },
  {
    "id": "ti-pdg-16",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-198:10",
      "Ф-198:11",
      "Ф-198:1"
    ],
    "q": "Зачем нужен `.dockerignore`, как работает `multi-stage build` и почему `RUN apt-get remove gcc` в отдельном слое НЕ уменьшает размер образа?",
    "answer": "• `.dockerignore` исключает `.git`, `.venv`, `__pycache__`, `.env` из build-контекста — ускоряет сборку, не ломает кэш и не даёт секретам попасть в образ.\n• Слои образа неизменяемы: удаление файла в следующем `RUN` лишь добавляет пометку «whiteout», а старый слой с `gcc` остаётся весить сотни мегабайт.\n• **Multi-stage**: в `builder` компилируют пакеты в `/opt/venv`, а в чистый `python:3.13-slim` копируют только готовый `/opt/venv` и код.",
    "trap": "Копировать весь код `COPY . .` раньше `pip install -r requirements.txt` — любое изменение одной строчки кода будет каждый раз сбрасывать кэш установки зависимостей."
  },
  {
    "id": "ti-pdg-17",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-198:8",
      "Ф-206:1",
      "Ф-206:3",
      "Ф-206:6"
    ],
    "q": "Почему Uvicorn в контейнере слушает `0.0.0.0` (а не `127.0.0.1`), чем опасен проброс `5432:5432` и как сервисы в Docker Compose находят друг друга?",
    "answer": "• `127.0.0.1` внутри контейнера — это его собственный loopback, недоступный снаружи; `--host 0.0.0.0` принимает трафик на всех сетевых интерфейсах контейнера.\n• Публикация `ports: [\"5432:5432\"]` открывает порт PostgreSQL на всех интерфейсах хоста (в интернет без фаервола) — локально привязывают `127.0.0.1:5432:5432`, а в проде вообще не публикуют.\n• Docker Compose создаёт `user-defined bridge` со встроенным DNS: сервисы обращаются друг к другу по имени сервиса (`postgres:5432`, `redis:6379`).",
    "trap": "Указать в `.env` контейнера API `DATABASE_HOST=localhost` — контейнер будет стучаться сам в себя вместо сервиса `db`."
  },
  {
    "id": "ti-pdg-18",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-207:0",
      "Ф-207:1",
      "Ф-207:2",
      "Ф-198:3"
    ],
    "q": "Чем `Named Volume`, `Bind Mount` и `tmpfs` отличаются в Docker, и в чём разница `exec form` vs `shell form` для `CMD`/`ENTRYPOINT`?",
    "answer": "• `Named Volume` (`pg_data:/var/lib/postgresql/data`) — управляется Docker, стандарт для хранения БД в проде.\n• `Bind Mount` (`./app:/app`) — прямая папка с хоста (удобно для hot-reload в dev).\n• `tmpfs` — хранение только в RAM хоста (временные секреты, быстрые кэши).\n\nВ `exec form` (`CMD [\"uvicorn\", \"app:app\"]`) процесс получает `PID 1` и напрямую ловит `SIGTERM`; в `shell form` (`CMD uvicorn ...`) запускается `/bin/sh -c`, который часто не передаёт `SIGTERM` приложению.",
    "trap": "Не подключить `Named Volume` к контейнеру PostgreSQL — после `docker compose down` вся база данных исчезнет вместе с контейнером."
  },
  {
    "id": "ti-pdg-19",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-193:3",
      "Ф-193:4",
      "Ф-193:5",
      "Ф-193:8",
      "Ф-193:9"
    ],
    "q": "Чем отличаются `git reset --soft`, `--mixed` и `--hard`, как спасти потерянный коммит через `git reflog`, и почему в `main` нужен `git revert`?",
    "answer": "• `reset --soft HEAD~1` — откатывает ветку, оставляя изменения в Staging (индексе).\n• `reset --mixed` (дефолт) — сбрасывает индекс, оставляя правки в рабочей папке.\n• `reset --hard` — стирает коммит, индекс и рабочую папку.\n\nЕсли ошибочно сделали `reset --hard`, `git reflog` хранит локальную историю перемещений `HEAD` — можно вернуться на нужный хэш. В публичной ветке `main` используют только `git revert`, который создаёт новый обратный коммит без переписывания истории.",
    "trap": "Делать `git reset` и `push --force` в общую ветку `main` — это ломает локальные копии и ветки всей команды."
  },
  {
    "id": "ti-pdg-20",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-193:11",
      "Ф-193:6"
    ],
    "q": "Когда в команде выбирают `merge`, `rebase` и `squash`, и почему `git push --force-with-lease` безопаснее обычного `--force`?",
    "answer": "• `rebase` — на своей локальной ветке перед PR, чтобы выровнять историю поверх свежего `main`.\n• `squash` — схлопывает десяток черновых `wip`/`fix` коммитов ветки в один чистый коммит при вливании PR.\n• `merge --no-ff` — сохраняет полную ветвистую историю фичи.\n\nПосле `rebase` личной ветки нужен `git push --force-with-lease`: он откажется перезаписать удалённую ветку, если кто-то из коллег успел запушить туда новый коммит.",
    "trap": "Отправлять ветку после `rebase` флагом `git push --force` — можно молча стереть коммиты напарника."
  },
  {
    "id": "ti-pdg-21",
    "stageId": "pytest_docker_git",
    "stageLabel": "6. pytest, Docker, Git",
    "syncCardKeys": [
      "Ф-209:0",
      "Ф-209:2",
      "Ф-208:1",
      "Ф-208:11"
    ],
    "q": "Почему «зелёные тесты локально» не заменяют `CI` (GitHub Actions), что должно быть в пайплайне и как там запускают тесты с PostgreSQL?",
    "answer": "Локально тесты часто опираются на забытый `.env`, старый `.venv` или локальную БД. `CI` (`.github/workflows/ci.yml`) на каждый PR поднимает чистый раннер и прогоняет линтер/форматтер (`ruff`), типизацию (`mypy`) и `pytest` с проверкой миграций.\n\nДля интеграционных тестов в GitHub Actions объявляют контейнер-сервис `services: postgres:` с `pg_isready` healthcheck и передают его `DATABASE_URL` в шаг `pytest`.",
    "trap": "Запускать в CI тесты FastAPI на SQLite вместо PostgreSQL — специфичные конструкции вроде `ON CONFLICT`, `JSONB`, `FOR UPDATE SKIP LOCKED` и миграции Alembic не проверятся."
  },
  {
    "id": "ti-case-1",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "На событие или слот осталось 1 место, но два пользователя нажали «Записаться» одновременно. Как не допустить овербукинга?",
    "answer": "```python\nstmt = (\n    select(Event)\n    .where(Event.id == eid)\n    .with_for_update()\n)\nevent = await session.scalar(stmt)\n\ncount = await count_confirmed(\n    session, eid\n)\nif count >= event.capacity:\n    raise ConflictError('Мест нет')\n```\nОткрываем транзакцию, блокируем родительскую запись (`SELECT ... FOR UPDATE`), пересчитываем подтверждённые записи, вставляем бронь и страхуемся `UNIQUE (event_id, user_id)` от дубля одного пользователя. При `IntegrityError` — `409 Conflict`.",
    "trap": "Обычный `SELECT count(*)` без `FOR UPDATE` даёт классическую гонку: оба запроса увидят `count = 9` при лимите `10` и оба вставят бронь.",
    "syncCardKeys": [
      "Ф-146:11",
      "Ф-159:0"
    ]
  },
  {
    "id": "ti-case-2",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Как атомарно списать 1 единицу ресурса (баланс или лимит пакета) в PostgreSQL без ухода в минус?",
    "answer": "```sql\nUPDATE balances\nSET remaining = remaining - 1\nWHERE id = :bid\n  AND status = 'active'\n  AND remaining >= 1\nRETURNING remaining;\n```\nЛучше избегать паттерна «прочитал в Python → проверил `if >= 1` → обновил». Условный `UPDATE ... WHERE remaining >= 1 RETURNING` (плюс `CHECK (remaining >= 0)` в схеме БД) выполняется атомарно под строковой блокировкой PostgreSQL: если вернулось 0 строк, ресурса недостаточно.",
    "trap": "Проверка остатка только на уровне Python-кода без `FOR UPDATE` или условия в `WHERE` при параллельных запросах загонит баланс в отрицательное значение.",
    "syncCardKeys": [
      "Ф-161:13"
    ]
  },
  {
    "id": "ti-case-3",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Платёжный шлюз или клиент прислал вебхук или запрос на оплату дважды из-за сетевого таймаута. Как гарантировать идемпотентность?",
    "answer": "Принимать уникальный `Idempotency-Key` (или `external_payment_id` от шлюза) с `UNIQUE`-ограничением в таблице платежей/идемпотентности. Вся операция идёт в одной транзакции: при повторном ключе (`IntegrityError` или найденная запись) не создаём второй платёж и не начисляем баланс повторно, а возвращаем ранее сохранённый статус и результат.",
    "trap": "Проверка `if exists` перед вставкой без `UNIQUE`-индекса в БД всё равно падает в гонке двух одновременных запросов.",
    "syncCardKeys": [
      "Ф-146:27"
    ]
  },
  {
    "id": "ti-case-4",
    "syncCardKeys": [
      "Ф-266:3",
      "Ф-266:0",
      "Ф-266:1"
    ],
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "q": "Пагинация больших списков: почему `OFFSET / LIMIT` плох на глубине и как работает Keyset (Cursor) pagination?",
    "answer": "При `OFFSET 100000 LIMIT 20` база всё равно читает и отбрасывает первые сто тысяч строк за линейное время `O(N)`, а при вставке новой записи строки сдвигаются и дублируются между страницами. Keyset-пагинация фильтрует по последнему виденному ключу — это всегда время `O(log N)` по индексу и стабильный результат:\n```sql\nSELECT * FROM items\nWHERE (created_at, id) < (:ts, :id)\nORDER BY created_at DESC, id DESC\nLIMIT 20;\n```",
    "trap": "Использовать keyset только по `created_at` без вторичного ключа `id`: при одинаковом времени создания записи на границе страницы пропадут."
  },
  {
    "id": "ti-case-5",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "Ваш сервис обращается к внешнему HTTP API (оплата, SMS, CRM). Какие защитные механизмы обязательны?",
    "answer": "Во-первых, всегда задавайте явные таймауты (`connect` и `read`) в `httpx.AsyncClient`. Во-вторых, никогда не держите открытую транзакцию БД на время внешнего HTTP-вызова, чтобы не исчерпать пул соединений.\n\nВ-третьих, ретраи с `Exponential Backoff` и `Full Jitter` делайте только на временные статусы (`429`, `502`, `503`, `504`) и только для идемпотентных операций (или с `Idempotency-Key`), иначе повторный `POST` может списать деньги дважды.",
    "trap": "Самая болезненная ошибка — делать внешний HTTP-вызов внутри транзакции БД: тормоза стороннего API мгновенно исчерпают пул соединений `PostgreSQL`.",
    "syncCardKeys": [
      "Ф-264:0",
      "Ф-264:6",
      "Ф-276:3"
    ]
  },
  {
    "id": "ti-case-6",
    "stageId": "sqlalchemy_alembic",
    "stageLabel": "5. SQLAlchemy & Alembic",
    "q": "Эндпоинт в проде начал отвечать 2–4 секунды вместо 50 мс. Какой ваш пошаговый алгоритм диагностики?",
    "answer": "1) Посмотреть логи и метрики, чтобы понять слой задержки: база данных, внешний API, сериализация или загрузка CPU и GIL.\n2) Посчитать число SQL-запросов на один HTTP-вызов и исключить проблему N+1.\n3) Взять самый медленный запрос из `pg_stat_statements` и прогнать для него `EXPLAIN (ANALYZE, BUFFERS)`.\n4) Проверить `pg_stat_activity` на висящие блокировки и исчерпание пула соединений.",
    "trap": "Гадать «на глаз» и сразу переписывать код или добавлять Redis-кэш до того, как локализована реальная причина задержки.",
    "syncCardKeys": [
      "Ф-279:4",
      "Ф-279:5",
      "Ф-274:0"
    ]
  },
  {
    "id": "tech_sql_not_in_null",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Почему `WHERE id NOT IN (SELECT assignee_id FROM tasks)` может вернуть 0 строк, и как написать запрос безопасно?",
    "answer": "Если подзапрос возвращает хотя бы один `NULL`, сравнение `id != NULL` даёт `UNKNOWN`, и всё выражение `NOT IN` отбрасывает каждую строку. Безопасная замена — `LEFT JOIN ... WHERE t.assignee_id IS NULL` или `NOT EXISTS`:\n```sql\nSELECT e.id, e.name\nFROM employees e\nWHERE NOT EXISTS (\n  SELECT 1 FROM tasks t\n  WHERE t.assignee_id = e.id\n);\n```",
    "trap": "Писать `NOT IN (SELECT nullable_col ...)` без фильтра `IS NOT NULL` — на продакшен-данных запрос молча вернёт пустой результат.",
    "syncCardKeys": [
      "Ф-148:7"
    ]
  },
  {
    "id": "tech_sql_window_functions",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Чем `ROW_NUMBER()`, `RANK()` и `DENSE_RANK()` отличаются на дублях, почему их нельзя фильтровать в `WHERE` и зачем вторичный ключ в `ORDER BY`?",
    "answer": "На значениях `(100, 100, 90)`: `ROW_NUMBER` → `1, 2, 3`; `RANK` → `1, 1, 3`; `DENSE_RANK` → `1, 1, 2`. Оконные функции вычисляются после `WHERE`, поэтому их оборачивают в `CTE` и фильтруют снаружи (`WHERE rn = 1`). Вторичный уникальный ключ (`ORDER BY paid_at DESC, id DESC`) гарантирует детерминированный выбор строки при совпадении дат.",
    "trap": "Ставить `ROW_NUMBER()` прямо в `WHERE` или сортировать только по `paid_at DESC` без уникального `id DESC`.",
    "syncCardKeys": [
      "Ф-150:0",
      "Ф-150:2",
      "Ф-150:3",
      "Ф-150:5"
    ]
  },
  {
    "id": "tech_sql_partial_index",
    "stageId": "sql_postgres",
    "stageLabel": "3. PostgreSQL и SQL",
    "q": "Зачем в PostgreSQL нужен частичный индекс (`CREATE INDEX ... WHERE ...`) и когда планировщик его использует?",
    "answer": "Частичный индекс хранит только строки, удовлетворяющие условию `WHERE` (например, `WHERE is_active = true AND is_premium = true`). Он кратно меньше по размеру, быстрее обновляется при записи и лучше держится в кэше, но планировщик применит его только если условие запроса логически покрывается предикатом индекса.",
    "trap": "Создать частичный индекс с `WHERE is_active = true`, а в `SELECT` забыть указать `is_active = true` — планировщик пойдёт в `Seq Scan`.",
    "syncCardKeys": [
      "Ф-158:12"
    ]
  },
  {
    "id": "tech_fastapi_jwt_refresh",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic",
    "q": "Из чего состоит JWT, как его безопасно верифицировать и как реализовать отзыв (logout) при stateless-токенах?",
    "answer": "Формат `header.payload.signature` в `base64url` (payload не зашифрован — секреты туда не кладут). При проверке сравнивают подпись через `hmac.compare_digest` и проверяют `exp >= now`. Для отзыва используют короткоживущий `access`-токен + `refresh`-токен с ротацией и хранением отозванных `jti` / активных `refresh` в `Redis`.",
    "trap": "Сравнивать подпись обычным `==` (уязвимость к timing-атаке), забыть проверку `exp` или хранить пароли в payload.",
    "syncCardKeys": [
      "Ф-118:8",
      "Ф-118:9",
      "Ф-118:10"
    ]
  },
  {
    "id": "ti-case-7",
    "stageId": "fastapi_pydantic",
    "stageLabel": "4. FastAPI & Pydantic · GIL и Async",
    "q": "Когда на Python-бэкенде нужен `asyncio`, когда `threading`, а когда `multiprocessing` — и как на это влияет `GIL`?",
    "answer": "`GIL` в CPython не даёт двум потокам одного процесса одновременно исполнять Python-байткод, но отпускается на время операций ввода-вывода (сеть, сокеты, БД, диск).\n\nПоэтому выбор простой: тысячи сетевых I/O-запросов с неблокирующими драйверами — это `asyncio`; синхронный I/O (`requests`, `psycopg2`) — потоки (`threading` / `threadpool`); тяжёлые CPU-вычисления — `multiprocessing` или отдельные воркеры очереди задач (`Celery`).",
    "trap": "Частая ошибка — говорить, что `asyncio` ускоряет CPU-вычисления или использует несколько ядер. На самом деле `asyncio` работает в одном потоке и блокируется тяжёлым CPU-кодом.",
    "syncCardKeys": [
      "Ф-076:0",
      "Ф-076:2",
      "Ф-076:5"
    ]
  }
];

function formatTechCardRichHTML(rawStr){
  const s = String(rawStr || '');
  if(!s) return '';
  const jvsMatch = s.trim().match(/^❌\s*Подход Junior:\s*([\s\S]+?)\n\s*✅\s*Подход Senior:\s*([\s\S]+)$/i);
  if(jvsMatch){
    const jrHtml = formatTechCardRichHTML(jvsMatch[1].trim());
    const srHtml = formatTechCardRichHTML(jvsMatch[2].trim());
    return `<div class="jvs-grid"><div class="jvs-card jvs-card--junior"><div class="jvs-title"><span class="jvs-icon jvs-icon--jr" aria-hidden="true">✕</span>Подход Junior</div><div>${jrHtml}</div></div><div class="jvs-card jvs-card--senior"><div class="jvs-title"><span class="jvs-icon jvs-icon--sr" aria-hidden="true">✓</span>Подход Senior</div><div>${srHtml}</div></div></div>`;
  }
  const blocks = [];
  const withPlaceholders = s.replace(/```([a-z0-9_+-]+)?\s*([\s\S]*?)```/gi, function(_, lang, codeInner){
    const token = '\uE000TICODEBLOCK' + blocks.length + '\uE001';
    const trimmed = String(codeInner || '').replace(/^\n+|\n+$/g, '');
    const decoded = (typeof _decodeCodeEntities === 'function')
      ? _decodeCodeEntities(trimmed)
      : trimmed.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#x27;|&#0?39;/g, "'");
    const escaped = escapeHtmlStr(decoded);
    const highlighted = (typeof highlightSyntax === 'function')
      ? highlightSyntax(escaped, lang || '')
      : ((typeof highlightPythonTokens === 'function') ? highlightPythonTokens(escaped) : escaped);
    blocks.push(`<pre class="quiz-question-code fc-code-block notranslate" translate="no" style="margin:10px 0 4px;text-align:left;"><code class="notranslate" translate="no">${highlighted}</code></pre>`);
    return token;
  });
  let html = (typeof formatRichInlineText === 'function')
    ? formatRichInlineText(withPlaceholders)
    : escapeHtmlStr(withPlaceholders);
  const boldVault = [];
  html = html.replace(/<pre\b[^>]*>[\s\S]*?<\/pre>|<code\b[^>]*>[\s\S]*?<\/code>|<span\s+class="math-formula"[^>]*>[\s\S]*?<\/span>|<[^>]+>/gi, function(m){
    const tok = '\uE000TIBOLDMASK' + boldVault.length + '\uE001';
    boldVault.push(m);
    return tok;
  });
  html = html.replace(/\*\*([^*\n]+)\*\*/g, '<strong style="color:var(--ink);font-weight:700;">$1</strong>');
  boldVault.forEach((mHtml, idx) => {
    html = html.split('\uE000TIBOLDMASK' + idx + '\uE001').join(mHtml);
  });
  html = html.replace(/\n/g, '<br>');
  blocks.forEach((bHtml, idx) => {
    html = html.split('\uE000TICODEBLOCK' + idx + '\uE001').join(bHtml);
  });
  return html;
}

function splitTechTheoryIntoChunks(rawStr){
  const s = String(rawStr || '').trim();
  if(!s) return [''];

  const codeBlocks = [];
  const masked = s.replace(/```(?:[a-z0-9_+-]+)?\s*[\s\S]*?```/gi, function(m){
    const token = '\uE000TIQCODE' + codeBlocks.length + '\uE001';
    codeBlocks.push(m);
    return '\n' + token + '\n';
  });

  function splitLineAfterColons(line){
    if(/^\uE000TIQCODE\d+\uE001$/.test(line)) return [line];
    const inlineCodes = [];
    const maskedLine = line.replace(/`[^`]+`/g, function(m){
      const tok = '\uE000TIICODE' + inlineCodes.length + '\uE001';
      inlineCodes.push(m);
      return tok;
    });

    const out = [];
    let rest = maskedLine.trim();
    const inlineColonRe = /^([\s\S]*?:(?:\*\*|__|`|»|")?)\s+(\S[\s\S]*)$/;
    while(true){
      const m = rest.match(inlineColonRe);
      if(!m) break;
      const left = m[1].trim();
      const right = m[2].trim();
      if(/(?:https?|ftp|ws|file):$/i.test(left) || (/\d:$/.test(left) && /^\d/.test(right))) break;
      const leftPlain = left.replace(/\uE000TIICODE\d+\uE001/g, 'code').replace(/\*\*/g, '').trim();
      const boldStars = (left.match(/\*\*/g) || []).length;
      if(leftPlain.length >= 2 && leftPlain.length <= 130 && right.length >= 2 && boldStars % 2 === 0){
        out.push(left);
        rest = right;
        continue;
      }
      break;
    }
    if(rest) out.push(rest);
    return out.map(part => part.replace(/\uE000TIICODE(\d+)\uE001/g, (_, idx) => inlineCodes[Number(idx)] || ''));
  }

  const paragraphs = masked.split(/\n\s*\n+/).map(p => p.trim()).filter(Boolean);
  const rawChunks = [];
  const itemStartRe = /^(?:\d+[\.)]\s+|[-•—–*]\s+|[✓✔✅❌⚠️🎯🔥💡📌]\s*|\uE000TIQCODE\d+\uE001$)/;
  const boldLeadRe = /^\*\*[^*]{2,80}\*\*\s*(?:[:—–-]|→|$)/;
  const colonEndRe = /:(?:\*\*|__|`|»|")?\s*$/;

  for(const para of paragraphs){
    if(/^❌\s*Подход Junior:/i.test(para) && /\n\s*✅\s*Подход Senior:/i.test(para)){
      rawChunks.push(para);
      continue;
    }
    const rawLines = para.split('\n').map(l => l.trim()).filter(Boolean);
    const lines = [];
    for(const rl of rawLines){
      lines.push(...splitLineAfterColons(rl));
    }
    let cur = [];
    for(const line of lines){
      const isCodeToken = /^\uE000TIQCODE\d+\uE001$/.test(line);
      const prevEndedColon = cur.length > 0 && colonEndRe.test(cur[cur.length - 1]);
      const isBoundary = isCodeToken || prevEndedColon || itemStartRe.test(line) || (cur.length > 0 && boldLeadRe.test(line));
      if(cur.length > 0 && isBoundary){
        rawChunks.push(cur.join('\n'));
        cur = [line];
      } else {
        cur.push(line);
      }
    }
    if(cur.length > 0) rawChunks.push(cur.join('\n'));
  }

  let finalChunks = rawChunks;
  if(finalChunks.length === 1 && finalChunks[0].length > 360 && !/\uE000TIQCODE\d+\uE001/.test(finalChunks[0])){
    const sentences = finalChunks[0].split(/(?<=[.!?])\s+/).filter(Boolean);
    if(sentences.length >= 2){
      const mid = Math.ceil(sentences.length / 2);
      finalChunks = [sentences.slice(0, mid).join(' '), sentences.slice(mid).join(' ')];
    }
  }

  const restored = finalChunks.map(ch =>
    ch.replace(/\uE000TIQCODE(\d+)\uE001/g, (_, idx) => codeBlocks[Number(idx)] || '')
  ).filter(Boolean);

  return restored.length ? restored : [s];
}

function _decorateTechTheoryStepHtml(rawHtml){
  const s = String(rawHtml || '');
  if(!s) return '';
  return (typeof decorateCodeBlocksWithRunBtn === 'function')
    ? decorateCodeBlocksWithRunBtn(s)
    : s;
}

function _insertBeforeJvsGrid(baseHtml, extraHtml){
  const extra = String(extraHtml || '').trim();
  if(!extra) return String(baseHtml || '');
  const src = String(baseHtml || '');
  const jvsPos = src.search(/<div\s+class=["']jvs-grid["']/i);
  if(jvsPos !== -1){
    return src.slice(0, jvsPos) + extra + '\n' + src.slice(jvsPos);
  }
  return src + '\n' + extra;
}

function resolveTechTheorySteps(item){
  if(!item) return [{ title: '', html: '' }];
  const out = [];
  const rawSteps = Array.isArray(item.steps) ? item.steps : null;
  if(rawSteps && rawSteps.length > 0){
    const notesPool = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED) ? ALL_NOTES_COMBINED : {};
    rawSteps.forEach(entry => {
      if(!entry) return;
      if(typeof entry.ref === 'string' && entry.ref){
        const kId = (typeof sanitizeAcademyKey === 'function') ? sanitizeAcademyKey(entry.ref, 'К-') : entry.ref.trim();
        const noteObj = notesPool[kId];
        const noteSteps = (noteObj && Array.isArray(noteObj.steps)) ? noteObj.steps : [];
        let idxs;
        if(Array.isArray(entry.steps) && entry.steps.length > 0){
          idxs = entry.steps.map(Number).filter(n => !Number.isNaN(n) && n >= 0 && n < noteSteps.length);
        } else if(typeof entry.stepIdx === 'number' && entry.stepIdx >= 0 && entry.stepIdx < noteSteps.length){
          idxs = [entry.stepIdx];
        } else {
          idxs = noteSteps.map((_, i) => i);
        }
        if(Array.isArray(entry.exclude) && entry.exclude.length > 0){
          const exSet = new Set(entry.exclude.map(Number));
          idxs = idxs.filter(i => !exSet.has(i));
        }
        idxs.forEach((si, posInRef) => {
          const srcStep = noteSteps[si];
          if(!srcStep) return;
          let html = String(srcStep.html || '');
          if(entry.stripJvs){
            html = html.replace(/<div\s+class=["']jvs-grid["'][\s\S]*?<\/div>\s*<\/div>\s*<\/div>/gi, '').trim();
          }
          if(entry.appendHtml && posInRef === idxs.length - 1){
            html = _insertBeforeJvsGrid(html, entry.appendHtml);
          }
          const customTitle = (entry.titleOverrides && entry.titleOverrides[si]) ? entry.titleOverrides[si] : (srcStep.title || '');
          out.push({
            title: customTitle,
            html: _decorateTechTheoryStepHtml(html),
            sourceNoteId: kId,
            sourceStepIndex: si
          });
        });
      } else if(typeof entry.html === 'string' && entry.html.trim()){
        out.push({
          title: entry.title || '',
          html: _decorateTechTheoryStepHtml(entry.html)
        });
      } else if(typeof entry.markdown === 'string' && entry.markdown.trim()){
        const mdHtml = (typeof formatTechCardRichHTML === 'function')
          ? formatTechCardRichHTML(entry.markdown)
          : escapeHtmlStr(entry.markdown);
        const heading = entry.title ? `<h4>${escapeHtmlStr(entry.title)}</h4>\n` : '';
        out.push({
          title: entry.title || '',
          html: heading + mdHtml
        });
      } else if(entry.jvs && typeof entry.jvs === 'object'){
        const badTxt = escapeHtmlStr(entry.jvs.bad || '');
        const goodTxt = escapeHtmlStr(entry.jvs.good || '');
        out.push({
          title: entry.heading || 'Сравнение подходов',
          html: `<div class="jvs-grid"><div class="jvs-card jvs-junior"><div class="jvs-head">Junior</div><p>${badTxt}</p></div><div class="jvs-card jvs-senior"><div class="jvs-head">Senior</div><p>${goodTxt}</p></div></div>`
        });
      } else if(typeof entry.text === 'string' && entry.text.trim()){
        const cleanH = String(entry.heading || '').replace(/^\d+[\.\)]\s*/, '');
        const hTag = cleanH ? `<h4>${escapeHtmlStr(cleanH)}</h4>\n` : '';
        out.push({
          title: cleanH,
          html: `${hTag}<p>${escapeHtmlStr(entry.text)}</p>`
        });
      }
    });
  }
  if(out.length > 0) return out;
  const chunks = splitTechTheoryIntoChunks(item.detail || item.summary || '');
  return chunks.map(ch => ({
    title: '',
    html: (typeof formatTechCardRichHTML === 'function') ? formatTechCardRichHTML(ch) : escapeHtmlStr(ch)
  }));
}
window.resolveTechTheorySteps = resolveTechTheorySteps;

function resolveTechTheoryBeads(item){
  if(!item) return [{ title: '', html: '' }];
  const rawSteps = Array.isArray(item.steps) ? item.steps : null;
  if(!rawSteps || rawSteps.length === 0){
    const fallbackSteps = resolveTechTheorySteps(item);
    if(fallbackSteps.length <= 1) return fallbackSteps;
    return [{
      title: String(item.title || '').trim(),
      html: fallbackSteps.map(s => (s && s.html) ? s.html : '').filter(Boolean).join('\n')
    }];
  }
  const notesPool = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED) ? ALL_NOTES_COMBINED : {};
  const cleanTitle = (t) => String(t || '')
    .replace(/^К-\d+\s*[:·•\-]\s*/i, '')
    .replace(/^\d+[\.\)\s\-·•]+\s*/, '')
    .trim();
  const formatSubHeading = (sub) => (typeof formatRichInlineText === 'function')
    ? formatRichInlineText(sub)
    : escapeHtmlStr(sub);
  const ensureHeading = (htmlStr, subTitle, parentTitle) => {
    const h = String(htmlStr || '').trim();
    if(!h) return '';
    const sub = cleanTitle(subTitle);
    const par = cleanTitle(parentTitle);
    if(!sub) return h;
    if(par && sub.toLowerCase() === par.toLowerCase()) return h;
    if(/^\s*<h[1-4]\b/i.test(h)) return h;
    return `<h4>${formatSubHeading(sub)}</h4>\n${h}`;
  };

  const entryUnits = [];
  rawSteps.forEach(entry => {
    if(!entry) return;
    const subItems = resolveTechTheorySteps({ steps: [entry] }).filter(s => s && String(s.html || '').trim());
    if(subItems.length === 0) return;
    let unitTitle = cleanTitle(entry.beadTitle || entry.title || entry.heading || '');
    if(!unitTitle && typeof entry.ref === 'string' && entry.ref){
      const kId = (typeof sanitizeAcademyKey === 'function') ? sanitizeAcademyKey(entry.ref, 'К-') : entry.ref.trim();
      const noteObj = notesPool[kId];
      if(subItems.length === 1 && cleanTitle(subItems[0].title)){
        unitTitle = cleanTitle(subItems[0].title);
      } else if(noteObj && cleanTitle(noteObj.title)){
        unitTitle = cleanTitle(noteObj.title);
      } else if(cleanTitle(subItems[0].title)){
        unitTitle = cleanTitle(subItems[0].title);
      }
    }
    if(!unitTitle) unitTitle = cleanTitle(item.title || '');
    const groupName = (typeof entry.beadGroup === 'string' && entry.beadGroup.trim()) ? entry.beadGroup.trim() : '';
    entryUnits.push({
      group: groupName,
      title: unitTitle,
      subItems
    });
  });

  if(entryUnits.length === 0){
    return resolveTechTheorySteps(item);
  }

  const beads = [];
  entryUnits.forEach(u => {
    const prev = beads.length > 0 ? beads[beads.length - 1] : null;
    if(u.group && prev && prev.group === u.group){
      prev.parts.push(u);
    } else {
      beads.push({
        group: u.group,
        title: u.group || u.title,
        parts: [u]
      });
    }
  });

  return beads.map(b => {
    const beadTitle = cleanTitle(b.title || item.title || '');
    const isSingleSub = (b.parts.length === 1 && b.parts[0].subItems.length === 1);
    const htmlPieces = [];
    b.parts.forEach(part => {
      part.subItems.forEach(sub => {
        const chunkHtml = isSingleSub
          ? String(sub.html || '').trim()
          : ensureHeading(sub.html, sub.title || part.title, beadTitle);
        if(chunkHtml) htmlPieces.push(chunkHtml);
      });
    });
    return {
      title: beadTitle,
      html: htmlPieces.join('\n')
    };
  });
}
window.resolveTechTheoryBeads = resolveTechTheoryBeads;

function getTechTheorySectionChunks(secObj, fallbackTitle){
  const rawTitle = String((secObj && secObj.title) || fallbackTitle || '')
    .replace(/^К-\d+\s*[:·•\-]\s*/i, '')
    .replace(/^\d+[\.\)\s\-·•]+\s*/, '')
    .trim();
  const rawHtml = String((secObj && secObj.html) || '').trim();
  if(!rawHtml){
    return { title: rawTitle, chunks: [''] };
  }
  if(typeof splitStepHtmlIntoChunks === 'function'){
    const parts = splitStepHtmlIntoChunks(rawHtml, rawTitle)
      .map(p => String(p || '').trim())
      .filter(Boolean);
    if(parts.length > 0){
      return { title: rawTitle, chunks: parts };
    }
  }
  return { title: rawTitle, chunks: [rawHtml] };
}
window.getTechTheorySectionChunks = getTechTheorySectionChunks;

function resolveTechTheoryChunks(item){
  const steps = resolveTechTheorySteps(item);
  if(typeof splitStepHtmlIntoChunks !== 'function') return steps;
  const out = [];
  const itemTitle = (item && typeof item.title === 'string') ? item.title : '';
  steps.forEach((st, stIdx) => {
    const rawHtml = (st && typeof st.html === 'string') ? st.html.trim() : '';
    if(!rawHtml) return;
    const stepTitle = (st && st.title) ? st.title : (stIdx === 0 ? itemTitle : '');
    const titleToStrip = (stIdx === 0 && itemTitle) ? itemTitle : '';
    const parts = splitStepHtmlIntoChunks(rawHtml, titleToStrip);
    parts.forEach(partHtml => {
      const trimmed = String(partHtml || '').trim();
      if(!trimmed) return;
      out.push({
        title: stepTitle,
        html: trimmed,
        sourceNoteId: st.sourceNoteId
      });
    });
  });
  return out.length > 0 ? out : steps;
}
window.resolveTechTheoryChunks = resolveTechTheoryChunks;

function isTechTheoryBaseReadOnPath(item){
  const ids = (item && Array.isArray(item.syncNoteIds)) ? item.syncNoteIds.filter(Boolean) : [];
  if(!ids.length || typeof state === 'undefined' || !state || !Array.isArray(state.readNotes)){
    return { allRead: false, doneCount: 0, totalCount: ids.length };
  }
  const norm = ids.map(k => (typeof sanitizeAcademyKey === 'function') ? sanitizeAcademyKey(k, 'К-') : String(k).trim());
  const readSet = new Set(state.readNotes);
  const doneCount = norm.filter(k => readSet.has(k)).length;
  return { allRead: doneCount === norm.length, doneCount, totalCount: norm.length };
}
window.isTechTheoryBaseReadOnPath = isTechTheoryBaseReadOnPath;

function syncInterviewNoteIdsToAcademy(syncIds, sourceTag){
  if(typeof state === 'undefined' || !state) return { anyNewNote: false, stateMutated: false };
  if(typeof ensureExtendedState === 'function') ensureExtendedState();
  state.readNotes = Array.isArray(state.readNotes) ? state.readNotes : [];
  state.completedNoteSteps = (state.completedNoteSteps && typeof state.completedNoteSteps === 'object') ? state.completedNoteSteps : {};
  state.noteSrs = (state.noteSrs && typeof state.noteSrs === 'object') ? state.noteSrs : {};

  const ids = Array.isArray(syncIds) ? syncIds : [];
  const today = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const baseInterval = (typeof NOTE_SRS_SCHEDULE !== 'undefined' && Array.isArray(NOTE_SRS_SCHEDULE) && NOTE_SRS_SCHEDULE[0]) ? NOTE_SRS_SCHEDULE[0] : 1;
  const nextDue = (typeof addDaysToDateKey === 'function') ? addDaysToDateKey(today, baseInterval) : today;
  const notesPool = (typeof ALL_NOTES_COMBINED !== 'undefined' && ALL_NOTES_COMBINED) ? ALL_NOTES_COMBINED : {};

  let anyNewNote = false;
  let stateMutated = false;

  ids.forEach(rawKid => {
    const kId = (typeof sanitizeAcademyKey === 'function') ? sanitizeAcademyKey(rawKid, 'К-') : String(rawKid || '').trim();
    if(!kId) return;
    if(!state.readNotes.includes(kId)){
      state.readNotes.push(kId);
      anyNewNote = true;
      stateMutated = true;
    }
    const noteObj = notesPool[kId];
    const stepsLen = (noteObj && Array.isArray(noteObj.steps) && noteObj.steps.length > 0) ? noteObj.steps.length : 1;
    for(let si = 0; si < stepsLen; si++){
      const stepKey = `${kId}:${si}`;
      if(!state.completedNoteSteps[stepKey]){
        state.completedNoteSteps[stepKey] = true;
        stateMutated = true;
      }
    }
    if(!state.noteSrs[kId]){
      state.noteSrs[kId] = {
        step: 0,
        interval: baseInterval,
        lastReview: today,
        dueDate: nextDue,
        reviewCount: 1,
        mastered: false,
        stepsCountAtRead: stepsLen,
        syncedFrom: sourceTag || 'tech_interview',
        skipNotesReview: true
      };
      stateMutated = true;
    }
  });

  return { anyNewNote, stateMutated };
}
window.syncInterviewNoteIdsToAcademy = syncInterviewNoteIdsToAcademy;

function propagateTechNoteReadToAcademy(tiState, stObj, theoryIdx, item){
  if(!stObj || !item) return false;
  if(typeof state === 'undefined' || !state) return false;
  if(tiState){
    tiState.xpAwardedTheory = (tiState.xpAwardedTheory && typeof tiState.xpAwardedTheory === 'object') ? tiState.xpAwardedTheory : {};
  }

  const syncRes = syncInterviewNoteIdsToAcademy(item.syncNoteIds, 'tech_interview');
  let anyNewNote = syncRes.anyNewNote;
  let stateMutated = syncRes.stateMutated;

  const theoryKey = `${stObj.id}:theory:${theoryIdx}`;
  const alreadyRewarded = Boolean(tiState && tiState.xpAwardedTheory && tiState.xpAwardedTheory[theoryKey]);
  if(!alreadyRewarded){
    if(tiState) tiState.xpAwardedTheory[theoryKey] = true;
    if(typeof awardXp === 'function'){
      awardXp(15);
      stateMutated = true;
    }
  }

  if(stateMutated){
    window.__noteSrsStatsMemo = null;
    window.__srsStatsMemo = null;
    window.__srsDailyMemo = null;
    if(typeof saveState === 'function') saveState(state);
  }
  return anyNewNote || !alreadyRewarded;
}
window.propagateTechNoteReadToAcademy = propagateTechNoteReadToAcademy;

function propagateHrNoteReadToAcademy(noteObj){
  if(!noteObj || !noteObj.id) return false;
  if(typeof state === 'undefined' || !state) return false;
  if(typeof ensureExtendedState === 'function') ensureExtendedState();
  state.hrReadNotes = (state.hrReadNotes && typeof state.hrReadNotes === 'object') ? state.hrReadNotes : {};
  state.hrXpAwardedNotes = (state.hrXpAwardedNotes && typeof state.hrXpAwardedNotes === 'object') ? state.hrXpAwardedNotes : {};

  let stateMutated = false;
  if(!state.hrReadNotes[noteObj.id]){
    state.hrReadNotes[noteObj.id] = true;
    stateMutated = true;
  }

  const syncRes = syncInterviewNoteIdsToAcademy(noteObj.syncNoteIds, 'hr_screening');
  if(syncRes.stateMutated) stateMutated = true;

  const alreadyRewarded = Boolean(state.hrXpAwardedNotes[noteObj.id]);
  if(!alreadyRewarded){
    state.hrXpAwardedNotes[noteObj.id] = true;
    if(typeof awardXp === 'function'){
      awardXp(15);
      stateMutated = true;
    }
  }

  if(stateMutated){
    window.__noteSrsStatsMemo = null;
    window.__srsStatsMemo = null;
    window.__srsDailyMemo = null;
    if(typeof saveState === 'function') saveState(state);
  }
  return syncRes.anyNewNote || !alreadyRewarded;
}
window.propagateHrNoteReadToAcademy = propagateHrNoteReadToAcademy;

function getHrNotesOrderedList(){
  if(typeof HR_NOTES === 'undefined' || !Array.isArray(HR_NOTES)) return [];
  const byId = new Map();
  HR_NOTES.forEach(n => { if(n && n.id) byId.set(n.id, n); });
  const ordered = [];
  const seen = new Set();
  if(typeof HR_SCREENING_PATH !== 'undefined' && Array.isArray(HR_SCREENING_PATH)){
    HR_SCREENING_PATH.forEach(st => {
      (Array.isArray(st && st.noteIds) ? st.noteIds : []).forEach(nid => {
        if(byId.has(nid) && !seen.has(nid)){
          ordered.push(byId.get(nid));
          seen.add(nid);
        }
      });
    });
  }
  HR_NOTES.forEach(n => {
    if(n && n.id && !seen.has(n.id)){
      ordered.push(n);
      seen.add(n.id);
    }
  });
  return ordered;
}
window.getHrNotesOrderedList = getHrNotesOrderedList;

const TECH_INTERVIEW_THEORY_REV = 1;

function getDefaultTechInterviewState(){
  return {
    activeMode: 'hr',
    subView: 'path',
    selectedStageId: 'all',
    tasksFilter: 'all',
    activeTaskId: null,
    noteStageId: 'project_defense',
    lessonStageId: 'project_defense',
    lessonStepIdx: 0,
    lessonSectionIdx: 0,
    lessonChunkIdx: 0,
    theoryRev: TECH_INTERVIEW_THEORY_REV,
    readNotes: {},
    readSteps: {},
    readTheorySections: {},
    xpAwardedTheory: {},
    completedStages: {},
    knownCards: {},
    cardRatings: {},
    srs: {},
    cardIndex: 0,
    cardFlipped: false,
    sprintFinished: false,
    cardOrder: null,
    cardOrderFilter: null,
    hidePathKnown: false,
    cardOrderHidePath: false,
    updatedAt: 0
  };
}

function sanitizeTechInterviewState(raw){
  const def = getDefaultTechInterviewState();
  const hasRaw = !!(raw && typeof raw === 'object' && !Array.isArray(raw));
  const s = hasRaw ? Object.assign({}, def, raw) : def;
  s.activeMode = (s.activeMode === 'tech') ? 'tech' : 'hr';
  s.subView = (s.subView === 'cards' || s.subView === 'tasks' || s.subView === 'lesson' || s.subView === 'srs') ? s.subView : (s.subView === 'notes' ? 'lesson' : 'path');
  const validStageIds = ['all', 'weak'].concat(TECH_INTERVIEW_STAGES.map(st => st.id));
  if(!validStageIds.includes(s.selectedStageId)) s.selectedStageId = 'all';
  const validTasksFilters = ['all', 'todo', 'done'].concat(TECH_INTERVIEW_STAGES.map(st => st.id));
  if(!validTasksFilters.includes(s.tasksFilter)) s.tasksFilter = 'all';
  s.activeTaskId = (s.activeTaskId !== null && s.activeTaskId !== undefined && !isNaN(parseInt(s.activeTaskId, 10))) ? parseInt(s.activeTaskId, 10) : null;
  const stageOnlyIds = TECH_INTERVIEW_STAGES.map(st => st.id);
  if(!stageOnlyIds.includes(s.noteStageId)) s.noteStageId = stageOnlyIds[0] || 'project_defense';
  if(!stageOnlyIds.includes(s.lessonStageId)) s.lessonStageId = stageOnlyIds[0] || 'project_defense';
  s.lessonStepIdx = Math.max(0, parseInt(s.lessonStepIdx, 10) || 0);
  s.lessonSectionIdx = Math.max(0, parseInt(s.lessonSectionIdx, 10) || 0);
  s.lessonChunkIdx = Math.max(0, parseInt(s.lessonChunkIdx, 10) || 0);
  const rawHasRev = hasRaw && Object.prototype.hasOwnProperty.call(raw, 'theoryRev');
  s.theoryRev = rawHasRev ? Math.max(0, parseInt(raw.theoryRev, 10) || 0) : (hasRaw ? 0 : TECH_INTERVIEW_THEORY_REV);
  s.readNotes = (s.readNotes && typeof s.readNotes === 'object' && !Array.isArray(s.readNotes)) ? Object.assign({}, s.readNotes) : {};
  s.readSteps = (s.readSteps && typeof s.readSteps === 'object' && !Array.isArray(s.readSteps)) ? Object.assign({}, s.readSteps) : {};
  s.readTheorySections = (s.readTheorySections && typeof s.readTheorySections === 'object' && !Array.isArray(s.readTheorySections)) ? Object.assign({}, s.readTheorySections) : {};
  s.xpAwardedTheory = (s.xpAwardedTheory && typeof s.xpAwardedTheory === 'object' && !Array.isArray(s.xpAwardedTheory)) ? Object.assign({}, s.xpAwardedTheory) : {};
  s.completedStages = (s.completedStages && typeof s.completedStages === 'object' && !Array.isArray(s.completedStages)) ? Object.assign({}, s.completedStages) : {};
  s.knownCards = (s.knownCards && typeof s.knownCards === 'object' && !Array.isArray(s.knownCards)) ? Object.assign({}, s.knownCards) : {};
  s.cardRatings = (s.cardRatings && typeof s.cardRatings === 'object' && !Array.isArray(s.cardRatings)) ? Object.assign({}, s.cardRatings) : {};
  s.srs = (s.srs && typeof s.srs === 'object' && !Array.isArray(s.srs)) ? Object.assign({}, s.srs) : {};
  s.cardIndex = Math.max(0, parseInt(s.cardIndex, 10) || 0);
  s.cardFlipped = !!s.cardFlipped;
  s.sprintFinished = !!s.sprintFinished;
  s.cardOrder = Array.isArray(s.cardOrder) ? s.cardOrder.slice() : null;
  s.cardOrderFilter = (typeof s.cardOrderFilter === 'string') ? s.cardOrderFilter : null;
  s.hidePathKnown = !!s.hidePathKnown;
  s.cardOrderHidePath = !!s.cardOrderHidePath;
  s.updatedAt = Number(s.updatedAt) || 0;
  return s;
}

function reconcileTechTheoryRevision(tiState, targetRev, persist){
  if(!tiState || typeof tiState !== 'object') return false;
  const minRev = Math.max(TECH_INTERVIEW_THEORY_REV, parseInt(targetRev, 10) || 0);
  const curRev = Math.max(0, parseInt(tiState.theoryRev, 10) || 0);
  if(curRev >= minRev) return false;

  // Сбрасываем только отметки прочитанности обновлённых конспектов техсобеса,
  // сохраняя изученные карточки, задачи IDE, SRS карточек/задач и xpAwardedTheory.
  tiState.readNotes = {};
  tiState.readTheorySections = {};
  tiState.completedStages = {};
  const nextReadSteps = {};
  Object.keys(tiState.readSteps || {}).forEach(k => {
    if(tiState.readSteps[k] && !String(k).includes(':theory:')){
      nextReadSteps[k] = true;
    }
  });
  tiState.readSteps = nextReadSteps;
  if(tiState.srs && typeof tiState.srs === 'object'){
    Object.keys(tiState.srs).forEach(k => {
      if(String(k).startsWith('theory:')){
        delete tiState.srs[k];
      }
    });
  }
  tiState.lessonSectionIdx = 0;
  tiState.lessonChunkIdx = 0;
  tiState.theoryRev = minRev;
  if(persist && typeof saveTechInterviewState === 'function'){
    saveTechInterviewState(tiState);
  }
  return true;
}

function loadTechInterviewState(){
  try{
    const raw = localStorage.getItem(TECH_INTERVIEW_STORE_KEY);
    if(raw){
      const parsed = JSON.parse(raw);
      const st = sanitizeTechInterviewState(parsed);
      if(reconcileTechTheoryRevision(st, TECH_INTERVIEW_THEORY_REV, false)){
        try{
          localStorage.setItem(TECH_INTERVIEW_STORE_KEY, JSON.stringify(st));
        }catch(_e2){}
      }
      return st;
    }
  }catch(_e){}
  return getDefaultTechInterviewState();
}

function saveTechInterviewState(nextState){
  const target = sanitizeTechInterviewState(nextState || techInterviewState);
  target.updatedAt = Date.now();
  techInterviewState = target;
  window.techInterviewState = techInterviewState;
  try{
    localStorage.setItem(TECH_INTERVIEW_STORE_KEY, JSON.stringify(target));
  }catch(_e){}
  return target;
}

const TI_TURBO_SRS_MS = {
  min10: 10 * 60 * 1000,
  h4: 4 * 60 * 60 * 1000,
  d1: 24 * 60 * 60 * 1000,
  d2: 2 * 24 * 60 * 60 * 1000,
  d3: 3 * 24 * 60 * 60 * 1000,
  d5: 5 * 24 * 60 * 60 * 1000,
  d6: 6 * 24 * 60 * 60 * 1000,
  d7: 7 * 24 * 60 * 60 * 1000,
  d12: 12 * 24 * 60 * 60 * 1000,
  d14: 14 * 24 * 60 * 60 * 1000
};

function formatTiTurboInterval(ms){
  const m = Math.round(ms / 60000);
  if(m < 60) return `${Math.max(1, m)} мин`;
  const h = Math.round(m / 60);
  if(h < 24) return `${h} ч`;
  const d = Math.round(h / 24);
  return `${d} дн.`;
}

function resolveTiTurboItemType(itemType, itemKey){
  if(itemType === 'task' || itemType === 'card' || itemType === 'theory') return itemType;
  const k = String(itemKey || '');
  if(k.startsWith('task:')) return 'task';
  if(k.startsWith('theory:')) return 'theory';
  return 'card';
}

function computeTiTurboNextDue(now, intervalMs){
  if(intervalMs < TI_TURBO_SRS_MS.d1) return now + intervalMs;
  const days = Math.max(1, Math.round(intervalMs / TI_TURBO_SRS_MS.d1));
  const d = new Date(now);
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + days);
  return d.getTime();
}

function computeTiTurboNext(entry, grade, itemType){
  const isTask = itemType === 'task';
  const reps = entry ? (Number(entry.reps) || 0) : 0;
  const prevMs = entry ? (Number(entry.intervalMs) || 0) : 0;
  const goodLadder = [TI_TURBO_SRS_MS.d1, TI_TURBO_SRS_MS.d3, TI_TURBO_SRS_MS.d6, TI_TURBO_SRS_MS.d12];

  if(grade === 'again'){
    return {
      intervalMs: isTask ? TI_TURBO_SRS_MS.d1 : TI_TURBO_SRS_MS.min10,
      reps: 0
    };
  }

  if(grade === 'hard'){
    if(isTask){
      if(reps <= 0) return { intervalMs: TI_TURBO_SRS_MS.d1, reps: 1 };
      const idx = Math.max(0, Math.min(goodLadder.length - 2, reps - 1));
      return { intervalMs: goodLadder[idx], reps: idx + 1 };
    }
    if(reps <= 0) return { intervalMs: TI_TURBO_SRS_MS.h4, reps: 0 };
    const idx = Math.max(0, Math.min(goodLadder.length - 2, reps - 1));
    return { intervalMs: goodLadder[idx], reps: idx + 1 };
  }

  if(grade === 'easy'){
    const easyLadder = isTask
      ? [TI_TURBO_SRS_MS.d3, TI_TURBO_SRS_MS.d7, TI_TURBO_SRS_MS.d14]
      : [TI_TURBO_SRS_MS.d2, TI_TURBO_SRS_MS.d5, TI_TURBO_SRS_MS.d12];
    const idx = Math.min(reps, easyLadder.length - 1);
    return { intervalMs: easyLadder[idx], reps: Math.min(goodLadder.length, reps + 1) };
  }

  // good: 1d -> 3d -> 6d -> 12d (cards/cheatsheets & IDE tasks)
  let idx = Math.min(reps, goodLadder.length - 1);
  if(reps > 0){
    while(idx < goodLadder.length - 1 && goodLadder[idx] <= prevMs){
      idx += 1;
    }
  }
  return { intervalMs: goodLadder[idx], reps: Math.min(goodLadder.length, idx + 1) };
}

function computeTiTurboNextIntervalMs(entry, grade, itemType){
  return computeTiTurboNext(entry, grade, itemType).intervalMs;
}

function isTechTurboSrsLocked(entry, now){
  const ts = (typeof now === 'number' && now > 0) ? now : Date.now();
  return Boolean(entry && Number(entry.nextDue) > ts);
}

function recordTechTurboSrs(tiState, itemKey, grade, itemType){
  if(!tiState || !itemKey) return null;
  tiState.srs = (tiState.srs && typeof tiState.srs === 'object') ? tiState.srs : {};
  const prev = tiState.srs[itemKey] || null;
  const now = Date.now();
  if(isTechTurboSrsLocked(prev, now)){
    return Object.assign({}, prev, { _locked: true });
  }
  const resolvedType = resolveTiTurboItemType(itemType, itemKey);
  const nextPlan = computeTiTurboNext(prev, grade, resolvedType);
  const nextEntry = {
    grade,
    reps: nextPlan.reps,
    lapses: (prev ? (Number(prev.lapses) || 0) : 0) + (grade === 'again' ? 1 : 0),
    intervalMs: nextPlan.intervalMs,
    nextDue: computeTiTurboNextDue(now, nextPlan.intervalMs),
    updatedAt: now
  };
  tiState.srs[itemKey] = nextEntry;
  if(resolvedType === 'task'){
    const turboTaskId = String(itemKey).replace(/^task:/, '');
    if(turboTaskId){
      if(grade === 'again' || grade === 'hard'){
        try { if(typeof _boostPeekedNoteRefsForTask === 'function') _boostPeekedNoteRefsForTask(turboTaskId, true); } catch(_e){}
      } else {
        try { if(typeof _clearOpenedNoteRefsForTask === 'function') _clearOpenedNoteRefsForTask(turboTaskId); } catch(_e){}
      }
    }
  }
  return nextEntry;
}

function hasTechTheoryErrorTrigger(entry){
  if(!entry || typeof entry !== 'object') return false;
  const fc = Array.isArray(entry.failedCards) ? entry.failedCards.length : 0;
  const ft = Array.isArray(entry.failedTasks) ? entry.failedTasks.length : 0;
  const pr = Number(entry.pressure) || 0;
  return Boolean(entry.errorTriggered || fc > 0 || ft > 0 || pr >= 1.0);
}
window.hasTechTheoryErrorTrigger = hasTechTheoryErrorTrigger;

function resolveTechTheoryTarget(itemType, itemId, fallbackStageId, fallbackTheoryIdx){
  const stages = (typeof TECH_INTERVIEW_STAGES !== 'undefined' && Array.isArray(TECH_INTERVIEW_STAGES)) ? TECH_INTERVIEW_STAGES : [];
  if(fallbackStageId && typeof fallbackTheoryIdx === 'number' && fallbackTheoryIdx >= 0){
    const fbStage = stages.find(s => s && s.id === fallbackStageId);
    if(fbStage && Array.isArray(fbStage.cheatsheet) && fbStage.cheatsheet[fallbackTheoryIdx]){
      return {
        stageId: fbStage.id,
        theoryIdx: fallbackTheoryIdx,
        theoryKey: `theory:${fbStage.id}:${fallbackTheoryIdx}`
      };
    }
  }
  const planMap = (typeof TECH_STAGE_LESSON_PLAN !== 'undefined' && TECH_STAGE_LESSON_PLAN) ? TECH_STAGE_LESSON_PLAN : {};
  if(itemType === 'card' && itemId){
    const cid = String(itemId);
    for(let i = 0; i < stages.length; i++){
      const st = stages[i];
      const plan = Array.isArray(planMap[st.id]) ? planMap[st.id] : [];
      for(let idx = 0; idx < plan.length; idx++){
        const slot = plan[idx];
        if(slot && Array.isArray(slot.cards) && slot.cards.includes(cid)){
          if(Array.isArray(st.cheatsheet) && st.cheatsheet[idx]){
            return { stageId: st.id, theoryIdx: idx, theoryKey: `theory:${st.id}:${idx}` };
          }
        }
      }
    }
  }
  if(itemType === 'task' && itemId !== null && typeof itemId !== 'undefined' && itemId !== ''){
    const tid = Number(itemId);
    if(!Number.isNaN(tid)){
      for(let i = 0; i < stages.length; i++){
        const st = stages[i];
        const plan = Array.isArray(planMap[st.id]) ? planMap[st.id] : [];
        for(let idx = 0; idx < plan.length; idx++){
          const slot = plan[idx];
          if(slot && Array.isArray(slot.tasks) && slot.tasks.some(x => Number(x) === tid)){
            if(Array.isArray(st.cheatsheet) && st.cheatsheet[idx]){
              return { stageId: st.id, theoryIdx: idx, theoryKey: `theory:${st.id}:${idx}` };
            }
          }
        }
      }
    }
  }
  return null;
}

function syncTechTheorySrsFromCardRating(tiState, cardId, grade, fallbackStageId, fallbackTheoryIdx){
  if(!tiState || !cardId) return null;
  const target = resolveTechTheoryTarget('card', cardId, fallbackStageId, fallbackTheoryIdx);
  if(!target) return null;
  tiState.srs = (tiState.srs && typeof tiState.srs === 'object') ? tiState.srs : {};
  const key = target.theoryKey;
  const cid = String(cardId);
  const now = Date.now();

  // Самоисцеление при «Хорошо» / «Легко»
  if(grade === 'good' || grade === 'easy'){
    const entry = tiState.srs[key];
    if(!entry) return { triggered: false, newlyTriggered: false, healed: false, theoryKey: key };
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.filter(k => k !== cid) : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.filter(k => k !== cid) : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.updatedAt = now;
    const stillTriggered = (failedCards.length > 0) || (failedTasks.length > 0) || (pressure >= 1.0);
    if(!stillTriggered){
      entry.errorTriggered = false;
      entry.nextDue = 0;
    }
    return { triggered: !!entry.errorTriggered, newlyTriggered: false, healed: !stillTriggered, theoryKey: key };
  }

  // Ошибка («Снова») или затруднение («Трудно»)
  if(grade === 'again' || grade === 'hard'){
    let entry = tiState.srs[key];
    if(!entry || typeof entry !== 'object'){
      entry = {
        grade: grade,
        reps: 0,
        lapses: 0,
        intervalMs: TI_TURBO_SRS_MS.min10,
        nextDue: 0,
        failedCards: [],
        partialCards: [],
        failedTasks: [],
        pressure: 0,
        errorTriggered: false,
        updatedAt: now
      };
      tiState.srs[key] = entry;
    }
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
    if(grade === 'again'){
      if(!failedCards.includes(cid)) failedCards.push(cid);
      const pIdx = partialCards.indexOf(cid);
      if(pIdx >= 0) partialCards.splice(pIdx, 1);
    } else {
      if(!failedCards.includes(cid) && !partialCards.includes(cid)) partialCards.push(cid);
    }
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.updatedAt = now;

    const plan = (typeof TECH_STAGE_LESSON_PLAN !== 'undefined' && TECH_STAGE_LESSON_PLAN && Array.isArray(TECH_STAGE_LESSON_PLAN[target.stageId]))
      ? TECH_STAGE_LESSON_PLAN[target.stageId]
      : [];
    const slot = plan[target.theoryIdx] || null;
    const slotCardsCount = (slot && Array.isArray(slot.cards)) ? slot.cards.length : 0;
    const cardEntry = tiState.srs['card:' + cid] || null;
    const isLeech = Boolean(cardEntry && (Number(cardEntry.lapses) || 0) >= 2);
    const shouldTrigger = (failedCards.length > 0) || (pressure >= 1.0) || (grade === 'hard' && slotCardsCount <= 1) || isLeech || (failedTasks.length > 0);
    if(shouldTrigger){
      const wasTriggered = !!entry.errorTriggered;
      entry.errorTriggered = true;
      entry.nextDue = now;
      entry.grade = grade;
      return { triggered: true, newlyTriggered: !wasTriggered, healed: false, theoryKey: key };
    }
    return { triggered: false, newlyTriggered: false, healed: false, theoryKey: key };
  }
  return null;
}
window.syncTechTheorySrsFromCardRating = syncTechTheorySrsFromCardRating;

function syncTechTheorySrsFromTaskEvent(tiState, taskId, outcome, fallbackStageId, fallbackTheoryIdx){
  if(!tiState || taskId === null || typeof taskId === 'undefined' || taskId === '') return null;
  const target = resolveTechTheoryTarget('task', taskId, fallbackStageId, fallbackTheoryIdx);
  if(!target) return null;
  tiState.srs = (tiState.srs && typeof tiState.srs === 'object') ? tiState.srs : {};
  const key = target.theoryKey;
  const tidStr = String(taskId);
  const now = Date.now();

  if(outcome === 'good' || outcome === 'easy'){
    const entry = tiState.srs[key];
    if(!entry) return { triggered: false, newlyTriggered: false, healed: false, theoryKey: key };
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.filter(k => k !== tidStr) : [];
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.updatedAt = now;
    const stillTriggered = (failedCards.length > 0) || (failedTasks.length > 0) || (pressure >= 1.0);
    if(!stillTriggered){
      entry.errorTriggered = false;
      entry.nextDue = 0;
    }
    return { triggered: !!entry.errorTriggered, newlyTriggered: false, healed: !stillTriggered, theoryKey: key };
  }

  if(outcome === 'again' || outcome === 'hard' || outcome === 'fail'){
    let entry = tiState.srs[key];
    if(!entry || typeof entry !== 'object'){
      entry = {
        grade: outcome === 'fail' ? 'again' : outcome,
        reps: 0,
        lapses: 0,
        intervalMs: TI_TURBO_SRS_MS.min10,
        nextDue: now,
        failedCards: [],
        partialCards: [],
        failedTasks: [],
        pressure: 0,
        errorTriggered: false,
        updatedAt: now
      };
      tiState.srs[key] = entry;
    }
    const failedCards = Array.isArray(entry.failedCards) ? entry.failedCards.slice() : [];
    const partialCards = Array.isArray(entry.partialCards) ? entry.partialCards.slice() : [];
    const failedTasks = Array.isArray(entry.failedTasks) ? entry.failedTasks.slice() : [];
    if(!failedTasks.includes(tidStr)) failedTasks.push(tidStr);
    const pressure = failedCards.length * 1.0 + partialCards.length * 0.5 + failedTasks.length * 1.5;
    const wasTriggered = !!entry.errorTriggered;
    entry.failedCards = failedCards;
    entry.partialCards = partialCards;
    entry.failedTasks = failedTasks;
    entry.pressure = pressure;
    entry.errorTriggered = true;
    entry.nextDue = now;
    entry.grade = outcome === 'fail' ? 'again' : outcome;
    entry.updatedAt = now;
    return { triggered: true, newlyTriggered: !wasTriggered, healed: false, theoryKey: key };
  }
  return null;
}
window.syncTechTheorySrsFromTaskEvent = syncTechTheorySrsFromTaskEvent;

function resolveTechTheorySrsReview(tiState, theoryKey, action){
  if(!tiState || !theoryKey) return null;
  tiState.srs = (tiState.srs && typeof tiState.srs === 'object') ? tiState.srs : {};
  const prev = tiState.srs[theoryKey] || {};
  const now = Date.now();
  if(action === 'done'){
    tiState.srs[theoryKey] = {
      grade: 'good',
      reps: (Number(prev.reps) || 0) + 1,
      lapses: Number(prev.lapses) || 0,
      intervalMs: 0,
      nextDue: 0,
      failedCards: [],
      partialCards: [],
      failedTasks: [],
      pressure: 0,
      errorTriggered: false,
      updatedAt: now
    };
    return tiState.srs[theoryKey];
  }
  tiState.srs[theoryKey] = {
    grade: 'again',
    reps: 0,
    lapses: (Number(prev.lapses) || 0) + 1,
    intervalMs: TI_TURBO_SRS_MS.min10,
    nextDue: now + TI_TURBO_SRS_MS.min10,
    failedCards: Array.isArray(prev.failedCards) ? prev.failedCards.slice() : [],
    partialCards: Array.isArray(prev.partialCards) ? prev.partialCards.slice() : [],
    failedTasks: Array.isArray(prev.failedTasks) ? prev.failedTasks.slice() : [],
    pressure: Math.max(1.0, Number(prev.pressure) || 1.0),
    errorTriggered: true,
    updatedAt: now
  };
  return tiState.srs[theoryKey];
}
window.resolveTechTheorySrsReview = resolveTechTheorySrsReview;

function buildTechTheoryErrorReasonText(entry){
  if(!entry || typeof entry !== 'object') return 'Разбор ошибок';
  const fc = (Array.isArray(entry.failedCards) ? entry.failedCards.length : 0) + (Array.isArray(entry.partialCards) ? entry.partialCards.length : 0);
  const ft = Array.isArray(entry.failedTasks) ? entry.failedTasks.length : 0;
  const parts = [];
  if(fc > 0) parts.push(`карточек: ${fc}`);
  if(ft > 0) parts.push(`задач: ${ft}`);
  return parts.length ? `Разбор ошибок · ${parts.join(', ')}` : 'Разбор ошибок';
}

function buildTechTheoryReviewDockHTML(theoryKey){
  return `
    <div class="srs-rating-grid card-rating-grid hr-rating-grid" id="ti-theory-review-dock" style="display:grid;grid-template-columns:1fr 1.6fr;gap:8px;width:100%;">
      <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again ti-touch-btn" data-ti-theory-review="again" data-ti-theory-key="${escapeHtmlStr(theoryKey)}" style="min-height:46px;border-radius:10px;">
        <span class="srs-btn-title">Не помню</span>
      </button>
      <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent ti-touch-btn" data-ti-theory-review="done" data-ti-theory-key="${escapeHtmlStr(theoryKey)}" style="min-height:46px;border-radius:10px;">
        <span class="srs-btn-title">✓ Понятно, закреплено</span>
      </button>
    </div>
  `;
}

function buildTechTurboSrsGridHTML(opts){
  const o = opts || {};
  const entry = (techInterviewState && techInterviewState.srs && o.itemKey) ? techInterviewState.srs[o.itemKey] : null;
  const itemType = resolveTiTurboItemType(o.itemType, o.itemKey);
  const grades = [
    { key: 'again', label: 'Не знаю', cls: 'card-rating-btn--again fc-rate-btn--again' },
    { key: 'hard',  label: 'Частично', cls: 'card-rating-btn--hard fc-rate-btn--hard' },
    { key: 'good',  label: 'Почти', cls: 'card-rating-btn--good fc-rate-btn--good action-accent' },
    { key: 'easy',  label: 'Всё', cls: 'card-rating-btn--easy fc-rate-btn--easy' }
  ];
  const cardAttr = o.cardId ? ` data-card-id="${escapeHtmlStr(String(o.cardId))}"` : '';
  const taskAttr = o.taskId ? ` data-task-id="${escapeHtmlStr(String(o.taskId))}"` : '';
  const extraCls = o.extraClass ? ` ${o.extraClass}` : '';
  const idAttr = o.id ? ` id="${o.id}"` : '';
  const styleAttr = o.style ? ` style="${o.style}"` : '';
  const now = Date.now();
  if(isTechTurboSrsLocked(entry, now)){
    const gradeMap = { again: 'Не знаю', hard: 'Частично', good: 'Почти', easy: 'Всё' };
    const gradeTitle = gradeMap[entry.grade] || 'Оценено';
    const remText = formatTiTurboInterval(Math.max(60000, Number(entry.nextDue) - now));
    const nextActionHTML = (itemType !== 'task')
      ? `<button type="button" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single ti-touch-btn" data-ti-lesson-next="true" style="height:44px;border-radius:10px;font-size:0.90rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;width:100%;"><span>Далее</span></button>`
      : '';
    return `<div class="ti-srs-locked-wrap${extraCls}"${idAttr}${styleAttr}><div class="ti-srs-locked-bar" role="status"><span class="ti-srs-locked-bar__status">✓ Оценено: ${escapeHtmlStr(gradeTitle)}</span><span class="ti-srs-locked-bar__due">Повтор через ${escapeHtmlStr(remText)}</span></div>${nextActionHTML}</div>`;
  }
  return `<div class="ti-srs-rate-grid${extraCls}"${idAttr}${styleAttr}>${grades.map(g => {
    return `<button type="button" class="fc-rate-btn card-rating-btn ${g.cls} ti-srs-rate-btn ti-touch-btn" data-ti-srs-rate="${g.key}" data-ti-srs-key="${escapeHtmlStr(o.itemKey || '')}" data-ti-srs-type="${escapeHtmlStr(itemType)}"${cardAttr}${taskAttr}><span class="srs-btn-title">${g.label}</span></button>`;
  }).join('')}</div>`;
}

function collectTechTurboSrsDue(tiState){
  const srsMap = (tiState && tiState.srs && typeof tiState.srs === 'object') ? tiState.srs : {};
  const now = Date.now();
  const due = [];
  const upcoming = [];
  let totalScheduled = 0;
  let nextUpcoming = 0;

  (TECH_INTERVIEW_STAGES || []).forEach(st => {
    const steps = (typeof getTechLessonSteps === 'function') ? getTechLessonSteps(st) : [];
    steps.forEach((s, sIdx) => {
      let key = '';
      let kind = '';
      let title = '';
      let taskId = null;
      if(s.type === 'theory'){
        key = `theory:${st.id}:${s.theoryIdx}`;
        kind = 'theory';
        title = s.title || 'Конспект';
      } else if(s.type === 'card' && s.card){
        key = `card:${s.card.id}`;
        kind = 'card';
        title = String(s.card.q || 'Карточка').replace(/<[^>]+>/g, '').replace(/`+/g, '').trim();
      } else if(s.type === 'ide_task' && s.task){
        key = `task:${s.task.id}`;
        kind = 'task';
        taskId = Number(s.task.id);
        title = s.task.title || 'Задача IDE';
      } else {
        return;
      }
      const entry = srsMap[key];
      if(!entry || !entry.nextDue) return;
      if(kind === 'theory' && !hasTechTheoryErrorTrigger(entry)) return;
      totalScheduled += 1;
      const payload = {
        stageId: st.id,
        stageNum: st.stepNum,
        stepIdx: sIdx,
        kind,
        key,
        taskId,
        title: title,
        nextDue: entry.nextDue,
        reasonText: kind === 'theory' ? buildTechTheoryErrorReasonText(entry) : ''
      };
      if(entry.nextDue <= now){
        due.push(payload);
      } else {
        upcoming.push(payload);
        if(!nextUpcoming || entry.nextDue < nextUpcoming){
          nextUpcoming = entry.nextDue;
        }
      }
    });
  });

  due.sort((a, b) => a.nextDue - b.nextDue);
  upcoming.sort((a, b) => a.nextDue - b.nextDue);
  return { due, upcoming, totalScheduled, nextUpcoming, now };
}

function advanceTechSrsStream(tiState){
  const ti = tiState || techInterviewState || loadTechInterviewState();
  const info = collectTechTurboSrsDue(ti);
  if(!info.due.length){
    ti._fromSrsQueue = false;
    ti._srsStreamTotal = 0;
    ti._srsStreamDone = 0;
    ti.subView = 'path';
    ti.lessonSectionIdx = 0;
    ti.lessonChunkIdx = 0;
    ti.cardFlipped = false;
    saveTechInterviewState(ti);
    if(typeof showToast === 'function'){
      showToast('Вся очередь повторения пройдена', 'success');
    }
    if(typeof playSound === 'function') playSound('success');
    renderTiTopInstant();
    return;
  }
  const nextItem = info.due[0];
  const openNext = () => {
    const stObj = TECH_INTERVIEW_STAGES.find(s => s.id === nextItem.stageId) || TECH_INTERVIEW_STAGES[0];
    let targetIdx = nextItem.stepIdx;
    if(nextItem.kind === 'task' && nextItem.taskId !== null){
      const stepsNow = getTechLessonSteps(stObj);
      const foundIdx = stepsNow.findIndex(s => s.type === 'ide_task' && s.task && Number(s.task.id) === nextItem.taskId);
      if(foundIdx >= 0) targetIdx = foundIdx;
    }
    ti.subView = 'lesson';
    ti.lessonStageId = nextItem.stageId;
    ti.lessonStepIdx = Math.max(0, targetIdx);
    ti.lessonSectionIdx = 0;
    ti.lessonChunkIdx = 0;
    ti.cardFlipped = false;
    ti._fromSrsQueue = true;
    saveTechInterviewState(ti);
    renderTiTopInstant();
  };
  if(nextItem.kind === 'task' && nextItem.taskId !== null && typeof ensureIdeTasksLoaded === 'function' && (!window.__IDE_TASKS_READY__ || !IDE_TASKS_BY_ID || !IDE_TASKS_BY_ID[nextItem.taskId])){
    ensureIdeTasksLoaded().then(openNext).catch(openNext);
  } else {
    openNext();
  }
}

function buildBentoTrainersCapsHTML(opts){
  const cfg = opts || {};
  const codeSvg = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/></svg>';
  const cardsCapHTML = `
    <button type="button" class="ti-bento-cap ti-touch-btn" ${cfg.cardsAttr || ''}>
      <span class="ti-bento-cap__left">
        <span class="ti-bento-cap__ic ti-bento-cap__ic--acc">${ROUTE_ICONS.bolt}</span>
        <span class="ti-bento-cap__text">
          <span class="ti-bento-cap__title">Карточки</span>
          <span class="ti-bento-cap__sub">Все этапы и фильтры</span>
        </span>
      </span>
      <span class="ti-bento-cap__meta">${escapeHtmlStr(String(cfg.cardsMeta || '0'))} ›</span>
    </button>
  `;
  const tasksCapHTML = `
    <button type="button" class="ti-bento-cap ti-touch-btn" ${cfg.tasksAttr || ''}>
      <span class="ti-bento-cap__left">
        <span class="ti-bento-cap__ic">${codeSvg}</span>
        <span class="ti-bento-cap__text">
          <span class="ti-bento-cap__title">Задачи</span>
          <span class="ti-bento-cap__sub">Свободная база Zen IDE</span>
        </span>
      </span>
      <span class="ti-bento-cap__meta">${escapeHtmlStr(String(cfg.tasksMeta || '0'))} ›</span>
    </button>
  `;
  const pairHTML = `
    <div class="ti-bento-wrap">
      <div class="ti-bento-hub ti-bento-hub--pair" aria-label="${escapeHtmlStr(cfg.ariaLabel || 'Свободные тренажёры')}">
        ${cardsCapHTML}
        ${tasksCapHTML}
      </div>
    </div>
  `;
  return { cardsCapHTML, tasksCapHTML, pairHTML };
}

function buildTechInterviewBentoHubHTML(ti, tiStats){
  const info = collectTechTurboSrsDue(ti);
  const now = info.now || Date.now();
  const totalCards = Number(tiStats && tiStats.totalCards) || 0;
  const doneCards = Number(tiStats && tiStats.doneCards) || 0;
  const totalTasks = Number(tiStats && tiStats.totalTasks) || 0;
  const doneTasks = Number(tiStats && tiStats.doneTasks) || 0;
  const cardsMeta = doneCards > 0 ? `${doneCards}/${totalCards}` : `${totalCards}`;
  const tasksMeta = doneTasks > 0 ? `${doneTasks}/${totalTasks}` : `${totalTasks}`;
  const { cardsCapHTML, tasksCapHTML, pairHTML } = buildBentoTrainersCapsHTML({
    cardsAttr: 'data-ti-open-stage-cards="all"',
    cardsMeta,
    tasksAttr: 'data-ti-open-tasks="all"',
    tasksMeta,
    ariaLabel: 'Свободные тренажёры техсобеса'
  });

  if(info.totalScheduled === 0){
    return pairHTML;
  }

  const isDue = info.due.length > 0;
  const drawerOpen = !!ti._srsDrawerOpen;
  const kindLabels = { theory: 'Конспект', card: 'Карточка', task: 'IDE' };

  let srsCardHTML = '';
  if(isDue){
    const cntCard = info.due.filter(x => x.kind === 'card').length;
    const cntTask = info.due.filter(x => x.kind === 'task').length;
    const cntTheory = info.due.filter(x => x.kind === 'theory').length;
    const parts = [];
    if(cntCard > 0) parts.push(`${cntCard} ${typeof pluralizeRu === 'function' ? pluralizeRu(cntCard, 'карточка', 'карточки', 'карточек') : 'карт.'}`);
    if(cntTask > 0) parts.push(`${cntTask} ${typeof pluralizeRu === 'function' ? pluralizeRu(cntTask, 'задача', 'задачи', 'задач') : 'зад.'}`);
    if(cntTheory > 0) parts.push(`${cntTheory} ${typeof pluralizeRu === 'function' ? pluralizeRu(cntTheory, 'разбор ошибок', 'разбора ошибок', 'разборов ошибок') : 'разборов'}`);
    srsCardHTML = `
      <section class="ti-bento-srs" aria-label="Очередь повторения СРС">
        <div>
          <div class="ti-bento-srs__title"><span class="srs-live-status-dot"></span><span>Повторить · ${info.due.length}</span></div>
          <div class="ti-bento-srs__sub">${parts.join(' · ')}</div>
        </div>
        <div class="ti-bento-srs__foot">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-bento-srs__cta ti-touch-btn" data-ti-start-srs-stream="1">
            Повторить
          </button>
          <button type="button" class="ti-bento-srs__toggle ${drawerOpen ? 'is-open' : ''}" data-ti-toggle-srs-drawer="1" aria-expanded="${drawerOpen ? 'true' : 'false'}">
            <span>${drawerOpen ? 'Скрыть список ⌄' : `Список ${info.due.length} ›`}</span>
          </button>
        </div>
      </section>
    `;
  } else {
    const waitText = info.nextUpcoming > now ? formatTiTurboInterval(info.nextUpcoming - now) : 'скоро';
    srsCardHTML = `
      <section class="ti-bento-srs ti-bento-srs--calm" aria-label="Статус повторения СРС">
        <div>
          <div class="ti-bento-srs__title"><span class="ti-bento-srs__check" aria-hidden="true">✓</span><span>Повторение чисто</span></div>
          <div class="ti-bento-srs__sub">В графике ${info.totalScheduled} · ближайший повтор через ${waitText}</div>
        </div>
        <div class="ti-bento-srs__foot">
          <button type="button" class="ti-bento-srs__toggle ${drawerOpen ? 'is-open' : ''}" data-ti-toggle-srs-drawer="1" aria-expanded="${drawerOpen ? 'true' : 'false'}">
            <span>${drawerOpen ? 'Скрыть график ⌄' : `График ${info.upcoming.length} ›`}</span>
          </button>
        </div>
      </section>
    `;
  }

  let drawerHTML = '';
  if(drawerOpen){
    const listItems = isDue ? info.due : info.upcoming.slice(0, 20);
    if(listItems.length > 0){
      const drawerTitle = isDue ? `Очередь повторения (${info.due.length})` : `Запланировано в графике (${info.upcoming.length})`;
      const rowsHTML = listItems.map(item => {
        const pillCls = isDue
          ? (item.kind === 'theory' ? 'ti-srs-kind-pill ti-srs-kind-pill--err' : 'ti-srs-kind-pill')
          : 'ti-srs-kind-pill ti-srs-kind-pill--muted';
        const pillText = isDue
          ? (item.kind === 'theory' ? (item.reasonText || 'Разбор ошибок') : (kindLabels[item.kind] || ''))
          : `${kindLabels[item.kind] || ''} · через ${formatTiTurboInterval(Math.max(60000, item.nextDue - now))}`;
        const taskAttr = (item.kind === 'task' && item.taskId !== null) ? ` data-ti-task-id="${item.taskId}"` : '';
        return `
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${item.stageId}" data-ti-step-idx="${item.stepIdx}"${taskAttr}${isDue ? ' data-ti-from-srs="1"' : ''}>
            <span class="ti-srs-due-item__text"><strong>Этап ${item.stageNum}</strong> · ${escapeHtmlStr(item.title)}</span>
            <span class="${pillCls}">${escapeHtmlStr(pillText)}</span>
          </button>
        `;
      }).join('');
      drawerHTML = `
        <div class="ti-bento-drawer">
          <div class="ti-bento-drawer__head">
            <span>${drawerTitle}</span>
            <button type="button" class="ti-bento-srs__toggle" data-ti-toggle-srs-drawer="1" style="padding:2px 4px;">Свернуть ✕</button>
          </div>
          <div class="ti-bento-drawer__list">${rowsHTML}</div>
        </div>
      `;
    }
  }

  return `
    <div class="ti-bento-wrap">
      <div class="ti-bento-hub" aria-label="Повторение и свободные тренажёры техсобеса">
        ${srsCardHTML}
        <div class="ti-bento-right">
          ${cardsCapHTML}
          ${tasksCapHTML}
        </div>
      </div>
      ${drawerHTML}
    </div>
  `;
}

function buildTechTurboSrsHubStripHTML(kind){
  const tiState = (typeof techInterviewState !== 'undefined' && techInterviewState)
    ? techInterviewState
    : (typeof loadTechInterviewState === 'function' ? loadTechInterviewState() : null);
  const info = collectTechTurboSrsDue(tiState);
  const items = info.due.filter(x => x.kind === kind);
  if(items.length === 0) return '';

  const first = items[0];
  const titles = {
    task: 'Техсобес · Задачи к повторению',
    card: 'Техсобес · Карточки к повторению',
    theory: 'Техсобес · Конспекты к повторению'
  };
  const listHTML = items.slice(0, 8).map(item => `
    <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-jump-due="${item.stageId}:${item.stepIdx}">
      <span class="ti-srs-due-item__text"><strong>Этап ${item.stageNum}</strong> · ${escapeHtmlStr(item.title)}</span>
      <span class="ti-srs-kind-pill ti-srs-kind-pill--muted">Открыть</span>
    </button>
  `).join('');

  return `
    <section class="ti-srs-due-card" style="margin:0 auto 14px;width:100%;box-sizing:border-box;" aria-label="${titles[kind] || 'Турбо SRS техсобеса'}">
      <div class="ti-srs-due-top">
        <div class="ti-srs-due-title"><span class="srs-live-status-dot"></span><span>${titles[kind] || 'Турбо SRS'}: ${items.length}</span></div>
        <button type="button" class="btn-glass-emerald ti-touch-btn" data-ti-jump-due="${first.stageId}:${first.stepIdx}" style="height:34px;padding:0 14px;border-radius:10px;font-size:0.78rem;font-weight:700;cursor:pointer;">
          Повторить
        </button>
      </div>
      ${items.length > 1 ? `
        <details style="margin:0;">
          <summary style="font-size:0.74rem;color:var(--ink-muted);cursor:pointer;user-select:none;">Список (${items.length})</summary>
          <div class="ti-srs-due-list">${listHTML}</div>
        </details>
      ` : ''}
    </section>
  `;
}

function buildTechTurboSrsBannerHTML(tiState){
  const info = collectTechTurboSrsDue(tiState);
  if(info.due.length > 0){
    const cntTheory = info.due.filter(x => x.kind === 'theory').length;
    const cntCard = info.due.filter(x => x.kind === 'card').length;
    const cntTask = info.due.filter(x => x.kind === 'task').length;
    const parts = [];
    if(cntTheory > 0) parts.push(`конспектов: ${cntTheory}`);
    if(cntCard > 0) parts.push(`карточек: ${cntCard}`);
    if(cntTask > 0) parts.push(`задач: ${cntTask}`);
    const first = info.due[0];
    const kindLabels = { theory: 'Конспект', card: 'Карточка', task: 'IDE' };
    const listHTML = info.due.slice(0, 8).map(item => `
      <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${item.stageId}" data-ti-step-idx="${item.stepIdx}">
        <span class="ti-srs-due-item__text"><strong>Этап ${item.stageNum}</strong> · ${escapeHtmlStr(item.title)}</span>
        <span class="ti-srs-kind-pill">${kindLabels[item.kind] || ''}</span>
      </button>
    `).join('');
    return `
      <section class="ti-srs-due-card" aria-label="Очередь повторения Турбо SRS">
        <div class="ti-srs-due-top">
          <div>
            <div class="ti-srs-due-title"><span class="srs-live-status-dot"></span><span>Турбо SRS · К повторению: ${info.due.length}</span></div>
            <div class="ti-srs-due-sub">${parts.join(' · ')}</div>
          </div>
          <button type="button" class="btn-glass-emerald ti-touch-btn" data-ti-start-lesson="${first.stageId}" data-ti-step-idx="${first.stepIdx}" style="height:36px;padding:0 14px;border-radius:10px;font-size:0.80rem;font-weight:700;cursor:pointer;">
            Повторить сейчас
          </button>
        </div>
        <details style="margin:0;">
          <summary style="font-size:0.76rem;color:var(--ink-muted);cursor:pointer;user-select:none;">Показать список (${info.due.length})</summary>
          <div class="ti-srs-due-list">${listHTML}</div>
        </details>
      </section>
    `;
  }
  if(info.totalScheduled > 0){
    const waitText = info.nextUpcoming > info.now ? formatTiTurboInterval(info.nextUpcoming - info.now) : 'скоро';
    return `
      <section class="ti-srs-due-card ti-srs-due-card--calm" aria-label="Статус Турбо SRS">
        <div class="ti-srs-due-top">
          <div class="ti-srs-due-title">✓ Турбо SRS · На сейчас всё повторено</div>
          <div class="ti-srs-due-sub" style="margin:0;">В графике: ${info.totalScheduled} · ближайший повтор через ${waitText}</div>
        </div>
      </section>
    `;
  }
  return `
    <section class="ti-srs-due-card ti-srs-due-card--calm" aria-label="Статус Турбо SRS">
      <div class="ti-srs-due-top">
        <div class="ti-srs-due-title">Турбо SRS</div>
        <div class="ti-srs-due-sub" style="margin:0;">Оценивайте карточки и задачи в уроках — созревшие появятся здесь, а конспекты добавятся после ошибок</div>
      </div>
    </section>
  `;
}

function renderTechInterviewSrsHTML(){
  const ti = techInterviewState || loadTechInterviewState();
  const info = collectTechTurboSrsDue(ti);
  const srsMap = (ti && ti.srs && typeof ti.srs === 'object') ? ti.srs : {};
  const now = info.now || Date.now();
  const kindLabels = { theory: 'Конспект', card: 'Карточка', task: 'IDE' };

  const headerBarHTML = `
    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;gap:8px;padding:0;background:transparent;border:none;box-shadow:none;box-sizing:border-box;">
      <div style="min-width:0;flex-shrink:0;display:flex;align-items:center;height:30px;">
        <span class="srs-header-mode-title" style="display:inline-flex;align-items:center;gap:7px;height:30px;line-height:30px;font-size:0.80rem;font-weight:700;color:var(--ink-soft);letter-spacing:0.01em;box-sizing:border-box;"><span class="srs-live-status-dot"></span>Турбо SRS техсобеса</span>
      </div>
      <div class="srs-header-right-cluster" style="display:flex;align-items:center;gap:6px;height:30px;flex-shrink:0;">
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
    </header>
  `;

  const upcoming = [];
  (TECH_INTERVIEW_STAGES || []).forEach(st => {
    const steps = (typeof getTechLessonSteps === 'function') ? getTechLessonSteps(st) : [];
    steps.forEach((s, sIdx) => {
      let key = '', kind = '', title = '';
      if(s.type === 'theory'){
        key = `theory:${st.id}:${s.theoryIdx}`; kind = 'theory'; title = s.title || 'Конспект';
      } else if(s.type === 'card' && s.card){
        key = `card:${s.card.id}`; kind = 'card'; title = String(s.card.q || 'Карточка').replace(/<[^>]+>/g, '').replace(/`+/g, '').trim();
      } else if(s.type === 'ide_task' && s.task){
        key = `task:${s.task.id}`; kind = 'task'; title = s.task.title || 'Задача IDE';
      } else {
        return;
      }
      const entry = srsMap[key];
      if(!entry || !entry.nextDue || entry.nextDue <= now) return;
      if(kind === 'theory' && !hasTechTheoryErrorTrigger(entry)) return;
      upcoming.push({
        stageId: st.id,
        stageNum: st.stepNum,
        stepIdx: sIdx,
        kind,
        title: title,
        nextDue: entry.nextDue
      });
    });
  });
  upcoming.sort((a, b) => a.nextDue - b.nextDue);

  let bodyHTML = '';
  if(info.due.length > 0){
    const cntTheory = info.due.filter(x => x.kind === 'theory').length;
    const cntCard = info.due.filter(x => x.kind === 'card').length;
    const cntTask = info.due.filter(x => x.kind === 'task').length;
    const parts = [];
    if(cntCard > 0) parts.push(`карточек: ${cntCard}`);
    if(cntTask > 0) parts.push(`задач: ${cntTask}`);
    if(cntTheory > 0) parts.push(`конспектов (разбор ошибок): ${cntTheory}`);
    const first = info.due[0];
    const listHTML = info.due.map(item => `
      <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${item.stageId}" data-ti-step-idx="${item.stepIdx}" data-ti-from-srs="1">
        <span class="ti-srs-due-item__text"><strong>Этап ${item.stageNum}</strong> · ${escapeHtmlStr(item.title)}</span>
        <span class="ti-srs-kind-pill">${item.kind === 'theory' ? escapeHtmlStr(item.reasonText || 'Разбор ошибок') : (kindLabels[item.kind] || '')}</span>
      </button>
    `).join('');
    bodyHTML = `
      <section class="ti-srs-due-card" aria-label="Очередь повторения Турбо SRS">
        <div class="ti-srs-due-top">
          <div>
            <div class="ti-srs-due-title" style="font-size:0.96rem;"><span class="srs-live-status-dot"></span><span>К повторению сейчас: ${info.due.length}</span></div>
            <div class="ti-srs-due-sub">${parts.join(' · ')}</div>
          </div>
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn" data-ti-start-lesson="${first.stageId}" data-ti-step-idx="${first.stepIdx}" data-ti-from-srs="1">
            Начать повторение
          </button>
        </div>
        <div class="ti-srs-due-list">${listHTML}</div>
      </section>
    `;
  } else if(info.totalScheduled > 0){
    const waitText = info.nextUpcoming > now ? formatTiTurboInterval(info.nextUpcoming - now) : 'скоро';
    bodyHTML = `
      <div class="card srs-empty-glow-card" style="width:100%;max-width:640px;margin:12px auto 14px;text-align:center;padding:28px 20px;border-radius:22px;box-sizing:border-box;">
        <h3 style="margin:0 0 8px 0;font-size:1.18rem;font-weight:800;color:var(--emerald);">На сейчас всё повторено</h3>
        <p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:440px;margin-left:auto;margin-right:auto;">В графике Турбо SRS: <strong>${info.totalScheduled}</strong>. Ближайший повтор через <strong>${waitText}</strong>.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn" data-ti-subview="path" style="max-width:260px;margin:0 auto;">Вернуться к этапам</button>
      </div>
    `;
  } else {
    bodyHTML = `
      <div class="card srs-empty-glow-card" style="width:100%;max-width:640px;margin:12px auto 14px;text-align:center;padding:28px 20px;border-radius:22px;box-sizing:border-box;">
        <h3 style="margin:0 0 8px 0;font-size:1.18rem;font-weight:800;color:var(--ink);">Очередь Турбо SRS пока пуста</h3>
        <p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:460px;margin-left:auto;margin-right:auto;">Оценивайте карточки и задачи в уроках техсобеса (Не знаю / Частично / Почти / Всё) — созревшие элементы появятся здесь. Конспекты попадают в очередь автоматически только после ошибок в карточках или задачах.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-srs-start-btn ti-touch-btn" data-ti-subview="path" style="max-width:260px;margin:0 auto;">Открыть этапы техсобеса</button>
      </div>
    `;
  }

  const upcomingHTML = upcoming.length > 0 ? `
    <details class="ti-srs-due-card ti-srs-due-card--calm" style="margin-top:12px;padding:12px 16px;" ${info.due.length === 0 ? 'open' : ''}>
      <summary style="font-size:0.80rem;font-weight:700;color:var(--ink-soft);cursor:pointer;user-select:none;">Запланировано в графике (${upcoming.length})</summary>
      <div class="ti-srs-due-list" style="margin-top:10px;">
        ${upcoming.slice(0, 20).map(item => `
          <button type="button" class="ti-srs-due-item ti-touch-btn" data-ti-start-lesson="${item.stageId}" data-ti-step-idx="${item.stepIdx}">
            <span class="ti-srs-due-item__text"><strong>Этап ${item.stageNum}</strong> · ${escapeHtmlStr(item.title)}</span>
            <span class="ti-srs-kind-pill ti-srs-kind-pill--muted">${kindLabels[item.kind] || ''} · через ${formatTiTurboInterval(item.nextDue - now)}</span>
          </button>
        `).join('')}
      </div>
    </details>
  ` : '';

  return `
    <div class="ti-cards-shell ti-srs-shell">
      ${headerBarHTML}
      ${bodyHTML}
      ${upcomingHTML}
    </div>
  `;
}

function mergeTechInterviewStates(baseRaw, incomingRaw){
  const a = sanitizeTechInterviewState(baseRaw);
  const b = sanitizeTechInterviewState(incomingRaw);
  const bNewer = (b.updatedAt || 0) >= (a.updatedAt || 0);
  const merged = Object.assign({}, bNewer ? b : a);
  const maxRev = Math.max(a.theoryRev || 0, b.theoryRev || 0, TECH_INTERVIEW_THEORY_REV);
  const useATheory = (a.theoryRev || 0) === maxRev;
  const useBTheory = (b.theoryRev || 0) === maxRev;
  merged.theoryRev = maxRev;

  merged.completedStages = {};
  if(useATheory){
    Object.keys(a.completedStages || {}).forEach(k => { if(a.completedStages[k]) merged.completedStages[k] = true; });
  }
  if(useBTheory){
    Object.keys(b.completedStages || {}).forEach(k => { if(b.completedStages[k]) merged.completedStages[k] = true; });
  }

  merged.readNotes = {};
  if(useATheory){
    Object.keys(a.readNotes || {}).forEach(k => { if(a.readNotes[k]) merged.readNotes[k] = true; });
  }
  if(useBTheory){
    Object.keys(b.readNotes || {}).forEach(k => { if(b.readNotes[k]) merged.readNotes[k] = true; });
  }

  merged.readTheorySections = {};
  if(useATheory){
    Object.keys(a.readTheorySections || {}).forEach(k => { if(a.readTheorySections[k]) merged.readTheorySections[k] = true; });
  }
  if(useBTheory){
    Object.keys(b.readTheorySections || {}).forEach(k => { if(b.readTheorySections[k]) merged.readTheorySections[k] = true; });
  }

  merged.readSteps = {};
  Object.keys(a.readSteps || {}).forEach(k => {
    if(!a.readSteps[k]) return;
    if(String(k).includes(':theory:') && !useATheory) return;
    merged.readSteps[k] = true;
  });
  Object.keys(b.readSteps || {}).forEach(k => {
    if(!b.readSteps[k]) return;
    if(String(k).includes(':theory:') && !useBTheory) return;
    merged.readSteps[k] = true;
  });

  merged.xpAwardedTheory = Object.assign({}, a.xpAwardedTheory || {});
  Object.keys(b.xpAwardedTheory || {}).forEach(k => {
    if(b.xpAwardedTheory[k]) merged.xpAwardedTheory[k] = true;
  });

  merged.srs = {};
  Object.keys(a.srs || {}).forEach(k => {
    if(String(k).startsWith('theory:') && !useATheory) return;
    merged.srs[k] = a.srs[k];
  });
  Object.keys(b.srs || {}).forEach(k => {
    if(String(k).startsWith('theory:') && !useBTheory) return;
    merged.srs[k] = b.srs[k];
  });

  merged.knownCards = Object.assign({}, a.knownCards || {}, b.knownCards || {});
  Object.keys(a.knownCards || {}).forEach(k => {
    if(a.knownCards[k] === true && !(b.knownCards && b.knownCards[k] === true && bNewer)){
      if(!(b.knownCards && Object.prototype.hasOwnProperty.call(b.knownCards, k) && bNewer)){
        merged.knownCards[k] = true;
      }
    }
  });
  merged.cardRatings = Object.assign({}, a.cardRatings || {}, b.cardRatings || {});
  merged.updatedAt = Math.max(a.updatedAt || 0, b.updatedAt || 0) || Date.now();
  return sanitizeTechInterviewState(merged);
}

let techInterviewState = loadTechInterviewState();
window.techInterviewState = techInterviewState;
window.loadTechInterviewState = loadTechInterviewState;

function resetInterviewToPathRoot(nextMode){
  const tiSt = (typeof techInterviewState !== 'undefined' && techInterviewState)
    ? techInterviewState
    : (typeof loadTechInterviewState === 'function' ? loadTechInterviewState() : null);
  if(tiSt){
    if(nextMode === 'tech' || nextMode === 'hr'){
      tiSt.activeMode = nextMode;
    }
    tiSt.subView = 'path';
    tiSt.sprintFinished = false;
    if(typeof saveTechInterviewState === 'function') saveTechInterviewState(tiSt);
  }
  if(typeof mockInterviewState !== 'undefined' && mockInterviewState){
    mockInterviewState.tab = 'hr';
    mockInterviewState.hrSubTab = 'path';
    if(typeof saveMockInterviewState === 'function') saveMockInterviewState();
  }
}
window.resetInterviewToPathRoot = resetInterviewToPathRoot;
window.saveTechInterviewState = saveTechInterviewState;
window.mergeTechInterviewStates = mergeTechInterviewStates;

function getTechStageCards(stageId){
  return TECH_INTERVIEW_CARDS.filter(c => c.stageId === stageId);
}

function getTechInterviewStats(){
  const ti = techInterviewState || loadTechInterviewState();
  const knownMap = ti.knownCards || {};
  const readNotesMap = ti.readNotes || {};
  const completedStagesMap = ti.completedStages || {};
  const totalCards = TECH_INTERVIEW_CARDS.length;
  const doneCards = TECH_INTERVIEW_CARDS.filter(c => knownMap[c.id] === true).length;
  const weakCount = TECH_INTERVIEW_CARDS.filter(c => knownMap[c.id] === false).length;
  const totalNotes = TECH_INTERVIEW_STAGES.length;
  const doneNotes = TECH_INTERVIEW_STAGES.filter(st => !!readNotesMap[st.id]).length;
  const totalStages = TECH_INTERVIEW_STAGES.length;
  const doneStages = TECH_INTERVIEW_STAGES.filter(st => {
    if(completedStagesMap[st.id]) return true;
    const stCards = getTechStageCards(st.id);
    const stTasks = (typeof TECH_STAGE_TASK_IDS !== 'undefined' && Array.isArray(TECH_STAGE_TASK_IDS[st.id])) ? TECH_STAGE_TASK_IDS[st.id] : [];
    const stTasksDone = stTasks.length === 0 || stTasks.every(tid => (typeof isTechIdeTaskSolved === 'function') ? isTechIdeTaskSolved(tid) : false);
    return !!readNotesMap[st.id] && stCards.length > 0 && stCards.every(c => knownMap[c.id] === true) && stTasksDone;
  }).length;
  let totalTasks = 0;
  let doneTasks = 0;
  let nextTaskStageId = '';
  let nextTaskId = null;
  if(typeof TECH_STAGE_TASK_IDS !== 'undefined' && TECH_STAGE_TASK_IDS){
    TECH_INTERVIEW_STAGES.forEach(st => {
      const ids = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
      ids.forEach(tid => {
        totalTasks += 1;
        const solved = (typeof isTechIdeTaskSolved === 'function') ? isTechIdeTaskSolved(tid) : false;
        if(solved){
          doneTasks += 1;
        } else if(nextTaskId === null){
          nextTaskStageId = st.id;
          nextTaskId = tid;
        }
      });
    });
    if(nextTaskId === null){
      for(let i = 0; i < TECH_INTERVIEW_STAGES.length; i++){
        const ids = Array.isArray(TECH_STAGE_TASK_IDS[TECH_INTERVIEW_STAGES[i].id]) ? TECH_STAGE_TASK_IDS[TECH_INTERVIEW_STAGES[i].id] : [];
        if(ids.length > 0){
          nextTaskStageId = TECH_INTERVIEW_STAGES[i].id;
          nextTaskId = ids[0];
          break;
        }
      }
    }
  }
  const totalUnits = totalCards + totalNotes + totalTasks;
  const doneUnits = doneCards + doneNotes + doneTasks;
  const unitsPct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;
  const stagesPct = totalStages > 0 ? Math.round((doneStages / totalStages) * 100) : 0;
  const overallPct = Math.max(unitsPct, stagesPct);
  return { knownMap, readNotesMap, completedStagesMap, totalCards, doneCards, weakCount, totalNotes, doneNotes, totalTasks, doneTasks, nextTaskStageId, nextTaskId, totalStages, doneStages, totalUnits, doneUnits, overallPct };
}

function getTechInterviewPoolCards(forceReshuffle){
  const ti = techInterviewState || loadTechInterviewState();
  const filter = ti.selectedStageId || 'all';
  const knownMap = ti.knownCards || {};
  let baseCards = TECH_INTERVIEW_CARDS;
  if(filter === 'weak'){
    baseCards = TECH_INTERVIEW_CARDS.filter(c => knownMap[c.id] === false);
  } else if(filter !== 'all'){
    baseCards = TECH_INTERVIEW_CARDS.filter(c => c.stageId === filter);
  }
  const hidePath = !!ti.hidePathKnown;
  if(hidePath && typeof isCardKnownViaPath === 'function'){
    baseCards = baseCards.filter(c => !isCardKnownViaPath(c));
  }
  const baseIds = baseCards.map(c => c.id);
  const needRebuild = forceReshuffle
    || ti.cardOrderFilter !== filter
    || !!ti.cardOrderHidePath !== hidePath
    || !Array.isArray(ti.cardOrder)
    || ti.cardOrder.length !== baseIds.length
    || baseIds.some(id => !ti.cardOrder.includes(id));
  if(needRebuild){
    const nextOrder = forceReshuffle ? baseIds.slice() : baseIds.slice();
    if(forceReshuffle){
      for(let i = nextOrder.length - 1; i > 0; i--){
        const j = Math.floor(Math.random() * (i + 1));
        const tmp = nextOrder[i];
        nextOrder[i] = nextOrder[j];
        nextOrder[j] = tmp;
      }
    }
    ti.cardOrder = nextOrder;
    ti.cardOrderFilter = filter;
    ti.cardOrderHidePath = hidePath;
    saveTechInterviewState(ti);
  }
  const byId = {};
  baseCards.forEach(c => { byId[c.id] = c; });
  return ti.cardOrder.map(id => byId[id]).filter(Boolean);
}
window.getTechInterviewPoolCards = getTechInterviewPoolCards;
window.TECH_INTERVIEW_STAGES = TECH_INTERVIEW_STAGES;
window.TECH_INTERVIEW_CARDS = TECH_INTERVIEW_CARDS;

let _interviewSyncIndex = null;
function invalidateInterviewSyncIndex(){
  _interviewSyncIndex = null;
}
function _normalizeSyncCardKey(cardKey){
  if(typeof cardKey !== 'string' || !cardKey) return '';
  return (typeof sanitizeCardKey === 'function') ? sanitizeCardKey(cardKey) : cardKey.trim();
}
function isPathCardKnown(cardKey){
  const k = _normalizeSyncCardKey(cardKey);
  if(!k || typeof state === 'undefined' || !state) return false;
  const ratings = state.cardRatings;
  if(ratings && typeof ratings === 'object' && Number(ratings[k]) >= 3) return true;
  const srs = state.cardSrs;
  if(srs && typeof srs === 'object' && srs[k] && Number(srs[k].lastGrade) >= 3) return true;
  return false;
}
function isCardKnownViaPath(card){
  if(!card || !Array.isArray(card.syncCardKeys) || card.syncCardKeys.length === 0) return false;
  return card.syncCardKeys.some(k => isPathCardKnown(k));
}
function _getInterviewSyncIndex(){
  if(_interviewSyncIndex) return _interviewSyncIndex;
  const idx = Object.create(null);
  const addList = (arr) => {
    if(!Array.isArray(arr)) return;
    arr.forEach(card => {
      if(!card || !card.id || !Array.isArray(card.syncCardKeys)) return;
      card.syncCardKeys.forEach(rawKey => {
        const k = _normalizeSyncCardKey(rawKey);
        if(!k) return;
        if(!idx[k]) idx[k] = [];
        if(!idx[k].includes(card.id)) idx[k].push(card.id);
      });
    });
  };
  if(typeof HR_KEYWORD_CARDS !== 'undefined') addList(HR_KEYWORD_CARDS);
  if(typeof TECH_INTERVIEW_CARDS !== 'undefined') addList(TECH_INTERVIEW_CARDS);
  _interviewSyncIndex = idx;
  return idx;
}
function getPathCardInterviewSync(cardKey){
  const k = _normalizeSyncCardKey(cardKey);
  if(!k) return false;
  const idx = _getInterviewSyncIndex();
  const linkedIds = idx[k];
  if(!Array.isArray(linkedIds) || linkedIds.length === 0) return false;
  const hrKnown = (typeof state !== 'undefined' && state && state.hrKnownTerms && typeof state.hrKnownTerms === 'object') ? state.hrKnownTerms : null;
  const tiKnown = (typeof techInterviewState !== 'undefined' && techInterviewState && techInterviewState.knownCards && typeof techInterviewState.knownCards === 'object') ? techInterviewState.knownCards : null;
  return linkedIds.some(id => Boolean((hrKnown && hrKnown[id] === true) || (tiKnown && tiKnown[id] === true)));
}
function propagateInterviewKnownToPath(card){
  if(!card || !Array.isArray(card.syncCardKeys) || card.syncCardKeys.length === 0) return false;
  if(typeof state === 'undefined' || !state) return false;
  if(typeof ensureExtendedState === 'function') ensureExtendedState();
  state.cardRatings = state.cardRatings || {};
  state.cardSrs = state.cardSrs || {};
  const todayStr = (typeof dateIsoKey === 'function') ? dateIsoKey() : new Date().toISOString().slice(0, 10);
  const dueStr = (typeof addDaysToDateKey === 'function') ? addDaysToDateKey(todayStr, 3) : todayStr;
  let changed = false;
  card.syncCardKeys.forEach(rawKey => {
    const k = _normalizeSyncCardKey(rawKey);
    if(!k) return;
    const alreadyKnown = Number(state.cardRatings[k]) >= 3 || (state.cardSrs[k] && Number(state.cardSrs[k].lastGrade) >= 3);
    if(alreadyKnown) return;
    state.cardRatings[k] = 3;
    state.cardSrs[k] = {
      reps: 1,
      interval: 3,
      ease: 2.5,
      lapses: 0,
      lastReview: todayStr,
      dueDate: dueStr,
      lastGrade: 3,
      reviewedAt: Date.now(),
      syncedFrom: 'interview'
    };
    changed = true;
  });
  if(changed && typeof saveState === 'function') saveState(state);
  return changed;
}
window.invalidateInterviewSyncIndex = invalidateInterviewSyncIndex;
window.isPathCardKnown = isPathCardKnown;
window.isCardKnownViaPath = isCardKnownViaPath;
window.getPathCardInterviewSync = getPathCardInterviewSync;
window.propagateInterviewKnownToPath = propagateInterviewKnownToPath;

window.AUTH_STATUS = window.AUTH_STATUS || { checked: false, authenticated: false, site_lock_enabled: false, has_private_profile: false };
window.PRIVATE_PROFILE_DATA = window.PRIVATE_PROFILE_DATA || null;
let _authProfileFetchPromise = null;

function getHrPitchTemplate(isMale){
  const p = window.PRIVATE_PROFILE_DATA;
  if(isMale){
    return (p && p.pitchTemplateMale) ? p.pitchTemplateMale : HR_PITCH_TEMPLATE_MALE;
  }
  return (p && p.pitchTemplate) ? p.pitchTemplate : HR_PITCH_TEMPLATE;
}

function getHrOfferSalary(){
  const ui = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {};
  return mockInterviewState.hrOfferSalary || ui.defaultOfferSalary || 85000;
}

function getHrOfferSalaryPhrase(salary){
  const ui = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {};
  const s = (salary !== undefined ? salary : getHrOfferSalary()).toLocaleString('ru-RU');
  if(ui.offerSalaryPhrasePrefix){
    return `${ui.offerSalaryPhrasePrefix} ${s} ${ui.offerSalaryPhraseSuffix || ''}`.trim();
  }
  return `Я ориентируюсь на вилку от ${s} рублей на руки на испытательный срок, с возможностью пересмотра по результатам его прохождения.`;
}

function applyPrivateProfile(profile){
  if(!profile || typeof profile !== 'object') return;
  window.PRIVATE_PROFILE_DATA = profile;
  const mergeById = (arr, map) => {
    if(!Array.isArray(arr) || !map || typeof map !== 'object') return;
    const existingIds = new Set();
    arr.forEach(item => {
      if(item && item.id){
        existingIds.add(item.id);
        if(map[item.id] && typeof map[item.id] === 'object'){
          const baseSyncKeys = Array.isArray(item.syncCardKeys) ? item.syncCardKeys.slice() : null;
          Object.assign(item, map[item.id]);
          if(!Array.isArray(map[item.id].syncCardKeys) && baseSyncKeys){
            item.syncCardKeys = baseSyncKeys;
          }
        }
      }
    });
    Object.keys(map).forEach(id => {
      if(!existingIds.has(id) && map[id] && typeof map[id] === 'object'){
        arr.push(Object.assign({ id }, map[id]));
      }
    });
  };
  const baseHrNoteMeta = {};
  if(typeof HR_NOTES !== 'undefined' && Array.isArray(HR_NOTES)){
    HR_NOTES.forEach(n => {
      if(n && n.id){
        baseHrNoteMeta[n.id] = {
          syncNoteIds: Array.isArray(n.syncNoteIds) ? n.syncNoteIds.slice() : null,
          steps: Array.isArray(n.steps) ? n.steps.slice() : null
        };
      }
    });
  }
  mergeById(HR_NOTES, profile.notes);
  if(typeof HR_NOTES !== 'undefined' && Array.isArray(HR_NOTES)){
    HR_NOTES.forEach(n => {
      const bm = (n && n.id) ? baseHrNoteMeta[n.id] : null;
      if(!n || !bm) return;
      if(!Array.isArray(n.syncNoteIds) && bm.syncNoteIds){
        n.syncNoteIds = bm.syncNoteIds.slice();
      }
      if((!Array.isArray(n.steps) || !n.steps.length) && bm.steps){
        n.steps = bm.steps.slice();
      }
    });
  }
  mergeById(HR_PRACTICE_TASKS, profile.tasks);
  mergeById(HR_GENERAL_QUESTIONS, profile.questions);
  mergeById(HR_KEYWORD_CARDS, profile.cards);
  mergeById(HR_UNCOMFORTABLE_QUESTIONS, profile.uncomfortableQuestions);
  mergeById(HR_QUESTIONS_TO_COMPANY, profile.questionsToCompany);
  const baseHrPathNoteIds = {};
  if(typeof HR_SCREENING_PATH !== 'undefined' && Array.isArray(HR_SCREENING_PATH)){
    HR_SCREENING_PATH.forEach(st => {
      if(st && st.id && Array.isArray(st.noteIds)){
        baseHrPathNoteIds[st.id] = st.noteIds.slice();
      }
    });
  }
  mergeById(HR_SCREENING_PATH, profile.screeningPath);
  if(typeof HR_SCREENING_PATH !== 'undefined' && Array.isArray(HR_SCREENING_PATH)){
    HR_SCREENING_PATH.forEach(st => {
      const baseIds = (st && st.id) ? baseHrPathNoteIds[st.id] : null;
      if(!st || !baseIds) return;
      const curIds = Array.isArray(st.noteIds) ? st.noteIds : [];
      if(curIds.length < baseIds.length){
        const merged = [];
        baseIds.forEach(id => { if(!merged.includes(id)) merged.push(id); });
        curIds.forEach(id => { if(!merged.includes(id)) merged.push(id); });
        st.noteIds = merged;
      }
    });
  }
  if(typeof STAR_SCENARIOS !== 'undefined') mergeById(STAR_SCENARIOS, profile.starScenarios);
  if(profile.techInterview && typeof profile.techInterview === 'object'){
    if(typeof TECH_INTERVIEW_STAGES !== 'undefined' && profile.techInterview.stages){
      const baseStageCheatMeta = {};
      TECH_INTERVIEW_STAGES.forEach(st => {
        if(st && st.id && Array.isArray(st.cheatsheet)){
          baseStageCheatMeta[st.id] = st.cheatsheet.map(ch => ({
            syncNoteIds: Array.isArray(ch && ch.syncNoteIds) ? ch.syncNoteIds.slice() : null,
            steps: Array.isArray(ch && ch.steps) ? ch.steps.slice() : null
          }));
        }
      });
      mergeById(TECH_INTERVIEW_STAGES, profile.techInterview.stages);
      TECH_INTERVIEW_STAGES.forEach(st => {
        const metaList = st && st.id ? baseStageCheatMeta[st.id] : null;
        if(!metaList || !Array.isArray(st.cheatsheet)) return;
        st.cheatsheet.forEach((ch, idx) => {
          const baseMeta = metaList[idx];
          if(!ch || !baseMeta) return;
          if(!Array.isArray(ch.syncNoteIds) && baseMeta.syncNoteIds){
            ch.syncNoteIds = baseMeta.syncNoteIds.slice();
          }
          if(!Array.isArray(ch.steps) && baseMeta.steps){
            ch.steps = baseMeta.steps.slice();
          }
        });
      });
    }
    if(typeof TECH_INTERVIEW_CARDS !== 'undefined' && profile.techInterview.cards){
      mergeById(TECH_INTERVIEW_CARDS, profile.techInterview.cards);
    }
    if(profile.techInterview.theoryRev && typeof reconcileTechTheoryRevision === 'function' && typeof techInterviewState !== 'undefined'){
      reconcileTechTheoryRevision(techInterviewState, profile.techInterview.theoryRev, true);
    }
  }
  if(Array.isArray(profile.curatedTaskIds) && profile.curatedTaskIds.length && typeof MOCK_CURATED_TASK_IDS !== 'undefined' && Array.isArray(MOCK_CURATED_TASK_IDS)){
    MOCK_CURATED_TASK_IDS.splice(0, MOCK_CURATED_TASK_IDS.length, ...profile.curatedTaskIds);
  }
  if(profile.ui && typeof mockInterviewState !== 'undefined' && !mockInterviewState._hrSalaryTouched){
    if(profile.ui.defaultOfferLvl) mockInterviewState.hrOfferLvl = profile.ui.defaultOfferLvl;
    if(profile.ui.defaultOfferSalary) mockInterviewState.hrOfferSalary = profile.ui.defaultOfferSalary;
  }

  if(profile.scheduledEvent && typeof state !== 'undefined'){
    if(typeof ensureScheduledEventsState === 'function'){
      ensureScheduledEventsState();
    }
    if(Array.isArray(state.scheduledEvents)){
      const ev = state.scheduledEvents.find(x => x.id === (profile.scheduledEvent.id || 'ev-hr-main'));
      if(ev){
        if(ev.title === 'Python Backend Developer (Junior)' && profile.scheduledEvent.title){
          ev.title = profile.scheduledEvent.title;
        }
        if(ev.company === 'Backend-команда (FastAPI / PostgreSQL)' && profile.scheduledEvent.company){
          ev.company = profile.scheduledEvent.company;
        }
      }
    }
  }
  if(typeof invalidateInterviewSyncIndex === 'function') invalidateInterviewSyncIndex();
  window.__srsStatsMemo = null;
  window.__srsDailyMemo = null;
  window.__deckTierCache = null;
  window.__noteSrsStatsMemo = null;
  window.__noteTierCache = null;
  window.__dueCardsQueueMemo = null;
  window.__thermoCooldownMemo = null;
  if(typeof cardsHubState !== 'undefined' && cardsHubState && Array.isArray(cardsHubState.dueQueue) && cardsHubState.dueQueue.length > 0){
    cardsHubState.dueQueue = cardsHubState.dueQueue.filter(item => item && isDeckAllowedInSrsQueue(item.deckId, item.deckId + ':' + item.cardIdx));
    if(cardsHubState.duePos >= cardsHubState.dueQueue.length){
      cardsHubState.duePos = 0;
    }
    const rebuiltReviewed = {};
    cardsHubState.dueQueue.forEach((it, idx) => {
      if(it && (it.reviewed === true || it.answered === true)) rebuiltReviewed[idx] = true;
    });
    cardsHubState.reviewedDueIndices = rebuiltReviewed;
    cardsHubState.sprintStartPos = (cardsHubState.duePos || 0) - Math.max(0, Math.min(14, Number(cardsHubState.sprintStep) || 0));
    if(typeof saveCardsHubPosState === 'function') saveCardsHubPosState();
  }
}

function updateAuthButtonsUI(){
  const isHttp = (typeof location !== 'undefined') && (location.protocol === 'http:' || location.protocol === 'https:');
  const isAuth = !!(window.AUTH_STATUS && window.AUTH_STATUS.authenticated);
  const label = isAuth ? 'Выйти из сессии' : 'Войти';
  const sec = document.getElementById('settings-auth-section');
  if(sec) sec.style.display = isHttp ? '' : 'none';
  document.querySelectorAll('[data-auth-action="toggle"]').forEach(btn => {
    if(!isHttp){
      btn.style.display = 'none';
      return;
    }
    const lblEl = btn.querySelector('.auth-btn-label');
    if(lblEl){
      lblEl.textContent = label;
    } else {
      btn.textContent = label;
    }
  });
}

const PRIVATE_PROFILE_SESSION_KEY = 'academy_private_profile_cache_v1';

function hydrateCachedPrivateProfileSync(){
  if(typeof sessionStorage === 'undefined') return false;
  try {
    const raw = sessionStorage.getItem(PRIVATE_PROFILE_SESSION_KEY);
    if(!raw) return false;
    if(window.__appliedPrivateProfileSig === raw) return true;
    const profData = JSON.parse(raw);
    if(!profData || typeof profData !== 'object') return false;
    applyPrivateProfile(profData);
    window.__appliedPrivateProfileSig = raw;
    return true;
  } catch (_) {
    return false;
  }
}

async function handleAuthToggleAction(){
  if(typeof location === 'undefined' || location.protocol === 'file:') return;
  if(window.AUTH_STATUS && window.AUTH_STATUS.authenticated){
    try {
      await fetch('/api/v1/auth/logout', { method: 'POST', credentials: 'same-origin', cache: 'no-store' });
    } catch (_) {}
    try { sessionStorage.removeItem(PRIVATE_PROFILE_SESSION_KEY); } catch (_) {}
    window.__appliedPrivateProfileSig = null;
    window.AUTH_STATUS.authenticated = false;
    window.PRIVATE_PROFILE_DATA = null;
    if(window.AUTH_STATUS.site_lock_enabled){
      window.location.href = '/login';
    } else {
      window.location.reload();
    }
  } else {
    window.location.href = '/login';
  }
}

async function loadAuthAndPrivateProfile(forceReload){
  if(typeof location === 'undefined' || location.protocol === 'file:' || typeof fetch !== 'function'){
    return window.AUTH_STATUS;
  }
  if(_authProfileFetchPromise && !forceReload){
    return _authProfileFetchPromise;
  }
  _authProfileFetchPromise = (async () => {
    try {
      const meRes = await fetch('/api/v1/auth/me', { credentials: 'same-origin', cache: 'no-store' });
      if(!meRes.ok){
        window.AUTH_STATUS.checked = true;
        updateAuthButtonsUI();
        return window.AUTH_STATUS;
      }
      const meData = await meRes.json();
      window.AUTH_STATUS = Object.assign({ checked: true }, meData);
      if(meData.authenticated !== true){
        try { sessionStorage.removeItem(PRIVATE_PROFILE_SESSION_KEY); } catch (_) {}
      }
      if(meData.authenticated === true && (!window.PRIVATE_PROFILE_DATA || forceReload || !window.__privateProfileFetchedFromNet)){
        const profRes = await fetch('/api/v1/private/profile', { credentials: 'same-origin', cache: 'no-store' });
        if(profRes.ok){
          const profData = await profRes.json();
          window.__privateProfileFetchedFromNet = true;
          let nextSig = '';
          try { nextSig = JSON.stringify(profData); } catch (_) {}
          if(nextSig){
            try { sessionStorage.setItem(PRIVATE_PROFILE_SESSION_KEY, nextSig); } catch (_) {}
          }
          const profileChanged = !nextSig || (nextSig !== window.__appliedPrivateProfileSig);
          if(profileChanged){
            applyPrivateProfile(profData);
            if(nextSig) window.__appliedPrivateProfileSig = nextSig;
            if(window.__initialBootRenderedOnce){
              const _actEl = (typeof document !== 'undefined') ? document.activeElement : null;
              const _actTag = (_actEl && _actEl.tagName) ? _actEl.tagName.toLowerCase() : '';
              const _inEditor = (_actTag === 'textarea' || _actTag === 'input' || Boolean(_actEl && _actEl.isContentEditable) || Boolean(typeof document !== 'undefined' && (document.getElementById('ti-ide-editor') || document.getElementById('ti-note-feed') || document.getElementById('ti-active-card'))));
              if(_inEditor){
                if(typeof renderUnifiedNavigation === 'function') renderUnifiedNavigation();
              } else if(typeof render === 'function'){
                const h = (typeof location !== 'undefined' ? location.hash : '') || '#/';
                if(h === '#/' || h === '' || h === '#dashboard' || h === '#/dashboard' || h === '#map' || h === '#/map' || h.startsWith('#srs') || h.startsWith('#/srs') || h.startsWith('#interval') || h.startsWith('#/interval') || h.startsWith('#cards') || h.startsWith('#/cards') || h.startsWith('#notes-review') || h.startsWith('#/notes-review') || h.startsWith('#practice-review') || h.startsWith('#/practice-review') || h.startsWith('#mock') || h.startsWith('#/mock') || h.startsWith('#interview-sim') || h.startsWith('#/interview-sim') || h.startsWith('#hr') || h.startsWith('#/hr') || h.startsWith('#path') || h.startsWith('#/path')){
                  if(typeof runSilentUiRerender === 'function') runSilentUiRerender();
                  else render();
                } else if(typeof renderUnifiedNavigation === 'function'){
                  renderUnifiedNavigation();
                }
              }
            }
          }
        }
      }
      updateAuthButtonsUI();
      return window.AUTH_STATUS;
    } catch (_) {
      window.AUTH_STATUS.checked = true;
      updateAuthButtonsUI();
      return window.AUTH_STATUS;
    } finally {
      _authProfileFetchPromise = null;
    }
  })();
  return _authProfileFetchPromise;
}

function ensureScheduledEventsState(){
  if(!state.scheduledEvents || !Array.isArray(state.scheduledEvents) || state.scheduledEvents.length === 0){
    const privEv = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.scheduledEvent) || {};
    state.scheduledEvents = [
      {
        id: privEv.id || 'ev-hr-main',
        title: privEv.title || 'Python Backend Developer (Junior)',
        company: privEv.company || 'Backend-команда (FastAPI / PostgreSQL)',
        type: privEv.type || 'hr',
        date: Date.now() + 48 * 3600 * 1000,
        active: true,
        completed: false
      }
    ];
  }
  return state.scheduledEvents;
}

function getActiveScheduledEvent(){
  const events = ensureScheduledEventsState();
  return events.find(x => x.active && !x.completed) || events[0];
}

function formatDatetimeLocal(ts){
  const d = new Date(ts);
  const pad = n => String(n).padStart(2, '0');
  const yyyy = d.getFullYear();
  const MM = pad(d.getMonth() + 1);
  const dd = pad(d.getDate());
  const hh = pad(d.getHours());
  const mm = pad(d.getMinutes());
  return `${yyyy}-${MM}-${dd}T${hh}:${mm}`;
}

function renderScreeningBannerHTML(){
  const ev = getActiveScheduledEvent();
  if(!ev) return '';

  const ui = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {};
  const badgeTitle = ui.screeningBadgeTitle || 'ТРЕНАЖЁР СКРИНИНГА';
  const bannerDesc = ui.screeningBannerDesc || 'Экспресс-подготовка: Питч 120с · 74 карточки · Кейсы STAR · Условия оффера';
  const bannerCta = ui.screeningBannerCta || 'К ПОДГОТОВКЕ ➔';

  const diffMs = ev.date - Date.now();
  const diffHours = Math.max(0, Math.round(diffMs / (3600 * 1000)));
  const diffDays = Math.floor(diffHours / 24);
  const remHours = diffHours % 24;
  const timeLabel = diffDays > 0 ? `${diffDays} д. ${remHours} ч.` : `${diffHours} ч.`;

  return `
    <div class="sprint-war-room-banner" style="margin-bottom:16px;">
      <div class="swr-content" style="position:relative;z-index:2;">
        <div class="swr-badge">
          <span class="swr-pulse-dot"></span>
          <span>${escapeHtmlStr(badgeTitle)} · ДО ИНТЕРВЬЮ: ${timeLabel}</span>
        </div>
        <h2 class="swr-title" style="margin:4px 0 6px 0;font-size:1.25rem;font-weight:800;color:var(--ink);">${escapeHtmlStr(ev.title)} (${escapeHtmlStr(ev.company)})</h2>
        <p class="swr-desc" style="margin:0;font-size:0.86rem;color:var(--ink-soft);">${escapeHtmlStr(bannerDesc)}</p>
      </div>
      <div class="swr-actions" style="position:relative;z-index:2;display:flex;align-items:center;gap:10px;flex-wrap:wrap;">
        <button class="btn btn-primary dominant-btn" data-open-hr-sprint="true" style="padding:9px 18px;font-weight:700;">${escapeHtmlStr(bannerCta)}</button>
      </div>
    </div>
  `;
}

function getHrOverallSprintStats(){
  const readMap = (state && state.hrReadNotes) || {};
  const knownMap = (state && state.hrKnownTerms) || {};
  const solvedMap = (state && state.hrSolvedTasks) || {};
  const totalNotes = HR_NOTES.length;
  const doneNotes = HR_NOTES.filter(n => readMap[n.id]).length;
  const totalCards = HR_KEYWORD_CARDS.length;
  const doneCards = HR_KEYWORD_CARDS.filter(c => knownMap[c.id] === true).length;
  const totalTasks = HR_PRACTICE_TASKS.length;
  const doneTasks = HR_PRACTICE_TASKS.filter(t => solvedMap[t.id]).length;
  const totalUnits = totalNotes + totalCards + totalTasks;
  const doneUnits = doneNotes + doneCards + doneTasks;
  const overallPct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;
  return { readMap, knownMap, solvedMap, totalNotes, doneNotes, totalCards, doneCards, totalTasks, doneTasks, totalUnits, doneUnits, overallPct };
}

const ROUTE_ICONS = {
  bolt: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"></polygon></svg>',
  cal: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>',
  snake: '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="6" cy="19" r="3"></circle><path d="M9 19h8.5a3.5 3.5 0 0 0 0-7h-11a3.5 3.5 0 0 1 0-7H15"></path><circle cx="18" cy="5" r="3"></circle></svg>',
  checkThin: '<svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>'
};

function buildRouteStepIconHTML(index1Based, opts){
  opts = opts || {};
  const numStr = String(index1Based);
  if(opts.isDone){
    return `<div class="pro-icon-done" aria-label="${escapeHtmlStr(opts.doneLabel || 'Пройдено')}">${ICONS.checkSm}</div>`;
  }
  if(opts.isActive){
    return `<div class="pro-icon-active pro-icon-active--num" aria-label="${escapeHtmlStr(opts.activeLabel || 'Текущий шаг')} ${numStr}">${numStr}</div>`;
  }
  return `<div class="pro-icon-unlocked" aria-label="${escapeHtmlStr(opts.unlockedLabel || 'Шаг')} ${numStr}">${numStr}</div>`;
}

function buildRouteSubtreeHTML(subitems){
  if(!Array.isArray(subitems) || subitems.length < 1) return '';
  return `<div class="route-sub-tree">${subitems.map((it, idx) => {
    const isDone = it.state === 'done';
    const isNext = it.state === 'next';
    const isExam = !!it.isExam;
    let markHTML = `<span class="route-sub-dot route-sub-dot--todo" style="--sub-idx:${idx};"></span>`;
    if(isExam){
      markHTML = `<span class="route-sub-diamond${isDone ? ' route-sub-diamond--done' : ''}" style="--sub-idx:${idx};"></span>`;
    } else if(isDone){
      markHTML = `<span class="route-sub-dot route-sub-dot--done" style="--sub-idx:${idx};"></span>`;
    } else if(isNext){
      markHTML = `<span class="route-sub-dot route-sub-dot--next" style="--sub-idx:${idx};"></span>`;
    }
    const metaCls = isExam
      ? 'route-sub-meta--exam'
      : (isDone ? 'route-sub-meta--done' : (isNext ? 'route-sub-meta--next' : ''));
    const rowCls = [
      'route-sub-row',
      'ti-touch-btn',
      isDone ? 'route-sub-row--done' : '',
      isNext ? 'route-sub-row--next' : '',
      isExam ? 'route-sub-row--exam' : ''
    ].filter(Boolean).join(' ');
    return `<button type="button" class="${rowCls}" ${it.attrs || ''}>
      <span class="route-sub-mark" aria-hidden="true">${markHTML}</span>
      <span class="route-sub-title">${escapeHtmlStr(it.title)}</span>
      ${it.status ? `<span class="route-sub-meta ${metaCls}">${escapeHtmlStr(it.status)}</span>` : ''}
    </button>`;
  }).join('')}</div>`;
}

function buildSpectralProgressBarHTML(pct, ariaLabel){
  const safePct = Math.max(0, Math.min(100, Number(pct) || 0));
  const label = escapeHtmlStr(ariaLabel || 'Прогресс маршрута');
  return `
    <div class="ti-spectral-track" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${safePct}" title="${label}: ${safePct}%">
      ${safePct > 0 ? `<div class="ti-spectral-glow" style="width:${safePct}%;"></div>` : ''}
      <div class="ti-spectral-fill" style="width:${safePct}%;"></div>
    </div>
  `;
}

function buildRouteEventLinkHTML(){
  const ev = (typeof getActiveScheduledEvent === 'function') ? getActiveScheduledEvent() : null;
  const companyRaw = ev && ev.company ? String(ev.company).replace(/\s*\([^)]*\)/, '').trim() : '';
  const hasRealCompany = Boolean(companyRaw && companyRaw !== 'Целевая компания');
  const evDateNum = ev && ev.date ? Number(ev.date) : 0;
  const isEvEditing = Boolean(typeof mockInterviewState !== 'undefined' && mockInterviewState && mockInterviewState.showEventEditor);

  let evDateText = '';
  let evLeftText = '';
  if(evDateNum && !isNaN(evDateNum)){
    const monthsRu = ['янв', 'фев', 'мар', 'апр', 'май', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
    const dObj = new Date(evDateNum);
    const pad2 = n => String(n).padStart(2, '0');
    evDateText = `${dObj.getDate()} ${monthsRu[dObj.getMonth()]}, ${pad2(dObj.getHours())}:${pad2(dObj.getMinutes())}`;
    const diffMs = evDateNum - Date.now();
    if(diffMs > 0){
      const diffH = Math.max(1, Math.round(diffMs / 3600000));
      const diffD = Math.floor(diffH / 24);
      const remH = diffH % 24;
      evLeftText = diffD > 0 ? (remH > 0 ? `~${diffD} д. ${remH} ч.` : `~${diffD} д.`) : `~${diffH} ч.`;
    }
  }

  if(hasRealCompany){
    return `<button type="button" class="ti-event-link ti-touch-btn${isEvEditing ? ' is-editing' : ''}" data-toggle-inline-event-editor="true" title="Изменить компанию и дату собеседования">
      <span class="ti-event-link__cal">${ROUTE_ICONS.cal}</span>
      <span class="ti-event-link__co">${escapeHtmlStr(companyRaw)}</span>
      ${evDateText ? `<span class="ti-event-link__sep" aria-hidden="true">·</span><span class="ti-event-link__date">${escapeHtmlStr(evDateText)}</span>` : ''}
      ${evLeftText ? `<span class="ti-event-link__tag">(${escapeHtmlStr(evLeftText)})</span>` : ''}
      <span class="ti-event-link__chev" aria-hidden="true">›</span>
    </button>`;
  }
  return `<button type="button" class="ti-event-link ti-touch-btn${isEvEditing ? ' is-editing' : ''}" data-toggle-inline-event-editor="true" title="Указать компанию и дату собеседования">
    <span class="ti-event-link__cal">${ROUTE_ICONS.cal}</span>
    <span>+ Указать компанию и дату собеседования</span>
    <span class="ti-event-link__chev" aria-hidden="true">›</span>
  </button>`;
}

function buildMockSlimHeaderHTML(overallPct, metaStat, isCanvasRoute){
  const ev = getActiveScheduledEvent();
  const diffMs = ev ? (Number(ev.date) - Date.now()) : 0;
  const isUpcoming = !!(ev && !ev.completed && diffMs > 0);
  const diffHours = isUpcoming ? Math.max(1, Math.round(diffMs / (3600 * 1000))) : 0;
  const diffDays = Math.floor(diffHours / 24);
  const remHours = diffHours % 24;
  const timeLabel = diffDays > 0 ? `${diffDays} д. ${remHours} ч.` : `${diffHours} ч.`;
  const companyShort = (ev ? ev.company : 'Целевая компания').replace(/\s*\([^)]*\)/, '').trim();
  const pctNum = Math.max(0, Math.min(100, Number(overallPct) || 0));
  const thermo = (typeof getThermodynamicProgressStyle === 'function')
    ? getThermodynamicProgressStyle(pctNum)
    : (isLightThemeActive() ? { bg: 'linear-gradient(90deg, #be123c 0%, #7c3aed 100%)', glow: '0 0 10px rgba(124,58,237,0.35)', boxShadow: '0 0 8px #7c3aed', title: `Готовность: ${pctNum}%` } : { bg: 'linear-gradient(90deg, #dc2626 0%, #34d399 100%)', glow: '0 0 10px rgba(52,211,153,0.4)', boxShadow: '0 0 8px #34d399', title: `Готовность: ${pctNum}%` });
  const fillW = pctNum > 0 ? Math.max(4, pctNum) : 0;
  const curTab = mockInterviewState.tab || 'hr';
  const tiActive = (typeof techInterviewState !== 'undefined' && techInterviewState && techInterviewState.activeMode === 'tech');
  const pctDisplay = metaStat ? escapeHtmlStr(String(metaStat)) : `${pctNum}%`;

  if(isCanvasRoute){
    const modeTitle = curTab === 'live' ? 'Live-Coding' : (curTab === 'star' ? 'STAR-кейсы' : (tiActive ? 'Техническое интервью' : 'HR-скрининг'));
    let cardsChipHTML = '';
    let tiProgressMetaHTML = '';
    if(curTab === 'hr'){
      const tiSt = (tiActive && typeof getTechInterviewStats === 'function') ? getTechInterviewStats() : null;
      const totalCardsNum = tiSt
        ? (Number(tiSt.totalCards) || 0)
        : (Number((typeof getHrOverallSprintStats === 'function' ? getHrOverallSprintStats().totalCards : 0)) || 0);
      const totalTasksNum = tiSt ? (Number(tiSt.totalTasks) || 0) : 0;
      const cardsWord = (typeof pluralizeRu === 'function')
        ? pluralizeRu(totalCardsNum, 'карточка', 'карточки', 'карточек')
        : 'карточек';
      const tasksWord = (typeof pluralizeRu === 'function')
        ? pluralizeRu(totalTasksNum, 'задача', 'задачи', 'задач')
        : 'задач';
      if(!tiActive && totalCardsNum > 0){
        const cardsAttrs = 'data-hr-path-open-cards="all"';
        cardsChipHTML = `
          <div class="ti-path-header__right">
            <button type="button" class="ti-blitz-chip ti-touch-btn" ${cardsAttrs}>${ROUTE_ICONS.bolt}<span>${totalCardsNum} ${cardsWord}</span></button>
          </div>`;
      }
      if(tiSt && tiSt.totalStages > 0){
        const stWord = (typeof pluralizeRu === 'function')
          ? pluralizeRu(tiSt.totalStages, 'этапа', 'этапов', 'этапов')
          : 'этапов';
        tiProgressMetaHTML = `<span class="ti-prog-meta"><span class="ti-prog-meta--full">${tiSt.doneStages} из ${tiSt.totalStages} ${stWord}</span><span class="ti-prog-meta--short">${tiSt.doneStages} / ${tiSt.totalStages}</span></span>`;
      }
    }
    const progressHTML = tiProgressMetaHTML
      ? `<div class="ti-prog-row">${buildSpectralProgressBarHTML(pctNum, `Прогресс подготовки: ${modeTitle}`)}${tiProgressMetaHTML}</div>`
      : buildSpectralProgressBarHTML(pctNum, `Прогресс подготовки: ${modeTitle}`);
    return `
      <header class="mock-slim-header ti-path-hero-air">
        <div class="ti-path-header">
          <div class="ti-path-header__left">
            <h1 class="pro-hero-title">${modeTitle}</h1>
          </div>
          ${cardsChipHTML}
        </div>
        ${buildRouteEventLinkHTML()}
        ${progressHTML}
      </header>
    `;
  }

  return `
    <header class="mock-slim-header">
      <div class="mock-context-bar">
        <div class="mock-context-left">
          <button type="button" class="mock-context-company" data-toggle-inline-event-editor="true" title="Настроить целевое событие и дедлайн">
            <span>${escapeHtmlStr(companyShort)}</span>
            ${isUpcoming ? `<span class="mock-target-time">~${timeLabel}</span>` : ''}
            <span class="hide-on-mobile" style="opacity:0.5;">✎</span>
          </button>
          <span class="mock-context-dot" aria-hidden="true">·</span>
          <span class="mock-context-pct" title="${escapeHtmlStr(thermo.title)}">${pctDisplay}</span>
        </div>
      </div>
      ${tiActive ? `
      <div class="mock-mode-tabs" role="tablist" aria-label="Секции симулятора собеседования">
        <button type="button" role="tab" aria-selected="${curTab==='hr'?'true':'false'}" class="mock-mode-btn ${curTab==='hr'?'active':''}" data-mock-tab="hr">
          <span>Техсобес</span>
        </button>
        <button type="button" role="tab" aria-selected="${curTab==='live'?'true':'false'}" class="mock-mode-btn ${curTab==='live'?'active':''}" data-mock-tab="live">
          <span>Live-Coding</span>
        </button>
        <button type="button" role="tab" aria-selected="${curTab==='star'?'true':'false'}" class="mock-mode-btn ${curTab==='star'?'active':''}" data-mock-tab="star">
          <span>STAR</span>
        </button>
      </div>` : ''}
      <div class="srs-header-progress-track" title="${escapeHtmlStr(thermo.title)}">
        <div class="srs-header-progress-fill-echelon" style="width:${fillW}%;background:${thermo.bg};box-shadow:${fillW > 0 ? thermo.boxShadow : 'none'};"></div>
      </div>
    </header>
  `;
}

function buildMockEventEditorHTML(){
  if(!mockInterviewState.showEventEditor) return '';
  const ev = getActiveScheduledEvent();
  return `
    <div class="mock-glass-box" style="margin-bottom:16px;animation:fadeIn 0.2s ease;">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
        <span style="font-size:0.78rem;font-weight:800;color:var(--ink);text-transform:uppercase;letter-spacing:0.04em;">Целевое событие и дедлайн</span>
        <button type="button" class="btn btn-ghost" data-toggle-inline-event-editor="true" style="padding:2px 8px;font-size:0.8rem;">✕ Свернуть</button>
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;margin-bottom:12px;">
        <div>
          <label style="font-size:0.74rem;color:var(--ink-muted);display:block;margin-bottom:4px;font-weight:600;">Компания:</label>
          <input type="text" id="hr-inline-company" value="${escapeHtmlStr(ev ? ev.company : 'Целевая компания')}" class="code-editor" style="width:100%;box-sizing:border-box;min-height:36px;padding:7px 10px;font-size:0.84rem;border-radius:10px;">
        </div>
        <div>
          <label style="font-size:0.74rem;color:var(--ink-muted);display:block;margin-bottom:4px;font-weight:600;">Вакансия / Позиция:</label>
          <input type="text" id="hr-inline-title" value="${escapeHtmlStr(ev ? ev.title : 'Junior Python-разработчик')}" class="code-editor" style="width:100%;box-sizing:border-box;min-height:36px;padding:7px 10px;font-size:0.84rem;border-radius:10px;">
        </div>
        <div>
          <label style="font-size:0.74rem;color:var(--ink-muted);display:block;margin-bottom:4px;font-weight:600;">Тип интервью:</label>
          <select id="hr-inline-type" class="code-editor" style="width:100%;box-sizing:border-box;min-height:36px;padding:7px 10px;font-size:0.84rem;border-radius:10px;">
            <option value="hr" ${!ev || ev.type==='hr'?'selected':''}>HR-скрининг (Первичное)</option>
            <option value="tech" ${ev && ev.type==='tech'?'selected':''}>Технический скрининг (Эшелон 1)</option>
          </select>
        </div>
        <div>
          <label style="font-size:0.74rem;color:var(--ink-muted);display:block;margin-bottom:4px;font-weight:600;">Дата и время:</label>
          <input type="datetime-local" id="hr-inline-datetime" value="${formatDatetimeLocal(ev ? ev.date : (Date.now()+48*3600*1000))}" class="code-editor" style="width:100%;box-sizing:border-box;min-height:36px;padding:7px 10px;font-size:0.84rem;border-radius:10px;">
        </div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
          <span style="font-size:0.74rem;color:var(--ink-muted);">Пресет:</span>
          <button type="button" class="btn btn-ghost" data-hr-preset-hours="24" style="padding:3px 10px;font-size:0.74rem;border:1px solid var(--line);border-radius:8px;">+24ч</button>
          <button type="button" class="btn btn-ghost" data-hr-preset-hours="48" style="padding:3px 10px;font-size:0.74rem;border:1px solid var(--line);border-radius:8px;">+48ч</button>
          <button type="button" class="btn btn-ghost" data-hr-preset-hours="72" style="padding:3px 10px;font-size:0.74rem;border:1px solid var(--line);border-radius:8px;">+72ч</button>
          <button type="button" class="btn btn-ghost" data-hr-preset-hours="168" style="padding:3px 10px;font-size:0.74rem;border:1px solid var(--line);border-radius:8px;">+7 дней</button>
        </div>
        <div style="display:flex;gap:8px;">
          <button type="button" class="btn btn-ghost" data-toggle-inline-event-editor="true" style="padding:6px 14px;font-size:0.82rem;">Отмена</button>
          <button type="button" class="btn btn-primary dominant-btn" data-save-inline-event="true" style="padding:6px 18px;font-size:0.82rem;font-weight:700;">Сохранить</button>
        </div>
      </div>
    </div>
  `;
}

function renderScreeningModeSwitcherHTML(){
  return '';
}

function getRouteBeadsMaxWindow(){
  return 0;
}

function buildRouteUnitMetaText(notesCount, cardsCount, tasksCount){
  const parts = [];
  const nCnt = Number(notesCount) || 0;
  const cCnt = Number(cardsCount) || 0;
  const tCnt = Number(tasksCount) || 0;
  if(nCnt > 0){
    const nw = (typeof pluralizeRu === 'function') ? pluralizeRu(nCnt, 'конспект', 'конспекта', 'конспектов') : 'конспектов';
    parts.push(nCnt === 1 ? 'Конспект' : `${nCnt} ${nw}`);
  }
  if(cCnt > 0){
    const cw = (typeof pluralizeRu === 'function') ? pluralizeRu(cCnt, 'карточка', 'карточки', 'карточек') : 'карточек';
    parts.push(`${cCnt} ${cw}`);
  }
  if(tCnt > 0){
    const tw = (typeof pluralizeRu === 'function') ? pluralizeRu(tCnt, 'задача', 'задачи', 'задач') : 'задач';
    parts.push(`${tCnt} ${tw}`);
  }
  return parts.join(' · ');
}

function buildRouteChaptersHTML(chapters){
  const list = Array.isArray(chapters) ? chapters : [];
  return list.map(ch => {
    const boxCls = [
      'pro-chapter-box',
      'route-stage-card',
      ch.extraCls || '',
      ch.isActive ? 'pro-chapter-box--active' : '',
      ch.isDone ? 'pro-chapter-box--completed' : '',
      'is-open'
    ].filter(Boolean).join(' ');

    const rows = Array.isArray(ch.rows) ? ch.rows : [];
    const rowsHTML = rows.map((row, rIdx) => {
      const rowCls = row.isDone
        ? 'pro-lesson-row--completed'
        : (row.isActive ? 'pro-lesson-row--active' : 'pro-lesson-row--unlocked');
      const iconHtml = buildRouteStepIconHTML(rIdx + 1, {
        isDone: row.isDone,
        isActive: row.isActive,
        doneLabel: row.doneLabel || 'Пройдено',
        activeLabel: row.activeLabel || 'Текущий шаг',
        unlockedLabel: row.unlockedLabel || 'Шаг'
      });
      const chipStateCls = row.isDone
        ? 'pro-stat-chip--done'
        : (row.hasPartial ? 'pro-stat-chip--partial' : '');
      const rowAttrs = row.attrs || '';
      const showSubLine = Boolean(row.subtitleHTML);
      const chipTitleAttr = row.chipTitle ? ` title="${escapeHtmlStr(row.chipTitle)}"` : '';
      const hasSub = Array.isArray(row.subitems) && row.subitems.length > 0;
      const subtreeHTML = hasSub ? buildRouteSubtreeHTML(row.subitems) : '';

      return `
        <div class="route-unit-group">
          <div class="pro-lesson-row ${rowCls} ti-touch-btn" ${rowAttrs} role="button" tabindex="0">
            <div class="pro-lesson-status-icon">${iconHtml}</div>
            <div class="pro-lesson-info">
              <div class="pro-lesson-title">
                ${escapeHtmlStr(row.title)}
              </div>
              ${showSubLine ? `<div class="pro-lesson-meta-sub">${row.subtitleHTML}</div>` : ''}
            </div>
            <div class="pro-lesson-tail">
              ${row.chipText ? `<span class="pro-stat-chip ${chipStateCls}"${chipTitleAttr}>${escapeHtmlStr(row.chipText)}</span>` : ''}
            </div>
          </div>
          ${subtreeHTML}
        </div>
      `;
    }).join('');

    const chPctNum = ch.isDone ? 100 : Math.max(0, Math.min(100, Number(ch.pct) || 0));
    const statLabel = chPctNum > 0 ? `${chPctNum}%` : '';
    const edgeBarHTML = `<div class="route-stage-card__edge-bar" aria-hidden="true">${chPctNum > 0 ? `<div class="route-stage-card__edge-fill" style="width:${chPctNum}%;"></div>` : ''}</div>`;
    const subText = ch.subtitle || ch.goal || '';
    const eyebrowText = ch.eyebrowLabel || `Этап ${String(ch.stepNum)}`;

    return `
      <div class="${boxCls}">
        <div class="route-stage-card__header">
          <div class="route-stage-card__head">
            <span class="route-stage-card__eyebrow">${ch.isActive ? '<span class="route-stage-card__dot" aria-hidden="true"></span>' : ''}${ch.isDone ? ICONS.checkSm : ''}${escapeHtmlStr(eyebrowText)}</span>
            <span class="route-stage-card__right">
              ${statLabel ? `<span class="route-stage-card__stat">${escapeHtmlStr(statLabel)}</span>` : ''}
            </span>
          </div>
          <div class="route-stage-card__title">${escapeHtmlStr(ch.title)}</div>
          ${subText ? `<div class="route-stage-card__sub" title="${escapeHtmlStr(ch.goal || subText)}">${escapeHtmlStr(subText)}</div>` : ''}
        </div>
        ${edgeBarHTML}
        <div class="pro-lesson-list">
          ${rowsHTML}
          ${ch.extraHTML || ''}
        </div>
      </div>
    `;
  }).join('');
}

function buildMockProPathHTML(cfg){
  const chaptersHTML = buildRouteChaptersHTML(cfg && cfg.chapters);
  const footer = cfg && cfg.footer ? cfg.footer : null;

  const footerHTML = footer ? `
    <div class="pro-chapter-box route-stage-card ti-flat-stage--all-cards ti-touch-btn" ${footer.ctaAttrs || ''} role="button" tabindex="0">
      <div class="route-stage-card__header">
        <div class="route-stage-card__head" style="margin-bottom:4px;">
          <span class="route-stage-card__eyebrow">Следующий шаг</span>
          <span class="route-stage-card__stat"><span>${escapeHtmlStr(footer.ctaLabel)}</span><span aria-hidden="true">›</span></span>
        </div>
        <div class="route-stage-card__title" style="font-size:0.96rem;">${escapeHtmlStr(footer.title)}</div>
        ${footer.subtitle ? `<div class="route-stage-card__sub" title="${escapeHtmlStr(footer.subtitle)}">${escapeHtmlStr(footer.subtitle)}</div>` : ''}
      </div>
    </div>
  ` : '';

  return `
    <div class="hr-path-zen-container">
      ${cfg.topExtraHTML || ''}
      ${chaptersHTML}
      ${footerHTML}
    </div>
  `;
}

const TECH_STAGE_TASK_IDS = {
  "project_defense": [],
  "python_core": [
    262,
    258,
    1121,
    164,
    1162,
    723,
    327,
    734,
    320,
    249,
    1120,
    1103,
    1101,
    1122
  ],
  "sql_postgres": [
    503,
    129,
    508,
    504,
    517,
    519,
    59,
    527,
    115,
    555,
    543,
    196,
    550,
    106,
    514,
    970,
    537
  ],
  "fastapi_pydantic": [
    913,
    273,
    278,
    78,
    33,
    1324,
    382,
    383,
    907,
    906,
    905,
    909,
    112,
    389,
    956,
    387,
    1310,
    144,
    1303,
    122
  ],
  "sqlalchemy_alembic": [
    342,
    324,
    25,
    116,
    133,
    230,
    328,
    512,
    575,
    572,
    152,
    438
  ],
  "pytest_docker_git": [
    353,
    388,
    351,
    68,
    355,
    357,
    362,
    3,
    111,
    131,
    1450,
    192
  ]
};

const TECH_STAGE_TASK_TITLES = {
  "3": "Напишите многоэтапный production Dockerfile для FastAPI-сервиса",
  "25": "Опишите абстрактный интерфейс репозитория пользователей",
  "33": "Опишите Pydantic-схему создания пользователя с валидацией",
  "59": "Пронумеруйте заказы внутри каждого пользователя",
  "68": "Напишите параметризованный pytest-тест валидатора логина",
  "78": "Реализуйте асинхронную зависимость сессии БД с управлением транзакцией",
  "106": "Безопасное списание баланса с пессимистической блокировкой",
  "111": "Оптимизируйте размер Docker-образа через multi-stage сборку",
  "112": "Реализуйте выпуск и проверку JWT-токена (HS256)",
  "115": "Создайте частичный индекс для активных премиум-пользователей",
  "116": "Реализуйте SQLAlchemy-репозиторий пользователей",
  "122": "Реализуйте эндпоинт FastAPI с отправкой уведомления в фоне",
  "129": "Отфильтруйте постоянных клиентов по числу заказов",
  "131": "Настройте проверку готовности PostgreSQL в Docker Compose",
  "133": "Постройте Unit of Work с управлением жизненным циклом транзакции",
  "144": "Реализуйте middleware обработки CORS и preflight-запросов",
  "152": "Реализуйте пагинацию активных пользователей в SQLAlchemy 2.0",
  "164": "Реализуйте хэш-таблицу с разрешением коллизий методом цепочек",
  "192": "Напишите CI-workflow GitHub Actions с линтером и тестами",
  "196": "Профилирование SQL-запроса: фактическое время и буферы",
  "230": "Реализуйте контекстный менеджер транзакций для DB-API соединения",
  "249": "Выстройте кооперативную цепочку инициализации миксинов",
  "258": "Мутабельность списка и использование координат как ключа кэша",
  "262": "Исправьте накопление элементов между вызовами корзины",
  "273": "Конкурентная загрузка данных из нескольких источников в asyncio",
  "278": "Вынос блокирующего вычисления из Event Loop в фоновый поток",
  "320": "Создайте неизменяемый и хешируемый dataclass Money",
  "324": "Устраните проблему N+1 при загрузке авторов и их книг",
  "327": "Постройте ленивый конвейер потоковой обработки чисел",
  "328": "Напишите обратимую миграцию Alembic (upgrade и downgrade)",
  "342": "Опишите связанные ORM-модели Author и Book в стиле SQLAlchemy 2.0",
  "351": "Протестируйте выброс исключения и текст ошибки в pytest",
  "353": "Напишите фикстуру pytest с гарантированной очисткой ресурса",
  "355": "Протестируйте чтение переменных окружения без загрязнения среды",
  "357": "Реализуйте и замокайте внешний HTTP-запрос курса валют",
  "362": "Протестируйте асинхронный платёжный сервис с мокированием шлюза",
  "382": "Реализуйте нормализацию поля и кросс-валидацию паролей в Pydantic v2",
  "383": "Реализуйте частичное обновление профиля (PATCH)",
  "387": "Реализуйте асинхронный HTTP-клиент с Exponential Backoff и Full Jitter",
  "388": "Протестируйте защищённый эндпоинт FastAPI с подменой авторизации",
  "389": "Реализуйте параметризованную проверку ролей (RBAC) в FastAPI",
  "438": "Перепишите пагинацию ленты событий на Keyset (Cursor)",
  "503": "Почините фильтрацию в отчёте выручки по категориям",
  "504": "Почините потерю пользователей без оплаченных заказов",
  "508": "Найдите активные товары без продаж в 2026 году",
  "512": "Мигрируйте таблицу заказов без потери накопленных данных",
  "514": "Идемпотентный UPSERT остатков товара с защитой от устаревших событий",
  "517": "Почините поиск свободных сотрудников без задач",
  "519": "Рассчитайте воронку конверсии заказов по каналам трафика",
  "527": "Почините выбор последнего платежа каждого клиента",
  "537": "Спроектируйте схему каталога и заказов с политиками удаления FK",
  "543": "Обеспечьте уникальность email при мягком удалении (Soft Delete)",
  "550": "Матрица аномалий изоляции: SQL Standard vs PostgreSQL MVCC",
  "555": "Спроектируйте оптимальный составной индекс под запрос аналитики",
  "572": "Создайте статический аудитор опасных DDL-миграций",
  "575": "Реализуйте анализатор ловушек alembic --autogenerate",
  "723": "Почините цепочку декораторов форматирования логов",
  "734": "Почините контекстный менеджер транзакций для словаря",
  "905": "Почините перехват маршрута /users/me и утечку полей ответа",
  "906": "Реализуйте контракт REST-эндпоинтов и статус-кодов ресурса ItemAPI",
  "907": "Реализуйте MiniAPIRouter с префиксами, тегами и вложенным подключением",
  "909": "Валидатор дерева маршрутов для поиска структурных конфликтов",
  "913": "Реализуйте диспетчер обработчиков: Event Loop vs пул потоков",
  "956": "Реализуйте ротацию refresh-токенов с обнаружением повторного использования",
  "970": "Устраните deadlock при встречных переводах между счетами",
  "1101": "Почините многоуровневую сортировку пользователей",
  "1103": "Устойчивая сортировка событий по приоритету",
  "1120": "Дедупликация потока данных с сохранением порядка",
  "1121": "Поиск пары чисел с заданной суммой (Two Sum)",
  "1122": "Слияние перекрывающихся временных интервалов",
  "1162": "Группировка анаграмм за линейное время по числу слов",
  "1303": "Дренирование активных запросов при Graceful Shutdown",
  "1310": "Гарантия идемпотентности платежей по Idempotency-Key",
  "1324": "Изоляция доменной модели от утечки приватных полей в DTO",
  "1450": "Классификатор стратегии слияния веток в графе коммитов Git"
};

const TECH_STAGE_TASK_TOPICS = {
  "3": "Production Dockerfile",
  "25": "Интерфейс Repository",
  "33": "Pydantic-схемы",
  "59": "Нумерация в окне",
  "68": "Параметризация pytest",
  "78": "Жизненный цикл сессии",
  "106": "Блокировка при списании",
  "111": "Multi-stage Dockerfile",
  "112": "JWT-авторизация",
  "115": "Частичные индексы",
  "116": "SQLAlchemy Repository",
  "122": "Фоновые задачи API",
  "129": "Фильтрация агрегатов",
  "131": "Docker Healthcheck",
  "133": "Unit of Work",
  "144": "CORS middleware",
  "152": "Пагинация SQLAlchemy 2.0",
  "164": "Хэш-таблица и коллизии",
  "192": "GitHub Actions CI",
  "196": "Профилирование SQL",
  "230": "Менеджер транзакций",
  "249": "Цепочка наследования",
  "258": "Список и кортеж",
  "262": "Аргумент по умолчанию",
  "273": "Конкурентный asyncio",
  "278": "Блокирующий код в asyncio",
  "320": "Неизменяемый dataclass",
  "324": "Проблема N+1",
  "327": "Конвейер генераторов",
  "328": "Миграции Alembic",
  "342": "Модели SQLAlchemy 2.0",
  "351": "Тест исключений pytest",
  "353": "Фикстуры pytest",
  "355": "Подмена env в pytest",
  "357": "Мокинг HTTP-клиента",
  "362": "Мокинг async-сервиса",
  "382": "Валидаторы Pydantic v2",
  "383": "Частичный PATCH",
  "387": "Retry и Backoff",
  "388": "Тест защищённого роута",
  "389": "RBAC-зависимость",
  "438": "Keyset-пагинация",
  "503": "Отчёт по продажам",
  "504": "Пользователи и заказы",
  "508": "Товары без продаж",
  "512": "Миграция без потерь",
  "514": "Условный UPSERT",
  "517": "Свободные сотрудники",
  "519": "Воронка заказов (CTE)",
  "527": "Последний платёж",
  "537": "Политики внешних ключей",
  "543": "Уникальность при Soft Delete",
  "550": "Изоляция и MVCC",
  "555": "Составные индексы",
  "572": "Аудитор DDL-миграций",
  "575": "Alembic autogenerate",
  "723": "Стек декораторов",
  "734": "Контекстный менеджер",
  "905": "Приоритет маршрутов и DTO",
  "906": "REST статус-коды",
  "907": "Вложенный APIRouter",
  "909": "Валидатор маршрутов",
  "913": "Event Loop и потоки",
  "956": "Ротация Refresh-токенов",
  "970": "Deadlock и блокировки",
  "1101": "Многоуровневая сортировка",
  "1103": "Устойчивая сортировка",
  "1120": "Дедупликация за O(N)",
  "1121": "Two Sum за O(N)",
  "1122": "Слияние интервалов",
  "1162": "Группировка анаграмм",
  "1303": "Graceful Shutdown",
  "1310": "Idempotency-Key",
  "1324": "Изоляция DTO ответа",
  "1450": "Стратегии слияния Git"
};

function isTechIdeTaskSolved(tid){
  if(typeof getIdeSolvedMap === 'function'){
    const sm = getIdeSolvedMap();
    if(sm && (sm[tid] === 'solved' || sm[String(tid)] === 'solved')) return true;
  }
  if(typeof state !== 'undefined' && state){
    if(Array.isArray(state.completedTasks) && (state.completedTasks.includes(tid) || state.completedTasks.includes(Number(tid)) || state.completedTasks.includes(String(tid)))) return true;
    if(state.ideSolved && state.ideSolved[tid]) return true;
    if(state.solvedTasks && state.solvedTasks[tid]) return true;
  }
  return false;
}

function getTechStageTasks(stageId){
  const ids = TECH_STAGE_TASK_IDS[stageId] || [];
  return ids.map((id, idx) => {
    if(typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID && IDE_TASKS_BY_ID[id]){
      return IDE_TASKS_BY_ID[id];
    }
    const fallbackTitle = (typeof TECH_STAGE_TASK_TITLES !== 'undefined' && TECH_STAGE_TASK_TITLES[id])
      ? TECH_STAGE_TASK_TITLES[id]
      : `Задача ${idx + 1}`;
    return { id, title: fallbackTitle, topic: '', desc: '', initialCode: '', _unavailable: true };
  });
}

const TECH_STAGE_LESSON_PLAN = {
  "project_defense": [
    {
      "cards": [
        "ti-pd-1",
        "ti-pd-9"
      ],
      "tasks": []
    },
    {
      "cards": [
        "ti-pd-2",
        "ti-pd-8",
        "ti-pd-10",
        "ti-pd-11",
        "ti-pd-12"
      ],
      "tasks": []
    },
    {
      "cards": [
        "ti-pd-3",
        "ti-pd-13",
        "ti-pd-14"
      ],
      "tasks": []
    },
    {
      "cards": [
        "ti-pd-4",
        "ti-pd-16",
        "ti-pd-7",
        "ti-pd-15"
      ],
      "tasks": []
    },
    {
      "cards": [
        "ti-pd-5",
        "ti-pd-6",
        "ti-pd-17"
      ],
      "tasks": []
    }
  ],
  "python_core": [
    {
      "cards": [
        "ti-py-1",
        "ti-py-2",
        "ti-py-12",
        "ti-py-14",
        "ti-py-4",
        "ti-py-13"
      ],
      "tasks": [
        262,
        258
      ]
    },
    {
      "cards": [
        "ti-py-3",
        "ti-py-3b",
        "ti-py-15",
        "ti-py-16",
        "ti-py-17"
      ],
      "tasks": [
        1121,
        164,
        1162
      ]
    },
    {
      "cards": [
        "ti-py-5",
        "ti-py-18",
        "ti-py-19",
        "ti-py-20"
      ],
      "tasks": [
        723
      ]
    },
    {
      "cards": [
        "ti-py-6",
        "ti-py-21",
        "ti-py-22"
      ],
      "tasks": [
        327
      ]
    },
    {
      "cards": [
        "ti-py-7",
        "ti-py-23",
        "ti-py-24"
      ],
      "tasks": [
        734
      ]
    },
    {
      "cards": [
        "ti-py-8",
        "ti-py-25",
        "ti-py-26"
      ],
      "tasks": []
    },
    {
      "cards": [
        "ti-py-9",
        "ti-py-27",
        "ti-py-29",
        "ti-py-28",
        "ti-py-10"
      ],
      "tasks": [
        320,
        249
      ]
    },
    {
      "cards": [
        "ti-py-30",
        "ti-py-31",
        "ti-py-32",
        "ti-py-11"
      ],
      "tasks": [
        1120,
        1103,
        1101,
        1122
      ]
    }
  ],
  "sql_postgres": [
    {
      "cards": [
        "ti-sql-2",
        "ti-sql-11",
        "ti-sql-12"
      ],
      "tasks": [
        503,
        129
      ]
    },
    {
      "cards": [
        "ti-sql-1",
        "ti-sql-13",
        "ti-sql-14"
      ],
      "tasks": [
        508,
        504
      ]
    },
    {
      "cards": [
        "ti-sql-3",
        "ti-sql-15",
        "tech_sql_not_in_null",
        "ti-sql-16",
        "ti-sql-17"
      ],
      "tasks": [
        517,
        519
      ]
    },
    {
      "cards": [
        "ti-sql-18",
        "tech_sql_window_functions",
        "ti-sql-19",
        "ti-sql-20"
      ],
      "tasks": [
        59,
        527
      ]
    },
    {
      "cards": [
        "ti-sql-21",
        "ti-sql-4",
        "ti-sql-22",
        "ti-sql-23",
        "tech_sql_partial_index",
        "ti-sql-24",
        "ti-sql-25",
        "ti-sql-5",
        "ti-sql-26"
      ],
      "tasks": [
        115,
        555,
        543,
        196
      ]
    },
    {
      "cards": [
        "ti-sql-27",
        "ti-sql-28",
        "ti-sql-29",
        "ti-sql-30",
        "ti-sql-6",
        "ti-sql-31"
      ],
      "tasks": [
        550
      ]
    },
    {
      "cards": [
        "ti-sql-32",
        "ti-sql-33",
        "ti-case-1",
        "ti-case-2",
        "ti-sql-34",
        "ti-case-3"
      ],
      "tasks": [
        106,
        514
      ]
    },
    {
      "cards": [
        "ti-sql-9",
        "ti-sql-35"
      ],
      "tasks": [
        970
      ]
    },
    {
      "cards": [
        "ti-sql-10",
        "ti-sql-36",
        "ti-sql-37"
      ],
      "tasks": [
        537
      ]
    }
  ],
  "fastapi_pydantic": [
    {
      "cards": [
        "ti-fa-1",
        "ti-case-7",
        "ti-fa-11",
        "ti-fa-12",
        "ti-fa-13"
      ],
      "tasks": [
        913,
        273,
        278
      ]
    },
    {
      "cards": [
        "ti-fa-2",
        "ti-fa-14",
        "ti-fa-15"
      ],
      "tasks": [
        78
      ]
    },
    {
      "cards": [
        "ti-fa-3",
        "ti-fa-16",
        "ti-fa-17",
        "ti-fa-18"
      ],
      "tasks": [
        33,
        1324,
        382,
        383
      ]
    },
    {
      "cards": [
        "ti-fa-4",
        "ti-fa-19",
        "ti-fa-5",
        "ti-fa-20",
        "ti-fa-21",
        "ti-fa-6"
      ],
      "tasks": [
        907,
        906,
        905,
        909
      ]
    },
    {
      "cards": [
        "tech_fastapi_jwt_refresh",
        "ti-fa-22",
        "ti-fa-23",
        "ti-fa-10",
        "ti-fa-24"
      ],
      "tasks": [
        112,
        389,
        956
      ]
    },
    {
      "cards": [
        "ti-case-5",
        "ti-fa-25",
        "ti-fa-26",
        "ti-fa-27"
      ],
      "tasks": [
        387,
        1310
      ]
    },
    {
      "cards": [
        "ti-fa-8",
        "ti-fa-28",
        "ti-fa-29",
        "ti-fa-30"
      ],
      "tasks": [
        144,
        1303
      ]
    },
    {
      "cards": [
        "ti-fa-9",
        "ti-fa-31",
        "ti-fa-32"
      ],
      "tasks": [
        122
      ]
    }
  ],
  "sqlalchemy_alembic": [
    {
      "cards": [
        "ti-sa-1",
        "ti-sa-7",
        "ti-sa-8"
      ],
      "tasks": [
        342
      ]
    },
    {
      "cards": [
        "ti-sa-2",
        "ti-sa-9"
      ],
      "tasks": [
        324
      ]
    },
    {
      "cards": [
        "ti-sa-3",
        "ti-sa-10",
        "ti-sa-4",
        "ti-sa-11",
        "ti-sa-12"
      ],
      "tasks": [
        25,
        116,
        133,
        230
      ]
    },
    {
      "cards": [
        "ti-sa-5",
        "ti-sa-6",
        "ti-sa-13",
        "ti-sa-14"
      ],
      "tasks": [
        328,
        512,
        575,
        572
      ]
    },
    {
      "cards": [
        "ti-case-4",
        "ti-sa-15",
        "ti-sa-16"
      ],
      "tasks": [
        152,
        438
      ]
    },
    {
      "cards": [
        "ti-case-6",
        "ti-sa-17",
        "ti-sa-18",
        "ti-sa-19"
      ],
      "tasks": []
    }
  ],
  "pytest_docker_git": [
    {
      "cards": [
        "ti-pdg-1",
        "ti-pdg-9",
        "ti-pdg-2",
        "ti-pdg-10",
        "ti-pdg-3",
        "ti-pdg-11"
      ],
      "tasks": [
        353,
        388
      ]
    },
    {
      "cards": [
        "ti-pdg-7",
        "ti-pdg-8",
        "ti-pdg-12",
        "ti-pdg-13",
        "ti-pdg-14"
      ],
      "tasks": [
        351,
        68,
        355,
        357,
        362
      ]
    },
    {
      "cards": [
        "ti-pdg-15",
        "ti-pdg-4",
        "ti-pdg-16",
        "ti-pdg-17",
        "ti-pdg-18",
        "ti-pdg-5"
      ],
      "tasks": [
        3,
        111,
        131
      ]
    },
    {
      "cards": [
        "ti-pdg-6",
        "ti-pdg-19",
        "ti-pdg-20",
        "ti-pdg-21"
      ],
      "tasks": [
        1450,
        192
      ]
    }
  ]
};

function getTechLessonSteps(stage){
  if(!stage) return [];
  const steps = [];
  const cheats = stage.cheatsheet || [];
  const theoryTotal = cheats.length;
  const stCards = getTechStageCards(stage.id);
  const stTasks = getTechStageTasks(stage.id);
  const cardsById = {};
  stCards.forEach(c => { if(c && c.id) cardsById[c.id] = c; });
  const tasksById = {};
  stTasks.forEach(t => { if(t && t.id !== undefined) tasksById[Number(t.id)] = t; });

  const plan = TECH_STAGE_LESSON_PLAN[stage.id] || [];
  const usedCards = new Set();
  const usedTasks = new Set();
  let cardCursor = 0;
  let taskCursor = 0;

  cheats.forEach((item, idx) => {
    steps.push({
      type: 'theory',
      theoryIdx: idx,
      theoryTotal,
      title: item.title,
      detail: item.detail,
      steps: Array.isArray(item.steps) ? item.steps : null,
      syncNoteIds: Array.isArray(item.syncNoteIds) ? item.syncNoteIds : null
    });
    const slot = plan[idx] || null;
    if(slot && Array.isArray(slot.cards)){
      const slotValidCards = [];
      slot.cards.forEach(cid => {
        if(cardsById[cid] && !usedCards.has(cid)){
          usedCards.add(cid);
          slotValidCards.push(cardsById[cid]);
        }
      });
      slotValidCards.forEach((cardObj, cIdx) => {
        steps.push({
          type: 'card',
          cardIdx: cardCursor++,
          cardTotal: stCards.length,
          clusterCardIdx: cIdx,
          clusterCardTotal: slotValidCards.length,
          card: cardObj,
          deckTitle: item.title,
          stageId: stage.id,
          theoryIdx: idx
        });
      });
    }
    if(slot && Array.isArray(slot.tasks)){
      slot.tasks.forEach(rawTid => {
        const tid = Number(rawTid);
        if(tasksById[tid] && !usedTasks.has(tid)){
          usedTasks.add(tid);
          steps.push({
            type: 'ide_task',
            taskIdx: taskCursor++,
            taskTotal: stTasks.length,
            task: tasksById[tid],
            stageId: stage.id,
            theoryIdx: idx
          });
        }
      });
    }
  });

  // Fallback: если в профиле появились новые карточки или задачи вне плана, не теряем их
  const extraCards = [];
  stCards.forEach(card => {
    if(card && card.id && !usedCards.has(card.id)){
      usedCards.add(card.id);
      extraCards.push(card);
    }
  });
  extraCards.forEach((card, cIdx) => {
    steps.push({
      type: 'card',
      cardIdx: cardCursor++,
      cardTotal: stCards.length,
      clusterCardIdx: cIdx,
      clusterCardTotal: extraCards.length,
      card,
      stageId: stage.id,
      theoryIdx: -1
    });
  });
  stTasks.forEach(task => {
    const tid = Number(task && task.id);
    if(task && !Number.isNaN(tid) && !usedTasks.has(tid)){
      usedTasks.add(tid);
      steps.push({
        type: 'ide_task',
        taskIdx: taskCursor++,
        taskTotal: stTasks.length,
        task,
        stageId: stage.id,
        theoryIdx: -1
      });
    }
  });

  steps.push({
    type: 'practice',
    isProjectDefense: stage.id === 'project_defense',
    title: stage.id === 'project_defense' ? 'Практика: STAR и защита проектов' : 'Этап завершён'
  });
  return steps;
}

function getTechLessonResumeStepIdx(stage, ti){
  const steps = getTechLessonSteps(stage);
  const readMap = (ti && ti.readNotes) || {};
  const readStepsMap = (ti && ti.readSteps) || {};
  const knownMap = (ti && ti.knownCards) || {};
  const firstPending = steps.findIndex(s => {
    if(s.type === 'theory') return !readMap[stage.id] && !readStepsMap[`${stage.id}:theory:${s.theoryIdx}`];
    if(s.type === 'card') return knownMap[s.card.id] !== true;
    if(s.type === 'ide_task') return !isTechIdeTaskSolved(s.task.id);
    return false;
  });
  return firstPending !== -1 ? firstPending : Math.max(0, steps.length - 1);
}

function syncTechLessonProgressOnAdvance(tiState, stObj, steps, curIdx, nextIdx){
  if(!tiState || !stObj || !Array.isArray(steps)) return;
  const curStep = steps[curIdx];
  tiState.readSteps = tiState.readSteps || {};
  if(curStep){
    if(curStep.type === 'theory'){
      tiState.readSteps[`${stObj.id}:theory:${curStep.theoryIdx}`] = true;
      if(typeof propagateTechNoteReadToAcademy === 'function'){
        const cheatItem = (stObj && Array.isArray(stObj.cheatsheet) && stObj.cheatsheet[curStep.theoryIdx])
          ? stObj.cheatsheet[curStep.theoryIdx]
          : curStep;
        propagateTechNoteReadToAcademy(tiState, stObj, curStep.theoryIdx, cheatItem);
      }
    }
    const allNotesRead = steps.every(s => {
      if(s.type === 'theory') return Boolean(tiState.readSteps[`${stObj.id}:theory:${s.theoryIdx}`]);
      return true;
    });
    if(allNotesRead){
      tiState.readNotes = tiState.readNotes || {};
      tiState.readNotes[stObj.id] = true;
    }
  }
  const destStep = steps[nextIdx];
  if(destStep && destStep.type === 'practice'){
    tiState.readSteps[`${stObj.id}:practice`] = true;
    const knownMap = tiState.knownCards || {};
    const stCards = getTechStageCards(stObj.id);
    const stTasks = (typeof TECH_STAGE_TASK_IDS !== 'undefined' && Array.isArray(TECH_STAGE_TASK_IDS[stObj.id])) ? TECH_STAGE_TASK_IDS[stObj.id] : [];
    const allCardsDone = stCards.length === 0 || stCards.every(c => knownMap[c.id] === true);
    const allTasksDone = stTasks.length === 0 || stTasks.every(tid => isTechIdeTaskSolved(tid));
    if(tiState.readNotes && tiState.readNotes[stObj.id] && allCardsDone && allTasksDone){
      tiState.completedStages = tiState.completedStages || {};
      tiState.completedStages[stObj.id] = true;
    }
  }
}

function splitTechStageHeading(st){
  const rawTitle = String((st && st.title) || '').trim();
  const explicitSub = (st && st.subtitle) ? String(st.subtitle).trim() : '';
  const parenMatch = rawTitle.match(/^(.*?)\s*\(([^)]+)\)\s*$/);
  if(parenMatch){
    const subParts = parenMatch[2]
      .split(/\s*\+\s*/)
      .map(s => s.trim().replace(/^python-backend-academy$/i, 'Academy'))
      .filter(Boolean);
    return {
      mainTitle: parenMatch[1].trim(),
      subTitle: explicitSub || subParts.join(' · ')
    };
  }
  let cleanTitle = rawTitle;
  const domainMatch = cleanTitle.match(/^(.*?)\s+на домене\s+(.+)$/i);
  if(domainMatch) cleanTitle = domainMatch[1].trim();
  const tasksMatch = cleanTitle.match(/^(.*?)\s+в задачах\s+(.+)$/i);
  if(tasksMatch) cleanTitle = tasksMatch[1].trim();
  const forMatch = cleanTitle.match(/^(.*?)\s+для\s+(.+)$/i);
  if(forMatch) cleanTitle = forMatch[1].trim();
  return { mainTitle: cleanTitle, subTitle: explicitSub };
}

function renderTechInterviewPathHTML(){
  const ti = techInterviewState || loadTechInterviewState();
  const knownMap = ti.knownCards || {};
  const readNotesMap = ti.readNotes || {};
  const completedMap = ti.completedStages || {};
  const tiStats = getTechInterviewStats();

  let activeStageIdx = -1;
  let doneStagesCount = 0;
  TECH_INTERVIEW_STAGES.forEach((st, idx) => {
    const stCards = getTechStageCards(st.id);
    const stCardsDone = stCards.filter(c => knownMap[c.id] === true).length;
    const stTasks = (typeof TECH_STAGE_TASK_IDS !== 'undefined' && Array.isArray(TECH_STAGE_TASK_IDS[st.id])) ? TECH_STAGE_TASK_IDS[st.id] : [];
    const stTasksDone = stTasks.length === 0 || stTasks.every(tid => isTechIdeTaskSolved(tid));
    const isStageDone = !!completedMap[st.id] || (!!readNotesMap[st.id] && stCards.length > 0 && stCardsDone === stCards.length && stTasksDone);
    if(isStageDone) doneStagesCount += 1;
    if(!isStageDone && activeStageIdx === -1){
      activeStageIdx = idx;
    }
  });
  if(activeStageIdx === -1) activeStageIdx = Math.max(0, TECH_INTERVIEW_STAGES.length - 1);

  const stageCardsHTML = TECH_INTERVIEW_STAGES.map((st, idx) => {
    const stCards = getTechStageCards(st.id);
    const stCardsDone = stCards.filter(c => knownMap[c.id] === true).length;
    const isNoteDone = !!readNotesMap[st.id];
    const isManualDone = !!completedMap[st.id];
    const steps = getTechLessonSteps(st);
    const stageTasks = (typeof TECH_STAGE_TASK_IDS !== 'undefined' && Array.isArray(TECH_STAGE_TASK_IDS[st.id])) ? TECH_STAGE_TASK_IDS[st.id] : [];
    const ideTotal = stageTasks.length;
    const ideDone = stageTasks.filter(tid => isTechIdeTaskSolved(tid)).length;
    const isAllCardsDone = (stCards.length > 0 && stCardsDone === stCards.length);
    const isAllTasksDone = (ideTotal === 0 || ideDone === ideTotal);
    const isDone = isManualDone || (isNoteDone && isAllCardsDone && isAllTasksDone);
    const isActive = (idx === activeStageIdx && !isDone);
    const isProjectDefense = (st.id === 'project_defense');
    const heading = splitTechStageHeading(st);
    const rawSub = heading.subTitle || String(st.goal || '').trim();
    const _subClean = heading.subTitle
      ? heading.subTitle
      : rawSub.replace(/^(Уверенно писать|Связывать|Решать|Понимать|Уметь)\s+/i, '').trim();
    const subText = _subClean ? (_subClean.charAt(0).toUpperCase() + _subClean.slice(1)) : '';

    const topicGroups = [];
    let currentTopicGroup = null;
    steps.forEach((s, sIdx) => {
      if(s.type === 'theory'){
        currentTopicGroup = {
          theoryIdx: s.theoryIdx,
          title: s.title || `Тема ${topicGroups.length + 1}`,
          theoryStepIdx: sIdx,
          cardSteps: [],
          taskSteps: []
        };
        topicGroups.push(currentTopicGroup);
      } else if(s.type === 'card' && currentTopicGroup){
        currentTopicGroup.cardSteps.push({ step: s, sIdx });
      } else if(s.type === 'ide_task' && currentTopicGroup){
        currentTopicGroup.taskSteps.push({ step: s, sIdx });
      }
    });

    const theoryCount = Math.max(1, topicGroups.length);
    const theoryDoneCount = isNoteDone
      ? theoryCount
      : topicGroups.filter(g => Boolean(ti.readSteps && ti.readSteps[`${st.id}:theory:${g.theoryIdx}`])).length;
    const totalItems = theoryCount + stCards.length + ideTotal;
    const doneItems = theoryDoneCount + stCardsDone + ideDone;

    let topicActiveMarked = false;
    const rows = topicGroups.map((grp) => {
      const isTheoryDone = isNoteDone || Boolean(ti.readSteps && ti.readSteps[`${st.id}:theory:${grp.theoryIdx}`]);
      const cardsTotal = grp.cardSteps.length;
      const cardsDone = grp.cardSteps.filter(x => knownMap[x.step.card.id] === true).length;
      const isCardsDone = (cardsTotal === 0 || cardsDone === cardsTotal);
      const tasksTotal = grp.taskSteps.length;
      const tasksDone = grp.taskSteps.filter(x => isTechIdeTaskSolved(x.step.task.id)).length;

      const topicTotalBeads = 1 + (cardsTotal > 0 ? 1 : 0) + tasksTotal;
      const topicDoneBeads = (isTheoryDone ? 1 : 0) + (cardsTotal > 0 && isCardsDone ? 1 : 0) + tasksDone;
      const isTopicDone = (topicDoneBeads >= topicTotalBeads);
      const isTopicActive = isActive && !isTopicDone && !topicActiveMarked;
      if(isTopicActive) topicActiveMarked = true;

      let directAttrs = `data-ti-start-lesson="${st.id}" data-ti-step-idx="${grp.theoryStepIdx}"`;
      if(isTheoryDone){
        const firstPendingCard = grp.cardSteps.find(x => knownMap[x.step.card.id] !== true);
        if(firstPendingCard){
          directAttrs = `data-ti-start-lesson="${st.id}" data-ti-step-idx="${firstPendingCard.sIdx}"`;
        } else {
          const firstPendingTask = grp.taskSteps.find(x => !isTechIdeTaskSolved(x.step.task.id));
          if(firstPendingTask){
            directAttrs = `data-ti-start-lesson="${st.id}" data-ti-task-id="${firstPendingTask.step.task.id}"`;
          }
        }
      }

      const topicSubitems = [];
      let nextSubPicked = false;
      topicSubitems.push({
        title: 'Конспект',
        status: isTheoryDone ? 'готово' : '',
        state: isTheoryDone ? 'done' : (isTopicActive ? 'next' : 'todo'),
        isExam: false,
        attrs: `data-ti-start-lesson="${st.id}" data-ti-step-idx="${grp.theoryStepIdx}"`
      });
      if(cardsTotal > 0){
        const isNextC = isTopicActive && isTheoryDone && !isCardsDone && !nextSubPicked;
        if(isNextC) nextSubPicked = true;
        topicSubitems.push({
          title: `Карточки (${cardsTotal})`,
          status: isCardsDone ? 'готово' : (cardsDone > 0 ? `${cardsDone}/${cardsTotal}` : ''),
          state: isCardsDone ? 'done' : (isNextC ? 'next' : 'todo'),
          isExam: false,
          attrs: `data-ti-start-lesson="${st.id}" data-ti-step-idx="${grp.cardSteps[0].sIdx}"`
        });
      }
      grp.taskSteps.forEach(x => {
        const t = x.step.task;
        const tDone = isTechIdeTaskSolved(t.id);
        const isNextT = isTopicActive && isTheoryDone && isCardsDone && !tDone && !nextSubPicked;
        if(isNextT) nextSubPicked = true;
        const tTitle = String(t.title || 'Задача').replace(/^\d+\.\s*/, '').trim();
        topicSubitems.push({
          title: tTitle,
          status: tDone ? 'решена' : '',
          state: tDone ? 'done' : (isNextT ? 'next' : 'todo'),
          isExam: false,
          attrs: `data-ti-start-lesson="${st.id}" data-ti-task-id="${t.id}"`
        });
      });

      const metaStr = (typeof buildRouteUnitMetaText === 'function')
        ? buildRouteUnitMetaText(1, cardsTotal, tasksTotal)
        : 'Конспект';

      const topicPct = isTopicDone
        ? 100
        : (topicTotalBeads > 0 ? Math.round((topicDoneBeads / topicTotalBeads) * 100) : 0);

      return {
        title: grp.title,
        subtitleHTML: escapeHtmlStr(metaStr),
        chipText: topicPct > 0 ? `${topicPct}%` : '',
        isDone: isTopicDone,
        isActive: isTopicActive,
        hasPartial: topicDoneBeads > 0 && !isTopicDone,
        attrs: directAttrs,
        subitems: topicSubitems.length >= 2 ? topicSubitems : null
      };
    });

    if(isProjectDefense){
      rows.push({
        title: 'Практика защиты (STAR)',
        subtitleHTML: escapeHtmlStr('Кейсы по проектам и сложные вопросы'),
        chipText: '',
        isDone: isDone,
        isActive: isActive && !topicActiveMarked,
        hasPartial: false,
        attrs: 'data-mock-tab="star"'
      });
    }

    const stagePct = isDone ? 100 : (totalItems > 0 ? Math.round((doneItems / totalItems) * 100) : 0);
    const stageSubText = topicGroups.slice(0, 3).map(g => g.title).filter(Boolean).join(' · ') || subText;

    return {
      stepNum: st.stepNum,
      title: heading.mainTitle,
      subtitle: stageSubText,
      goal: subText,
      pct: stagePct,
      isDone,
      isActive,
      rows
    };
  });

  const inlineEventEditorHTML = (typeof buildMockEventEditorHTML === 'function') ? buildMockEventEditorHTML() : '';
  const bentoHubHTML = (typeof buildTechInterviewBentoHubHTML === 'function') ? buildTechInterviewBentoHubHTML(ti, tiStats) : '';

  return buildMockProPathHTML({
    topExtraHTML: `${inlineEventEditorHTML}${bentoHubHTML}`,
    chapters: stageCardsHTML
  });
}

function renderTechInterviewLessonHTML(){
  const ti = techInterviewState || loadTechInterviewState();
  const stage = TECH_INTERVIEW_STAGES.find(st => st.id === ti.lessonStageId) || TECH_INTERVIEW_STAGES[0];
  const steps = getTechLessonSteps(stage);
  const totalSteps = Math.max(1, steps.length);
  let stepIdx = Math.max(0, Math.min(totalSteps - 1, Number(ti.lessonStepIdx) || 0));
  ti.lessonStepIdx = stepIdx;
  const step = steps[stepIdx] || steps[0];
  const isLight = isLightThemeActive();
  const knownMap = ti.knownCards || {};
  const readMap = ti.readNotes || {};
  const readStepsMap = ti.readSteps || {};

  const lastTopicIdx = Math.max(0, (Array.isArray(stage.cheatsheet) ? stage.cheatsheet.length : 1) - 1);
  const activeTopicIdx = (step && typeof step.theoryIdx === 'number' && step.theoryIdx >= 0)
    ? step.theoryIdx
    : lastTopicIdx;
  const isLastTopicInStage = (activeTopicIdx === lastTopicIdx);

  const necklaceMeta = [];
  let activeBeadIdx = 0;
  let localTaskNum = 0;
  steps.forEach((s, idx) => {
    const itemTopicIdx = (typeof s.theoryIdx === 'number' && s.theoryIdx >= 0) ? s.theoryIdx : lastTopicIdx;
    if(s.type === 'practice'){
      if(!isLastTopicInStage) return;
      const isAct = (idx === stepIdx);
      if(isAct) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isAct,
        isDone: !!(ti.completedStages && ti.completedStages[stage.id]) || !!readStepsMap[`${stage.id}:practice`],
        extraCls: 'milestone',
        title: `${necklaceMeta.length + 1}. Финал этапа`,
        attrs: `data-ti-lesson-goto="${idx}"`
      });
      return;
    }
    if(itemTopicIdx !== activeTopicIdx) return;
    if(s.type === 'theory'){
      const theorySections = (typeof resolveTechTheoryBeads === 'function')
        ? resolveTechTheoryBeads(s)
        : ((typeof resolveTechTheorySteps === 'function') ? resolveTechTheorySteps(s) : [{ title: s.title, html: s.detail || '' }]);
      const isWholeTheoryDone = !!readMap[stage.id] || !!readStepsMap[`${stage.id}:theory:${s.theoryIdx}`];
      const secReadMap = (ti && ti.readTheorySections) ? ti.readTheorySections : {};
      const curSecIdx = (idx === stepIdx)
        ? Math.min(Math.max(0, Number(ti.lessonSectionIdx) || 0), Math.max(0, theorySections.length - 1))
        : -1;
      theorySections.forEach((secObj, secIdx) => {
        const isAct = (idx === stepIdx && secIdx === curSecIdx);
        if(isAct) activeBeadIdx = necklaceMeta.length;
        const secDone = isWholeTheoryDone || Boolean(secReadMap[`${stage.id}:${s.theoryIdx}:${secIdx}`]);
        const cleanSecTitle = String((secObj && secObj.title) || s.title || ('Раздел ' + (secIdx + 1)))
          .replace(/^К-\d+\s*[:·•\-]\s*/i, '')
          .replace(/^\d+[\.\)\s\-·•]+\s*/, '')
          .replace(/`/g, '')
          .trim() || ('Раздел ' + (secIdx + 1));
        necklaceMeta.push({
          isActive: isAct,
          isDone: secDone,
          title: `${necklaceMeta.length + 1}. ${cleanSecTitle}`,
          attrs: `data-ti-lesson-goto="${idx}" data-ti-section-idx="${secIdx}"`
        });
      });
    } else if(s.type === 'card'){
      const prevStep = idx > 0 ? steps[idx - 1] : null;
      const prevTopicIdx = (prevStep && typeof prevStep.theoryIdx === 'number' && prevStep.theoryIdx >= 0) ? prevStep.theoryIdx : lastTopicIdx;
      if(!prevStep || prevStep.type !== 'card' || prevTopicIdx !== activeTopicIdx){
        const cluster = [];
        for(let k = idx; k < steps.length && steps[k].type === 'card'; k++){
          const kTopicIdx = (typeof steps[k].theoryIdx === 'number' && steps[k].theoryIdx >= 0) ? steps[k].theoryIdx : lastTopicIdx;
          if(kTopicIdx !== activeTopicIdx) break;
          cluster.push({ stItem: steps[k], sIdx: k });
        }
        const allCardsDone = cluster.length > 0 && cluster.every(x => knownMap[x.stItem.card.id] === true);
        const firstUnlearned = cluster.find(x => knownMap[x.stItem.card.id] !== true);
        const targetCardStepIdx = firstUnlearned ? firstUnlearned.sIdx : idx;
        const isAct = cluster.some(x => x.sIdx === stepIdx);
        const clusterTitle = s.deckTitle ? `Карточки: ${s.deckTitle}` : 'Карточки';
        if(isAct) activeBeadIdx = necklaceMeta.length;
        necklaceMeta.push({
          isActive: isAct,
          isDone: allCardsDone,
          extraCls: 'dot-card',
          title: `${necklaceMeta.length + 1}. ${clusterTitle} (${cluster.length})`,
          attrs: `data-ti-lesson-goto="${targetCardStepIdx}"`
        });
      }
    } else if(s.type === 'ide_task'){
      localTaskNum += 1;
      const isAct = (idx === stepIdx);
      const isTaskDone = isTechIdeTaskSolved(s.task.id) || (isAct && ti._ideRunTaskId === s.task.id && ti._ideRunStatus === 'pass');
      if(isAct) activeBeadIdx = necklaceMeta.length;
      necklaceMeta.push({
        isActive: isAct,
        isDone: isTaskDone,
        title: `${necklaceMeta.length + 1}. Задача ${localTaskNum}: ${s.task.title}`,
        attrs: `data-ti-lesson-goto="${idx}"`
      });
    }
  });
  const tiStats = (typeof getTechInterviewStats === 'function') ? getTechInterviewStats() : null;
  const progressPct = tiStats
    ? ((TECH_INTERVIEW_STAGES.length > 0 && tiStats.doneStages >= TECH_INTERVIEW_STAGES.length)
      ? 100
      : Math.max(0, Math.min(100, Number(tiStats.overallPct) || 0)))
    : 0;
  const doneUnitsCount = tiStats ? tiStats.doneUnits : 0;
  const totalUnitsCount = tiStats ? tiStats.totalUnits : 0;
  const lessonBarBg = isLight
    ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)'
    : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)';

  const isSrsStream = !!ti._fromSrsQueue;
  const srsStreamInfo = isSrsStream ? collectTechTurboSrsDue(ti) : null;
  const srsLeftCount = srsStreamInfo ? Math.max(1, srsStreamInfo.due.length) : 1;
  const srsTotalCount = Math.max(srsLeftCount, Number(ti._srsStreamTotal) || srsLeftCount);
  const srsCurNum = Math.min(srsTotalCount, Math.max(1, (srsTotalCount - srsLeftCount) + 1));
  const barPct = isSrsStream
    ? Math.max(8, Math.min(100, Math.round((srsCurNum / srsTotalCount) * 100)))
    : progressPct;
  const headerModeTitle = isSrsStream ? 'Повторение техсобеса' : 'Урок техсобеса';
  const headerCounterHTML = isSrsStream
    ? `<span style="font-family:var(--font-m);font-size:0.80rem;font-weight:700;color:var(--ink-soft);padding:0 4px;" title="Шаг ${srsCurNum} из ${srsTotalCount} в очереди повторения">${srsCurNum} / ${srsTotalCount}</span>`
    : '';

  const headerHTML = `
    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;height:30px;min-height:30px;gap:12px;margin-bottom:20px;padding:0 2px;background:transparent !important;border:none !important;box-shadow:none !important;box-sizing:border-box;">
      <div class="srs-header-title-wrap" style="min-width:0;flex:1;display:flex;align-items:center;gap:10px;height:30px;justify-content:flex-start;">
        <span class="srs-header-mode-title" style="display:inline-flex;align-items:center;gap:8px;font-size:0.76rem;font-weight:700;color:var(--ink-soft);letter-spacing:0.04em;text-transform:uppercase;box-sizing:border-box;">
          <span class="srs-live-status-dot"></span>
          <span class="srs-header-mode-label">${headerModeTitle}</span>
        </span>
      </div>
      <div class="srs-header-right-cluster" style="display:flex;align-items:center;gap:6px;height:30px;flex-shrink:0;">
        ${headerCounterHTML}
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" title="Закрыть (На Путь)" aria-label="Закрыть">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <div class="srs-header-progress-track" style="container-type:inline-size;position:absolute;bottom:-12px;left:0;right:0;height:4px;background:${isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.06)'};border:none;border-radius:99px;overflow:visible;margin:0;padding:0;z-index:2;" title="${isSrsStream ? `Повторение: ${srsCurNum} из ${srsTotalCount}` : `Прогресс техсобеса: ${doneUnitsCount} из ${totalUnitsCount} (${progressPct}%)`}">
        <div class="srs-header-progress-glow" style="position:absolute;top:-1px;left:0;height:calc(100% + 2px);width:${barPct}%;background:${lessonBarBg};background-size:100cqw 100%;background-position:left top;border-radius:99px;pointer-events:none;"></div>
        <div class="srs-header-progress-fill-echelon" style="position:relative;width:${barPct}%;height:100%;border-radius:99px;background:${lessonBarBg};background-size:100cqw 100%;background-position:left top;transition:width 0.35s ease;"></div>
      </div>
    </header>
  `;

  const tiBeadsMaxWindow = (typeof getRouteBeadsMaxWindow === 'function') ? getRouteBeadsMaxWindow() : 0;
  const beadsHTML = isSrsStream ? '' : buildMockBeadsBarHTML(necklaceMeta, activeBeadIdx, tiBeadsMaxWindow);

  const shieldSvg = '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  const stageCrumbName = String(stage.shortTitle || stage.title || '').replace(/^\d+\.\s*/, '');
  const deckCrumbName = (typeof splitTechStageHeading === 'function' ? splitTechStageHeading(stage).mainTitle : '') || stageCrumbName;
  const stepKindLabel = step.type === 'card'
    ? (step.deckTitle || deckCrumbName || 'Карточки')
    : (step.type === 'ide_task'
      ? ((typeof TECH_STAGE_TASK_TOPICS !== 'undefined' && step.task && TECH_STAGE_TASK_TOPICS[step.task.id])
        || (step.task && step.task.shortTopic)
        || 'Задача')
      : (step.type === 'practice' ? 'Финал этапа' : (step.title || 'Конспект')));
  const breadcrumbHTML = `
    <nav class="srs-note-breadcrumbs ti-lesson-breadcrumbs" aria-label="Путь урока" style="display:flex;align-items:center;flex-wrap:nowrap;gap:4px 6px;min-width:0;margin:8px 0 14px;padding:0;">
      <button type="button" class="srs-breadcrumb-track" data-ti-subview="path" title="К этапам (юнитам)" style="display:inline-flex;align-items:center;gap:5px;color:var(--ink);font-weight:700;font-size:0.78rem;">${shieldSvg}<span>Этап ${stage.stepNum}</span></button>
      <span class="srs-breadcrumb-sep" style="color:${isLight ? 'rgba(15,23,42,0.28)' : 'rgba(255,255,255,0.22)'};font-size:0.72rem;user-select:none;">/</span>
      <button type="button" class="srs-breadcrumb-topic" data-ti-subview="path" title="К этапам (юнитам)" style="color:var(--ink-soft);font-weight:600;font-size:0.78rem;">${escapeHtmlStr(stageCrumbName)}</button>
      <span class="srs-breadcrumb-sep" style="color:${isLight ? 'rgba(15,23,42,0.28)' : 'rgba(255,255,255,0.22)'};font-size:0.72rem;user-select:none;">/</span>
      <span class="srs-breadcrumb-skill" title="${escapeHtmlStr(step.type === 'ide_task' && step.task && step.task.title ? step.task.title : stepKindLabel)}" style="color:var(--emerald);font-weight:700;font-size:0.78rem;">${escapeHtmlStr(stepKindLabel)}</span>
    </nav>
  `;

  let bodyHTML = '';
  let fixedDockHTML = '';

  if(step.type === 'theory'){
    const theorySections = (typeof resolveTechTheoryBeads === 'function')
      ? resolveTechTheoryBeads(step)
      : ((typeof resolveTechTheorySteps === 'function')
        ? resolveTechTheorySteps(step)
        : splitTechTheoryIntoChunks(step.detail).map(ch => ({ title: '', html: formatTechCardRichHTML(ch) })));
    const curSecIdx = Math.min(Math.max(0, Number(ti.lessonSectionIdx) || 0), Math.max(0, theorySections.length - 1));
    ti.lessonSectionIdx = curSecIdx;
    const secMeta = (typeof getTechTheorySectionChunks === 'function')
      ? getTechTheorySectionChunks(theorySections[curSecIdx], step.title)
      : { title: (theorySections[curSecIdx] && theorySections[curSecIdx].title) || step.title, chunks: [(theorySections[curSecIdx] && theorySections[curSecIdx].html) || ''] };
    const sectionChunks = secMeta.chunks;
    const totalChunks = Math.max(1, sectionChunks.length);
    const curChunkIdx = Math.min(Math.max(0, Number(ti.lessonChunkIdx) || 0), totalChunks - 1);
    ti.lessonChunkIdx = curChunkIdx;
    const hasMoreChunks = (curChunkIdx + 1 < totalChunks);
    const hasMoreSections = (curSecIdx + 1 < theorySections.length);
    const nextStepObj = steps[stepIdx + 1] || null;
    const ctaAttr = hasMoreChunks
      ? 'data-ti-theory-chunk-more="1"'
      : (hasMoreSections ? `data-ti-theory-next-section="${curSecIdx + 1}"` : 'data-ti-lesson-next="true"');
    const ctaText = hasMoreChunks
      ? 'Дальше'
      : (hasMoreSections
        ? 'Следующий раздел'
        : (nextStepObj && nextStepObj.type === 'theory'
          ? 'Следующая тема'
          : (nextStepObj && nextStepObj.type === 'practice' ? 'Завершить этап' : 'Дальше')));

    const tiChunkBeadsRowHTML = (typeof buildNoteParagraphBeadsRowHTML === 'function')
      ? buildNoteParagraphBeadsRowHTML({
          id: 'ti-note-quanta-beads',
          items: theorySections,
          currentIdx: curSecIdx,
          jumpAttr: 'data-ti-theory-next-section',
          isDoneAt: i => Boolean(readMap[stage.id] || readStepsMap[`${stage.id}:theory:${step.theoryIdx}`] || i < curSecIdx)
        })
      : '';

    const theorySrsKey = `theory:${stage.id}:${step.theoryIdx}`;
    const theoryEntry = (ti && ti.srs && ti.srs[theorySrsKey]) ? ti.srs[theorySrsKey] : null;
    const isTheoryErrorReview = hasTechTheoryErrorTrigger(theoryEntry);
    const isThisTheoryDone = !!readMap[stage.id] || !!readStepsMap[`${stage.id}:theory:${step.theoryIdx}`];
    const pathBaseSync = (!isThisTheoryDone && curSecIdx === 0 && typeof isTechTheoryBaseReadOnPath === 'function')
      ? isTechTheoryBaseReadOnPath(step)
      : { allRead: false, doneCount: 0, totalCount: 0 };
    const pathBaseBannerHTML = pathBaseSync.allRead
      ? `<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;margin-bottom:10px;margin-right:6px;border-radius:999px;background:${isLight ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.06)'};border:1px solid ${isLight ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.12)'};color:var(--ink-soft);font-size:0.74rem;font-weight:600;">✓ База пройдена на Пути · адаптировано под собеседование</div>`
      : '';
    const errorReviewBannerHTML = isTheoryErrorReview
      ? `<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;margin-bottom:10px;border-radius:999px;background:${isLight ? 'rgba(124,58,237,0.10)' : 'rgba(16,185,129,0.14)'};border:1px solid ${isLight ? 'rgba(124,58,237,0.28)' : 'rgba(16,185,129,0.32)'};color:${isLight ? '#5b21b6' : '#34d399'};font-size:0.74rem;font-weight:700;">${escapeHtmlStr(buildTechTheoryErrorReasonText(theoryEntry))}</div>`
      : '';
    const displayHeading = secMeta.title || step.title;

    bodyHTML = `
      <div class="ti-lesson-clean-body" style="padding:4px 0;">
        ${errorReviewBannerHTML}${pathBaseBannerHTML}
        <h2 style="margin:0 0 16px;font-size:1.36rem;font-weight:800;line-height:1.28;color:var(--ink);letter-spacing:-0.015em;">${typeof formatRichInlineText === 'function' ? formatRichInlineText(displayHeading) : escapeHtmlStr(displayHeading)}</h2>
        <div class="scroll-feed feed-container" id="ti-note-feed" style="min-height:auto;display:flex;flex-direction:column;justify-content:flex-start;gap:12px;overflow:visible;font-size:0.96rem;line-height:1.68;color:var(--ink-soft);">
          ${sectionChunks.slice(0, curChunkIdx + 1).map((chHtml, ci) => `
            <div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'} lesson-theory" data-chunk-idx="${ci}" style="overflow:visible;">${chHtml || ''}</div>
          `).join('')}
        </div>
      </div>
    `;

    const theoryFinalDockHTML = (!hasMoreSections && isTheoryErrorReview)
      ? buildTechTheoryReviewDockHTML(theorySrsKey)
      : `<button type="button" id="ti-theory-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single" style="height:48px;border-radius:10px;font-size:0.96rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;width:100%;letter-spacing:0.01em;" ${ctaAttr}>
          <span>${ctaText}</span>
        </button>`;
    fixedDockHTML = `
      <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
        <div class="srs-dock-action-wrapper" id="ti-theory-dock-wrap" style="display:flex;flex-direction:column;align-items:center;width:100%;max-width:520px;margin:0 auto;">
          ${tiChunkBeadsRowHTML}
          ${hasMoreChunks ? `
            <button type="button" id="ti-theory-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single" style="height:48px;border-radius:10px;font-size:0.96rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;width:100%;letter-spacing:0.01em;" ${ctaAttr}>
              <span>${ctaText}</span>
            </button>
          ` : theoryFinalDockHTML}
        </div>
      </footer>
    `;
  } else if(step.type === 'card'){
    const card = step.card;
    const isFlipped = !!ti.cardFlipped;
    const formattedQ = formatTechCardRichHTML(card.q);
    const formattedAnswer = formatTechCardRichHTML(card.answer);
    const formattedTrap = formatTechCardRichHTML(card.trap);
    const statusLabel = knownMap[card.id] === true ? 'Знаю' : (knownMap[card.id] === false ? 'Повторить' : 'Новая');
    const checkIconSvg = '<svg class="fc-pill-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex-shrink:0;"><polyline points="20 6 9 17 4 12"></polyline></svg>';
    const flipIconSvg = '<svg class="fc-pill-icon" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex-shrink:0;"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>';
    const cardClusterIdx = (typeof step.clusterCardIdx === 'number') ? step.clusterCardIdx : step.cardIdx;
    const cardClusterTotal = (typeof step.clusterCardTotal === 'number' && step.clusterCardTotal > 0) ? step.clusterCardTotal : step.cardTotal;
    const tiCardBeadsRowHTML = (cardClusterTotal > 1 && typeof buildDockQuantaRowHTML === 'function' && typeof buildPySkillCardBeadsHTML === 'function')
      ? buildDockQuantaRowHTML({
          id: 'ti-card-quanta-beads',
          variant: 'cards',
          ariaLabel: `Карточка ${cardClusterIdx + 1} из ${cardClusterTotal}`,
          beadsHTML: buildPySkillCardBeadsHTML(cardClusterIdx, cardClusterTotal)
        })
      : '';

    bodyHTML = `
      <div class="cards-hub-content" style="width:100%;max-width:700px;margin:0 auto;box-sizing:border-box;">
        <main class="srs-card-stage fc-stage" style="width:100%;max-width:700px;margin:10px auto 0;padding:0;perspective:1200px;box-sizing:border-box;">
          <div class="fc-card demo-card ti-card-rich ${isFlipped ? 'is-flipped fc-card--flipped' : ''}" id="ti-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-ti-flip="true" style="width:100%;max-width:700px;box-sizing:border-box;">
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                <div class="fc-badge-group" style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                  <span class="srs-card-status-badge" style="display:inline-flex;align-items:center;padding:0 10px;height:24px;border-radius:999px;background:${isLight ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.14)'};border:1px solid ${isLight ? 'rgba(124,58,237,0.34)' : 'rgba(16,185,129,0.35)'};color:${isLight ? '#5b21b6' : '#34d399'};font-size:0.72rem;font-weight:700;white-space:nowrap;">${statusLabel}</span>
                </div>
                <span class="fc-card-counter-badge">${cardClusterIdx + 1} / ${cardClusterTotal}</span>
              </div>
              <div class="fc-card-body fc-q" style="margin:auto 0;padding:16px 0;font-size:clamp(1.08rem, 2vw, 1.28rem);line-height:1.55;font-weight:600;color:var(--ink);letter-spacing:-0.01em;">
                ${formattedQ}
              </div>
            </div>

            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                <div class="fc-badge-group" style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                  <span class="srs-card-otvet-chip">${checkIconSvg}<span>Ответ</span></span>
                </div>
                <div class="fc-top-actions-cluster" style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <span class="fc-card-counter-badge">${cardClusterIdx + 1} / ${cardClusterTotal}</span>
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn" data-ti-flip="true" style="background:transparent;border:none;box-shadow:none;color:var(--ink-soft);font-size:0.78rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;height:26px;min-height:26px;line-height:1;letter-spacing:0.01em;padding:0 4px;border-radius:6px;box-sizing:border-box;transition:opacity .15s ease, color .15s ease;">${flipIconSvg}<span>К вопросу</span></button>
                </div>
              </div>
              <div class="fc-card-body" style="margin:auto 0;padding:12px 0;width:100%;">
                <div class="fc-q-sub" style="font-size:0.86rem;font-weight:600;line-height:1.4;color:${isLight ? '#5b21b6' : '#a7f3d0'};margin-bottom:6px;">${formattedQ}</div>
                <div class="fc-divider" style="height:1px;background:linear-gradient(90deg, transparent, ${isLight ? 'rgba(124,58,237,0.30)' : 'rgba(52,211,153,0.30)'}, transparent);margin:6px 0 10px;"></div>
                <div class="fc-a-mastery" style="font-size:0.98rem;line-height:1.58;color:${isLight ? '#0f172a' : '#ffffff'};font-weight:500;">${formattedAnswer}</div>
                ${card.trap ? `
                  <div class="ti-trap-callout">
                    <div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div>
                    <div class="ti-trap-callout-body">${formattedTrap}</div>
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        </main>

        <footer class="srs-action-dock" style="margin-top:14px;">
          <div class="srs-dock-action-wrapper" style="display:flex;flex-direction:column;align-items:center;width:100%;max-width:480px;margin:0 auto;">
            ${tiCardBeadsRowHTML}
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn ${isFlipped ? 'srs-hidden' : ''}" id="ti-btn-show-answer" data-ti-flip="true" style="width:100%;${isFlipped ? 'display:none !important;' : 'display:flex !important;'}">
              <span>Показать ответ</span>
            </button>
          </div>
          ${buildTechTurboSrsGridHTML({
            itemKey: `card:${card.id}`,
            itemType: 'card',
            cardId: card.id,
            id: 'ti-rating-panel',
            extraClass: isFlipped ? '' : 'srs-hidden',
            style: isFlipped ? 'display:grid !important;' : 'display:none !important;'
          })}
        </footer>
      </div>
    `;
  } else if(step.type === 'ide_task'){
    const task = step.task;
    if(task._unavailable){
      if(typeof ensureIdeTasksLoaded === 'function' && !ti._ideAutoLoadAttempted){
        ti._ideAutoLoadAttempted = true;
        ensureIdeTasksLoaded().then(() => {
          if(typeof runSilentUiRerender === 'function') runSilentUiRerender();
          else if(typeof render === 'function') render();
        }).catch(() => {});
      }
      const isFileProto = (typeof location === 'object' && location.protocol === 'file:');
      bodyHTML = `
        <div class="card srs-empty-glow-card srs-zen-rest-screen" style="max-width:600px;margin:16px auto 8px;text-align:center;padding:28px 22px;border-radius:22px;">
          <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:${isLight ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)'};color:${isLight ? '#5b21b6' : '#10b981'};font-size:0.74rem;font-weight:700;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.06em;">
            Практика в Zen IDE
          </div>
          <h2 style="font-size:1.22rem;font-weight:800;color:var(--ink);margin:0 0 8px;line-height:1.35;">${escapeHtmlStr(task.title)}</h2>
          <p style="font-size:0.88rem;color:var(--ink-muted);max-width:440px;margin:0 auto 20px;line-height:1.55;">
            ${isFileProto
              ? 'База задач Zen IDE не загружается при открытии файла напрямую (file://). Запустите локальный HTTP-сервер из корня проекта.'
              : 'Не удалось загрузить условие и тесты задачи. Проверьте, что сервер отдаёт каталог data/content/tasks/.'}
          </p>
          <div style="display:flex;flex-direction:column;gap:10px;max-width:340px;margin:0 auto;">
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn" data-ti-ide-retry="${task.id}" style="width:100%;display:flex;align-items:center;justify-content:center;">
              <span>Повторить загрузку</span>
            </button>
            <button type="button" class="btn btn-ghost ti-touch-btn" data-ti-subview="path" style="width:100%;display:flex;align-items:center;justify-content:center;padding:10px 18px;border:1px solid var(--line);border-radius:12px;font-size:0.84rem;font-weight:600;">
              Вернуться на Путь
            </button>
          </div>
        </div>
      `;
    } else {
      const nextStepObj = steps[stepIdx + 1] || null;
      const isSolved = isTechIdeTaskSolved(task.id);
      const isThisTaskRun = (ti._ideRunTaskId === task.id);
      const runStatus = isThisTaskRun ? ti._ideRunStatus : null;
      const isPassedNow = (isSolved || runStatus === 'pass');
      const nextPassedLabel = !nextStepObj || nextStepObj.type === 'practice'
        ? 'Завершить этап'
        : (nextStepObj.type === 'ide_task'
          ? 'Следующая задача'
          : (nextStepObj.type === 'card' ? 'К карточкам' : 'Следующая тема'));
      const nextBtnLabel = isPassedNow ? nextPassedLabel : 'Пропустить';
      bodyHTML = buildTechIdeTaskSplitHTML({
        ti,
        task,
        stage,
        cheatStageId: step.stageId || (stage && stage.id) || '',
        cheatIdx: (typeof step.theoryIdx === 'number' && step.theoryIdx >= 0) ? step.theoryIdx : -1,
        nextBtnAttr: 'data-ti-lesson-next="true"',
        nextBtnLabel
      });
    }
  } else {
    const nextStage = TECH_INTERVIEW_STAGES.find(s => s.stepNum === stage.stepNum + 1) || null;
    bodyHTML = `
      <div class="card srs-empty-glow-card srs-zen-rest-screen" style="max-width:600px;margin:16px auto 8px;text-align:center;padding:32px 22px;border-radius:24px;">
        <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:${isLight ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)'};color:${isLight ? '#5b21b6' : '#10b981'};font-size:0.74rem;font-weight:700;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.06em;">
          Финал этапа ${stage.stepNum}
        </div>
        <h2 style="font-size:1.32rem;font-weight:800;color:var(--ink);margin:0 0 8px;">${escapeHtmlStr(step.title)}</h2>
        <p style="font-size:0.90rem;color:var(--ink-muted);max-width:420px;margin:0 auto 22px;line-height:1.55;">
          ${step.isProjectDefense ? 'Теория и карточки этапа пройдены. Закрепите защиту в STAR или переходите к следующему этапу.' : 'Теория, карточки и лайвкодинг этапа пройдены.'}
        </p>
        <div style="display:flex;flex-direction:column;gap:10px;max-width:360px;margin:0 auto;">
          ${step.isProjectDefense ? `
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn" data-mock-tab="star" style="width:100%;display:flex;align-items:center;justify-content:center;">
              <span>Перейти к практике (STAR)</span>
            </button>
            ${nextStage ? `
              <button type="button" class="btn btn-ghost ti-touch-btn" data-ti-start-lesson="${nextStage.id}" style="padding:10px 18px;border:1px solid var(--line);border-radius:10px;font-size:0.84rem;font-weight:600;">
                Следующий этап: ${escapeHtmlStr(nextStage.title)}
              </button>
            ` : ''}
          ` : (nextStage ? `
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn" data-ti-start-lesson="${nextStage.id}" style="width:100%;display:flex;align-items:center;justify-content:center;">
              <span>Следующий этап: ${escapeHtmlStr(nextStage.title)}</span>
            </button>
            <button type="button" class="btn btn-ghost ti-touch-btn" data-ti-subview="path" style="width:100%;display:flex;align-items:center;justify-content:center;padding:10px 18px;border:1px solid var(--line);border-radius:12px;font-size:0.84rem;font-weight:600;">
              Вернуться на Путь
            </button>
          ` : `
            <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn" data-ti-subview="path" style="width:100%;display:flex;align-items:center;justify-content:center;">
              <span>Вернуться на Путь</span>
            </button>
          `)}
        </div>
      </div>
    `;
  }

  const isIdeWide = (step.type === 'ide_task' && step.task && !step.task._unavailable);
  return `
    <div class="cards-hub-container cards-hub-theory${isIdeWide ? ' ti-ide-lesson-wide' : ''}" style="max-width:${isIdeWide ? '1140px' : '760px'};margin:0 auto;width:100%;padding:0;box-sizing:border-box;">
      ${headerHTML}
      ${beadsHTML}
      ${breadcrumbHTML}
      ${bodyHTML}
      ${fixedDockHTML}
    </div>
  `;
}

function buildInterviewCardsTopBarHTML(opts){
  const hidePath = !!opts.hidePath;
  const activeBorder = hidePath ? 'var(--emerald)' : 'var(--line)';
  const activeBg = hidePath ? 'var(--emerald-soft)' : 'transparent';
  const activeCol = hidePath ? 'var(--emerald)' : 'var(--ink-soft)';
  return `
    <div class="hr-terms-top-bar" style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
      <div class="ti-filter-scroll" style="display:flex;gap:6px;overflow-x:auto;padding-bottom:2px;scrollbar-width:none;align-items:center;min-width:0;flex:1 1 280px;">
        ${opts.catChipsHTML}
      </div>
      <div class="hr-terms-utils" style="display:inline-flex;align-items:center;gap:6px;flex-shrink:0;">
        <button type="button" class="btn btn-ghost ${hidePath ? 'active' : ''}" ${opts.hidePathAttr}="true" aria-pressed="${hidePath ? 'true' : 'false'}" style="padding:4px 10px;min-height:32px;border-radius:999px;border:1px solid ${activeBorder};background:${activeBg};color:${activeCol};font-size:0.74rem;font-weight:600;white-space:nowrap;flex-shrink:0;cursor:pointer;">Скрыть изученные</button>
        <button type="button" class="btn btn-ghost" ${opts.shuffleAttr}="true" title="Перемешать карточки" aria-label="Перемешать карточки" style="padding:4px 10px;min-height:32px;border-radius:999px;border:1px solid var(--line);color:var(--ink-soft);font-size:0.82rem;line-height:1;cursor:pointer;">⇄</button>
        <div class="hr-srs-status-chip" style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;min-height:32px;border-radius:999px;background:var(--emerald-soft);border:1px solid var(--line);font-family:var(--font-m,monospace);font-size:0.74rem;font-weight:700;color:var(--emerald);white-space:nowrap;flex-shrink:0;">
          ${opts.knownCount} / ${opts.totalCount} · ${opts.pct}%
        </div>
      </div>
    </div>
  `;
}

function renderTechInterviewCardsHTML(){
  const ti = techInterviewState || loadTechInterviewState();
  const filter = ti.selectedStageId || 'all';
  const allCards = TECH_INTERVIEW_CARDS;
  const knownMap = ti.knownCards || {};
  const weakCards = allCards.filter(c => knownMap[c.id] === false);
  const filteredCards = getTechInterviewPoolCards(false);
  const isLight = isLightThemeActive();

  const knownCount = allCards.filter(c => knownMap[c.id] === true).length;
  const pct = allCards.length > 0 ? Math.round((knownCount / allCards.length) * 100) : 0;
  const hidePath = !!ti.hidePathKnown;
  const filtersOpen = !!ti._filtersOpen;
  const hasActiveFilter = (filter !== 'all') || hidePath;

  const progressWidth = Math.max(8, Math.min(100, pct));
  const thermo = (typeof getThermodynamicProgressStyle === 'function')
    ? getThermodynamicProgressStyle(pct)
    : { bg: isLight ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)' : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 100%)' };

  const headerBarHTML = `
    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;height:28px;min-height:28px;gap:8px;margin-bottom:28px;padding:0;background:transparent;border:none;box-shadow:none;box-sizing:border-box;">
      <div style="min-width:0;flex-shrink:0;display:flex;align-items:center;height:28px;">
        <span class="srs-header-mode-title" style="display:inline-flex;align-items:center;gap:7px;height:28px;line-height:28px;font-size:0.78rem;font-weight:700;color:var(--ink-soft);letter-spacing:0.02em;box-sizing:border-box;"><span class="srs-live-status-dot"></span>Карточки техсобеса</span>
      </div>
      <div class="srs-header-right-cluster" style="display:flex;align-items:center;gap:6px;height:28px;flex-shrink:0;">
        <div class="zen-counter-3a" style="font-family:var(--font-m);font-size:0.82rem;display:inline-flex;align-items:center;gap:3px;line-height:1;height:24px;padding:0 2px;background:transparent;border:none;box-shadow:none;" title="Освоено: ${knownCount} из ${allCards.length} (${pct}%)">
          <span class="srs-emoji-kern srs-header-bolt-icon" style="color:var(--ink);display:inline-flex;align-items:center;line-height:1;"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="13 2 4 14 12 14 11 22 20 10 12 10 13 2"/></svg></span>
          <span class="zen-counter-cur" style="color:var(--ink);font-weight:800;line-height:1;display:inline-block;">${knownCount}</span>
          <span class="zen-counter-sep" style="color:var(--ink-muted);opacity:0.35;font-size:0.74rem;margin:0 1px;line-height:1;display:inline-block;">/</span>
          <span class="zen-counter-tot" style="color:var(--ink-muted);font-weight:600;font-size:0.78rem;line-height:1;display:inline-block;">${allCards.length}</span>
        </div>
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn ${(filtersOpen || hasActiveFilter) ? 'is-active' : ''}" data-ti-toggle-filters="true" aria-expanded="${filtersOpen ? 'true' : 'false'}" style="width:28px;height:28px;min-width:28px;min-height:28px;border-radius:6px;background:transparent;border:none;box-shadow:none;color:${(filtersOpen || hasActiveFilter) ? 'var(--emerald)' : 'var(--ink-muted)'};padding:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;" title="Фильтры этапов и перемешивание" aria-label="Фильтры этапов">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" style="width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:6px;background:transparent;border:none;box-shadow:none;color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box;" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <div class="srs-header-progress-track" style="position:absolute;bottom:-13px;left:0;right:0;height:3.5px;background:${isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.06)'};border:none;border-radius:99px;overflow:visible;pointer-events:auto;box-shadow:none;container-type:inline-size;">
        <div class="srs-header-progress-glow" style="position:absolute;top:-1px;left:0;height:calc(100% + 2px);width:${progressWidth}%;background:${thermo.bg};background-size:100cqw 100%;background-position:left top;border-radius:99px;pointer-events:none;"></div>
        <div class="srs-header-progress-fill" style="position:relative;height:100%;width:${progressWidth}%;background:${thermo.bg};background-size:100cqw 100%;background-position:left top;border-radius:99px;"></div>
      </div>
    </header>
  `;

  const weakSegCls = [
    'ti-cards-filter-seg',
    'ti-cards-filter-seg--weak',
    filter === 'weak' ? 'active' : '',
    (filter !== 'weak' && weakCards.length > 0) ? 'ti-cards-filter-seg--weak-has' : ''
  ].filter(Boolean).join(' ');

  const stageRowsHTML = TECH_INTERVIEW_STAGES.map((st, idx) => {
    const stCards = getTechStageCards(st.id);
    const stDone = stCards.filter(c => knownMap[c.id] === true).length;
    const stPct = stCards.length > 0 ? Math.round((stDone / stCards.length) * 100) : 0;
    const isAct = (filter === st.id);
    const idxStr = String(st.stepNum || (idx + 1)).padStart(2, '0');
    const cleanName = String(st.shortTitle || st.title || '').replace(/^\d+\.\s*/, '').trim();
    return `
      <button type="button" class="ti-cards-filter-stage ${isAct ? 'active' : ''}" data-ti-filter="${st.id}">
        <div class="ti-cards-filter-stage-head">
          <span class="ti-cards-filter-stage-left">
            <span class="ti-cards-filter-idx">${idxStr}</span>
            <span class="ti-cards-filter-stage-name">${escapeHtmlStr(cleanName)}</span>
          </span>
          <span class="ti-cards-filter-stat">${stDone}/${stCards.length}</span>
        </div>
        <div class="ti-cards-filter-track"><div class="ti-cards-filter-fill" style="width:${stPct}%;"></div></div>
      </button>
    `;
  }).join('');

  const filterDrawerHTML = filtersOpen ? `
    <div class="ti-cards-filter-drawer">
      <div class="ti-cards-filter-quick">
        <button type="button" class="ti-cards-filter-seg ${filter === 'all' ? 'active' : ''}" data-ti-filter="all">
          <span>Все этапы</span>
          <span class="ti-cards-filter-seg-cnt">${allCards.length}</span>
        </button>
        <button type="button" class="${weakSegCls}" data-ti-filter="weak">
          <span>Повторить</span>
          <span class="ti-cards-filter-seg-cnt">${weakCards.length}</span>
        </button>
      </div>
      <div class="ti-cards-filter-list">
        ${stageRowsHTML}
      </div>
      <div class="ti-cards-filter-foot">
        <button type="button" class="ti-cards-switch-btn ${hidePath ? 'active' : ''}" data-ti-toggle-hide-path="true" aria-pressed="${hidePath ? 'true' : 'false'}">
          <span class="ti-cards-switch-track"><span class="ti-cards-switch-thumb"></span></span>
          <span>Скрыть изученные</span>
        </button>
        <button type="button" class="ti-cards-shuffle-btn" data-ti-shuffle-cards="true" title="Перемешать карточки">⇄ Перемешать</button>
      </div>
    </div>
  ` : '';

  if(filter === 'weak' && weakCards.length === 0){
    return `
      <div class="ti-cards-shell">
        ${headerBarHTML}
        ${filterDrawerHTML}
        <div class="card srs-empty-glow-card" style="width:100%;max-width:600px;margin:20px auto 8px;text-align:center;padding:28px 20px;border-radius:22px;box-sizing:border-box;">
          <h3 style="margin:0 0 8px 0;font-size:1.24rem;font-weight:800;color:var(--emerald);">Карточек на повторение нет</h3>
          <p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:420px;margin-left:auto;margin-right:auto;">Все отмеченные карточки усвоены. Откройте полный пул из ${allCards.length} вопросов или вернитесь к этапам.</p>
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" data-ti-filter="all" style="width:100%;max-width:300px;margin:0 auto;height:auto !important;min-height:48px !important;white-space:normal !important;overflow-wrap:anywhere !important;word-break:break-word !important;text-align:center !important;line-height:1.35 !important;padding:12px 18px !important;box-sizing:border-box;">Показать все карточки (${allCards.length})</button>
        </div>
      </div>
    `;
  }

  if(filteredCards.length === 0){
    return `
      <div class="ti-cards-shell">
        ${headerBarHTML}
        ${filterDrawerHTML}
        <div class="card srs-empty-glow-card" style="width:100%;max-width:600px;margin:20px auto 8px;text-align:center;padding:28px 20px;border-radius:22px;box-sizing:border-box;">
          <h3 style="margin:0 0 8px 0;font-size:1.22rem;font-weight:800;color:var(--ink);">Все карточки здесь уже знакомы по Пути</h3>
          <p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:420px;margin-left:auto;margin-right:auto;">Отключите фильтр, чтобы потренировать устную подачу даже по знакомым темам.</p>
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" data-ti-toggle-hide-path="true" style="width:100%;max-width:300px;margin:0 auto;height:auto !important;min-height:48px !important;white-space:normal !important;overflow-wrap:anywhere !important;word-break:break-word !important;text-align:center !important;line-height:1.35 !important;padding:12px 18px !important;box-sizing:border-box;">Показать все карточки</button>
        </div>
      </div>
    `;
  }

  const currentStage = TECH_INTERVIEW_STAGES.find(st => st.id === filter) || null;
  if(ti.sprintFinished){
    const nextStage = currentStage ? TECH_INTERVIEW_STAGES.find(st => st.stepNum === currentStage.stepNum + 1) : null;
    return `
      <div class="ti-cards-shell">
        ${headerBarHTML}
        ${filterDrawerHTML}
        <div class="card srs-empty-glow-card srs-zen-rest-screen" style="width:100%;max-width:600px;margin:20px auto 8px;text-align:center;padding:28px 20px;border-radius:22px;box-sizing:border-box;">
          <div style="display:inline-block;max-width:100%;padding:6px 12px;border-radius:999px;background:${isLight ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)'};color:${isLight ? '#5b21b6' : '#10b981'};font-size:0.74rem;font-weight:700;margin-bottom:10px;line-height:1.35;white-space:normal;overflow-wrap:anywhere;box-sizing:border-box;">
            ${currentStage ? `Этап «${escapeHtmlStr(currentStage.title)}» проработан` : 'Спринт техсобеса завершён'}
          </div>
          <h2 style="font-size:1.32rem;font-weight:800;color:var(--ink);margin:0 0 8px;">
            ${currentStage ? `Все ${filteredCards.length} карточек этапа пройдены` : 'Колода техсобеса отработана'}
          </h2>
          <p style="font-size:0.90rem;color:var(--ink-muted);max-width:440px;margin:0 auto 20px;line-height:1.55;">
            Освоено: <b style="color:var(--emerald);">${knownCount} из ${allCards.length}</b> карточек. Вы можете перейти к следующему этапу или повторить колоду.
          </p>
          <div style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;width:100%;max-width:360px;margin:0 auto;box-sizing:border-box;">
            ${nextStage ? `
              <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" data-ti-filter="${nextStage.id}" style="width:100%;height:auto !important;min-height:48px !important;white-space:normal !important;overflow-wrap:anywhere !important;word-break:break-word !important;text-align:center !important;line-height:1.35 !important;padding:12px 18px !important;box-sizing:border-box;">
                К этапу ${nextStage.stepNum}: ${escapeHtmlStr(nextStage.title)}
              </button>
            ` : `
              <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta" data-ti-subview="path" style="width:100%;height:auto !important;min-height:48px !important;white-space:normal !important;overflow-wrap:anywhere !important;word-break:break-word !important;text-align:center !important;line-height:1.35 !important;padding:12px 18px !important;box-sizing:border-box;">
                Вернуться к этапам
              </button>
            `}
            <button type="button" class="btn btn-ghost srs-notes-btn" data-ti-restart-cards="true" style="padding:10px 18px;border-radius:10px;font-size:0.84rem;font-weight:600;">
              Повторить колоду ещё раз ↺
            </button>
          </div>
        </div>
      </div>
    `;
  }

  let curIdx = ti.cardIndex || 0;
  if(curIdx >= filteredCards.length) curIdx = 0;
  ti.cardIndex = curIdx;

  const card = filteredCards[curIdx] || allCards[0];
  const isFlipped = !!ti.cardFlipped;
  const totalInFilter = filteredCards.length;

  const beadsItems = filteredCards.map((cItem, i) => {
    const cleanTitleQ = String(cItem.q || '').replace(/```[\s\S]*?```/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
    return {
      isDone: knownMap[cItem.id] === true,
      attrs: `data-ti-goto-card="${i}"`,
      title: `Карточка ${i + 1} из ${totalInFilter}: ${cleanTitleQ.slice(0, 45)}...`
    };
  });
  const beadsBarHTML = buildMockBeadsBarHTML(beadsItems, curIdx, 15);

  const checkIconSvg = '<svg class="fc-pill-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex-shrink:0;"><polyline points="20 6 9 17 4 12"></polyline></svg>';
  const flipIconSvg = '<svg class="fc-pill-icon" width="11.5" height="11.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:block;flex-shrink:0;"><path d="M9 14 4 9l5-5"></path><path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5 5.5 5.5 0 0 1-5.5 5.5H11"></path></svg>';

  const formattedQ = formatTechCardRichHTML(card.q);
  const formattedAnswer = formatTechCardRichHTML(card.answer);
  const formattedTrap = formatTechCardRichHTML(card.trap);

  return `
    <div class="ti-cards-shell">
      ${headerBarHTML}
      ${filterDrawerHTML}
      ${beadsBarHTML}

      <div class="cards-hub-content" style="width:100%;max-width:700px;margin:0 auto;box-sizing:border-box;">
        <main class="srs-card-stage fc-stage" style="width:100%;max-width:700px;margin:0 auto;padding:0;perspective:1200px;box-sizing:border-box;">
          <div class="fc-card demo-card ti-card-rich ${isFlipped ? 'is-flipped fc-card--flipped' : ''}" id="ti-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-ti-flip="true" style="width:100%;max-width:700px;box-sizing:border-box;">

            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                <div class="fc-badge-group" style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
                  <span class="srs-card-vopros-chip">Вопрос</span>
                </div>
              </div>

              <div class="fc-card-body fc-q">
                ${formattedQ}
              </div>
            </div>

            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                <div class="fc-badge-group" style="display:flex;align-items:center;gap:6px;min-width:0;flex:1;">
                  <span class="srs-card-otvet-chip">${checkIconSvg}<span>Ответ</span></span>
                </div>
                <div class="fc-top-actions-cluster" style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn" data-ti-flip="true" style="background:transparent;border:none;box-shadow:none;color:var(--ink-soft);font-size:0.78rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;height:26px;min-height:26px;line-height:1;letter-spacing:0.01em;padding:0 4px;border-radius:6px;box-sizing:border-box;transition:opacity .15s ease, color .15s ease;">${flipIconSvg}<span>К вопросу</span> <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint" style="font-size:0.68rem;padding:1px 5px;background:${isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.12)'};border:1px solid ${isLight ? 'rgba(15,23,42,0.18)' : 'rgba(255,255,255,0.2)'};border-radius:4px;color:${isLight ? '#334155' : '#fff'};">Esc</kbd></span></button>
                </div>
              </div>

              <div class="fc-card-body">
                <div class="fc-q-sub">${formattedQ}</div>
                <div class="fc-divider"></div>
                <div class="fc-a-mastery">${formattedAnswer}</div>
                ${card.trap ? `
                  <div class="ti-trap-callout">
                    <div class="ti-trap-callout-title">Ловушка интервьюера · На что смотрят</div>
                    <div class="ti-trap-callout-body">${formattedTrap}</div>
                  </div>
                ` : ''}
              </div>
            </div>

          </div>
        </main>

        <footer class="srs-action-dock" style="margin-top:14px;">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${isFlipped ? 'srs-hidden' : ''}" id="ti-btn-show-answer" data-ti-flip="true" style="${isFlipped ? 'display:none !important;' : 'display:flex !important;'}">
            <span>Показать ответ</span>
          </button>

          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${isFlipped ? '' : 'srs-hidden'}" id="ti-rating-panel" style="${isFlipped ? 'display:grid !important;' : 'display:none !important;'}">
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-ti-rate="repeat" data-card-id="${card.id}">
              <span class="srs-btn-title">Повторить</span>
              <span class="kbd-badge hide-on-mobile" style="font-size:0.7rem;opacity:0.7;">1</span>
            </button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-ti-rate="know" data-card-id="${card.id}">
              <span class="srs-btn-title">Знаю</span>
              <span class="kbd-badge hide-on-mobile" style="font-size:0.7rem;opacity:0.7;">2</span>
            </button>
          </div>
        </footer>
      </div>
    </div>
  `;
}

function getTechTaskTimeBudgetSec(task){
  if(!task) return 600;
  const sol = String(task.solution || task.code || '');
  const initCode = String(task.initialCode || '');
  const src = sol || initCode;
  const codeLines = src
    .split('\n')
    .map(l => l.trim())
    .filter(l => l && !l.startsWith('#') && !l.startsWith('--'));
  const lineCount = codeLines.length;
  const defCount = (src.match(/\bdef\s+/g) || []).length;
  const hasClass = /\bclass\s+[A-Za-z_]/.test(src);

  // Золотая калибровка для подготовки к техсобесу (5 / 10 / 15 мин):
  // 15 мин — крупные классы/сервисы (>=19 значимых строк или >=3 методов)
  if(lineCount >= 19 || defCount >= 3 || (hasClass && defCount >= 3)) return 900;
  // 5 мин — короткие SQL-запросы и одиночные функции (до 8 строк без классов)
  if(lineCount > 0 && lineCount <= 8 && !hasClass && defCount <= 1) return 300;
  // 10 мин — типовые средние задачи (9–18 строк, схемы, зависимости, тесты)
  return 600;
}

function formatTiTimerClock(sec){
  const s = Math.max(0, Math.floor(Number(sec) || 0));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return String(m).padStart(2, '0') + ':' + String(r).padStart(2, '0');
}

function getOrCreateTechTaskTimer(task, isSolved){
  const store = window._tiTaskTimers || (window._tiTaskTimers = {});
  const key = String(task && task.id);
  const budgetSec = getTechTaskTimeBudgetSec(task);
  if(!store[key]){
    store[key] = {
      elapsedSec: 0,
      budgetSec,
      paused: false,
      solved: Boolean(isSolved),
      nudgeDismissed: false
    };
  } else {
    store[key].budgetSec = budgetSec;
    if(isSolved) store[key].solved = true;
  }
  return store[key];
}

function buildTiBudgetNudgeHTML(taskId, budgetSec, hasHints, hasCheat){
  const mins = Math.round((Number(budgetSec) || 900) / 60);
  return `<div class="ti-ide-budget-nudge" data-ti-budget-nudge="${taskId}">` +
    `<span>Бюджет времени (${mins} мин) вышел — самое время взять подсказку Сократа или заглянуть в абзац конспекта.</span>` +
    `<div class="ti-ide-budget-nudge__actions">` +
      (hasHints ? `<button type="button" class="ti-ide-budget-nudge__btn" data-ti-nudge-hint="1">Подсказка</button>` : '') +
      (hasCheat ? `<button type="button" class="ti-ide-budget-nudge__btn" data-ti-nudge-note="1">Абзац</button>` : '') +
      `<button type="button" class="ti-ide-budget-nudge__close" data-ti-nudge-dismiss="${taskId}" title="Скрыть напоминание" aria-label="Скрыть напоминание">✕</button>` +
    `</div>` +
  `</div>`;
}

function ensureTechTaskTimerTicker(){
  if(window._tiTaskTimerInterval) return;
  window._tiTaskTimerInterval = setInterval(function(){
    if(typeof document === 'undefined' || document.visibilityState === 'hidden') return;
    const btn = document.getElementById('ti-ide-timer-btn');
    if(!btn) return;
    const tid = btn.getAttribute('data-ti-timer-toggle');
    if(!tid) return;
    const store = window._tiTaskTimers || (window._tiTaskTimers = {});
    const rec = store[String(tid)];
    if(!rec || rec.paused || rec.solved) return;
    rec.elapsedSec += 1;
    const elSpan = document.getElementById('ti-ide-timer-elapsed');
    if(elSpan) elSpan.textContent = formatTiTimerClock(rec.elapsedSec);
    if(rec.elapsedSec >= rec.budgetSec){
      if(!btn.classList.contains('is-over-budget')){
        btn.classList.add('is-over-budget');
      }
      if(!rec.nudgeDismissed){
        const slot = document.getElementById('ti-ide-budget-nudge-slot');
        if(slot && !slot.firstElementChild){
          const hasH = Boolean(document.querySelector('[data-ti-ide-hint]:not([disabled])'));
          const hasC = Boolean(document.querySelector('[data-ti-open-cheat-modal]'));
          slot.innerHTML = buildTiBudgetNudgeHTML(tid, rec.budgetSec, hasH, hasC);
        }
      }
    }
  }, 1000);
}

function buildTechIdeTaskSplitHTML(opts){
  const ti = opts.ti || techInterviewState || loadTechInterviewState();
  const task = opts.task;
  const stage = opts.stage || null;
  const isSolved = isTechIdeTaskSolved(task.id);
  const draftCode = (typeof getIdeDraft === 'function') ? getIdeDraft(task.id, task.initialCode || '') : (task.initialCode || '');
  const isThisTaskRun = (ti._ideRunTaskId === task.id);
  const runStatus = isThisTaskRun ? ti._ideRunStatus : null;
  const runOutput = isThisTaskRun ? (ti._ideRunOutput || '') : '';
  const socraticHints = (typeof buildSocraticHintsForTask === 'function') ? buildSocraticHintsForTask(task) : [];
  const hintLvl = isThisTaskRun ? Math.min(ti._ideHintLevel || 0, socraticHints.length) : 0;
  const tiCheatStageId = opts.cheatStageId || (stage && stage.id) || '';
  const tiCheatIdx = (typeof opts.cheatIdx === 'number' && opts.cheatIdx >= 0) ? opts.cheatIdx : -1;
  const hasTiCheat = !!(tiCheatStageId && tiCheatIdx >= 0 && stage && Array.isArray(stage.cheatsheet) && stage.cheatsheet[tiCheatIdx]);

  const isPassedNow = (isSolved || runStatus === 'pass');
  const timerRec = getOrCreateTechTaskTimer(task, isPassedNow);
  ensureTechTaskTimerTicker();
  const budgetMin = Math.round(timerRec.budgetSec / 60);
  const isOverBudget = (!timerRec.solved && timerRec.elapsedSec >= timerRec.budgetSec);
  const timerCls = (timerRec.solved ? ' is-solved' : (isOverBudget ? ' is-over-budget' : '')) + (timerRec.paused && !timerRec.solved ? ' is-paused' : '');
  const timerIco = timerRec.solved ? '✓' : (timerRec.paused ? '▶' : '⏱');
  const timerTitle = timerRec.solved
    ? `Задача решена за ${formatTiTimerClock(timerRec.elapsedSec)}`
    : (timerRec.paused ? 'Нажмите, чтобы продолжить таймер' : `Ориентир самостоятельного решения: ${budgetMin} мин. Клик — пауза.`);
  const budgetNudgeHTML = (isOverBudget && !timerRec.nudgeDismissed)
    ? buildTiBudgetNudgeHTML(task.id, timerRec.budgetSec, hintLvl < socraticHints.length, hasTiCheat)
    : '';

  const tiMiniDrawerHTML = buildZenTerminalDrawerHTML({
    runStatus: runStatus,
    runOutput: runOutput,
    drawerTab: ti._ideDrawerTab || 'tests',
    drawerCollapsed: ti._ideConsoleCollapsed,
    tabAttr: 'data-ti-drawer-tab',
    toggleAttr: 'data-ti-console-toggle="1"',
    dataAttr: 'data-ti-drawer="1"',
    passExtraHTML: runOutput ? `<pre style="margin:6px 0 0;font-family:var(--font-m, monospace);font-size:0.76rem;white-space:pre-wrap;color:var(--ink-soft);">${escapeHtmlStr(runOutput)}</pre>` : ''
  });

  const hintsHTML = buildSocraticHintsListHTML(socraticHints, hintLvl, {
    mode: 'count',
    formatFn: h => (typeof formatRichInlineText === 'function') ? formatRichInlineText(h) : h
  });

  const nextBtnAttr = opts.nextBtnAttr || 'data-ti-lesson-next="true"';
  const nextBtnLabel = opts.nextBtnLabel || (isPassedNow ? 'Следующая задача' : 'Пропустить');
  const rawCleanDesc = String(task.desc || '').replace(/(<p[^>]*>\s*)?<strong>\s*Задание\s*:\s*<\/strong>\s*/i, '$1');
  const cleanDescHTML = (typeof formatRichInlineText === 'function') ? formatRichInlineText(rawCleanDesc) : rawCleanDesc;
  const examplesHTML = buildCanonicalExamplesHTML(task, cleanDescHTML);
  const ideSrsHTML = buildTechTurboSrsGridHTML({
    itemKey: `task:${task.id}`,
    itemType: 'task',
    taskId: task.id,
    extraClass: 'ti-srs-rate-grid--ide'
  });
  const stageTagHTML = opts.stageBadgeText
    ? `<span style="font-size:0.74rem;font-weight:700;color:var(--ink-muted);">${escapeHtmlStr(opts.stageBadgeText)}</span>`
    : '';
  const tiTimerToolsHTML = `
    <button type="button" class="ti-ide-timer${timerCls}" id="ti-ide-timer-btn" data-ti-timer-toggle="${task.id}" data-ti-timer-budget="${timerRec.budgetSec}" title="${escapeHtmlStr(timerTitle)}" aria-label="Таймер бюджета задачи">
      <span class="ti-ide-timer__ico" id="ti-ide-timer-ico" aria-hidden="true">${timerIco}</span>
      <span id="ti-ide-timer-elapsed">${formatTiTimerClock(timerRec.elapsedSec)}</span>
      <span class="ti-ide-timer__sep">/</span>
      <span class="ti-ide-timer__budget">${budgetMin} мин</span>
    </button>`;

  return buildCanonicalIdeSplitHTML({
    stageBadgeHTML: stageTagHTML,
    isSolved: isSolved,
    title: task.title,
    socraticHints: socraticHints,
    hintLevel: hintLvl,
    hintAttr: `data-ti-ide-hint="${task.id}"`,
    noteBtnAttr: hasTiCheat ? `data-ti-open-cheat-modal="${escapeHtmlStr(tiCheatStageId)}:${tiCheatIdx}" data-ti-cheat-task-id="${task.id}"` : '',
    noteBtnTitle: 'Открыть нужный параграф конспекта (можно двигать и закреплять)',
    descHTML: cleanDescHTML,
    examplesHTML: examplesHTML,
    leftExtraHTML: `<div id="ti-ide-budget-nudge-slot">${budgetNudgeHTML}</div>`,
    hintsHTML: hintsHTML,
    toolsExtraHTML: tiTimerToolsHTML,
    resetAttr: `data-ti-ide-reset="${task.id}"`,
    editorId: 'ti-ide-editor',
    codeDraft: draftCode,
    minHeight: 260,
    drawerHTML: tiMiniDrawerHTML,
    isPassed: isPassedNow,
    passedTopHTML: ideSrsHTML,
    runAttr: `data-ti-ide-run="${task.id}"`,
    runStatus: runStatus,
    nextAttr: nextBtnAttr,
    nextLabel: nextBtnLabel
  });
}

function getAllTechInterviewTasksMeta(){
  const list = [];
  if(typeof TECH_STAGE_TASK_IDS === 'undefined' || !TECH_STAGE_TASK_IDS) return list;
  (TECH_INTERVIEW_STAGES || []).forEach(st => {
    const ids = Array.isArray(TECH_STAGE_TASK_IDS[st.id]) ? TECH_STAGE_TASK_IDS[st.id] : [];
    const steps = (typeof getTechLessonSteps === 'function') ? getTechLessonSteps(st) : [];
    const cleanStage = String(st.shortTitle || st.title || '').replace(/^\d+\.\s*/, '').trim();
    ids.forEach(tid => {
      const numId = Number(tid);
      const tObj = (typeof IDE_TASKS_BY_ID !== 'undefined' && IDE_TASKS_BY_ID) ? IDE_TASKS_BY_ID[numId] : null;
      const stepMatch = steps.find(s => s.type === 'ide_task' && s.task && Number(s.task.id) === numId) || null;
      const title = (tObj && tObj.title)
        || ((typeof TECH_STAGE_TASK_TITLES !== 'undefined' && TECH_STAGE_TASK_TITLES[numId]) ? TECH_STAGE_TASK_TITLES[numId] : `Задача #${numId}`);
      list.push({
        taskId: numId,
        stage: st,
        stageId: st.id,
        stageNum: st.stepNum,
        stageShort: cleanStage,
        title,
        task: tObj || null,
        solved: (typeof isTechIdeTaskSolved === 'function') ? isTechIdeTaskSolved(numId) : false,
        theoryIdx: (stepMatch && typeof stepMatch.theoryIdx === 'number') ? stepMatch.theoryIdx : -1
      });
    });
  });
  return list;
}

function getFilteredTechInterviewTasks(tiState){
  const ti = tiState || techInterviewState || loadTechInterviewState();
  const filter = ti.tasksFilter || 'all';
  const all = getAllTechInterviewTasksMeta();
  if(filter === 'todo') return all.filter(x => !x.solved);
  if(filter === 'done') return all.filter(x => x.solved);
  if(filter !== 'all') return all.filter(x => x.stageId === filter);
  return all;
}

function renderTechInterviewTasksHTML(){
  const ti = techInterviewState || loadTechInterviewState();
  const isLight = isLightThemeActive();
  const allMeta = getAllTechInterviewTasksMeta();
  const solvedCount = allMeta.filter(x => x.solved).length;
  const todoCount = allMeta.length - solvedCount;
  const pct = allMeta.length > 0 ? Math.round((solvedCount / allMeta.length) * 100) : 0;
  const progressWidth = Math.max(8, Math.min(100, pct));
  const thermo = (typeof getThermodynamicProgressStyle === 'function')
    ? getThermodynamicProgressStyle(pct)
    : { bg: isLight ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)' : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 100%)' };
  const filter = ti.tasksFilter || 'all';
  const filtersOpen = !!ti._tasksFiltersOpen;
  const hasActiveFilter = (filter !== 'all');
  const pool = getFilteredTechInterviewTasks(ti);

  let activeMeta = pool.find(x => x.taskId === ti.activeTaskId)
    || pool.find(x => !x.solved)
    || pool[0]
    || allMeta[0]
    || null;
  if(activeMeta) ti.activeTaskId = activeMeta.taskId;

  const headerBarHTML = `
    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;height:28px;min-height:28px;gap:8px;margin-bottom:24px;padding:0;background:transparent;border:none;box-shadow:none;box-sizing:border-box;">
      <div style="min-width:0;flex-shrink:0;display:flex;align-items:center;height:28px;">
        <span class="srs-header-mode-title" style="display:inline-flex;align-items:center;gap:7px;height:28px;line-height:28px;font-size:0.78rem;font-weight:700;color:var(--ink-soft);letter-spacing:0.02em;box-sizing:border-box;"><span class="srs-live-status-dot"></span>Задачи техсобеса</span>
      </div>
      <div class="srs-header-right-cluster" style="display:flex;align-items:center;gap:6px;height:28px;flex-shrink:0;">
        <div class="zen-counter-3a" style="font-family:var(--font-m);font-size:0.82rem;display:inline-flex;align-items:center;gap:3px;line-height:1;height:24px;padding:0 2px;background:transparent;border:none;box-shadow:none;" title="Решено: ${solvedCount} из ${allMeta.length} (${pct}%)">
          <span class="zen-counter-cur" style="color:var(--ink);font-weight:800;line-height:1;display:inline-block;">${solvedCount}</span>
          <span class="zen-counter-sep" style="color:var(--ink-muted);opacity:0.35;font-size:0.74rem;margin:0 1px;line-height:1;display:inline-block;">/</span>
          <span class="zen-counter-tot" style="color:var(--ink-muted);font-weight:600;font-size:0.78rem;line-height:1;display:inline-block;">${allMeta.length}</span>
        </div>
        <button type="button" class="btn btn-ghost note-util-btn zen-vector-btn ${(filtersOpen || hasActiveFilter) ? 'is-active' : ''}" data-ti-tasks-toggle-filters="true" aria-expanded="${filtersOpen ? 'true' : 'false'}" style="width:28px;height:28px;min-width:28px;min-height:28px;border-radius:6px;background:transparent;border:none;box-shadow:none;color:${(filtersOpen || hasActiveFilter) ? 'var(--emerald)' : 'var(--ink-muted)'};padding:0;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;box-sizing:border-box;" title="Фильтры и выбор задачи" aria-label="Фильтры и выбор задачи">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="7" y1="12" x2="17" y2="12"></line><line x1="10" y1="18" x2="14" y2="18"></line></svg>
        </button>
        <button type="button" class="srs-header-close-btn zen-vector-btn" data-ti-subview="path" style="width:28px;height:28px;min-width:28px;min-height:28px;padding:0;border-radius:6px;background:transparent;border:none;box-shadow:none;color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-sizing:border-box;" title="Закрыть (К этапам)" aria-label="Закрыть">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:block;margin:auto;"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <div class="srs-header-progress-track" style="position:absolute;bottom:-13px;left:0;right:0;height:3.5px;background:${isLight ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.06)'};border:none;border-radius:99px;overflow:visible;pointer-events:auto;box-shadow:none;container-type:inline-size;">
        <div class="srs-header-progress-glow" style="position:absolute;top:-1px;left:0;height:calc(100% + 2px);width:${progressWidth}%;background:${thermo.bg};background-size:100cqw 100%;background-position:left top;border-radius:99px;pointer-events:none;"></div>
        <div class="srs-header-progress-fill" style="position:relative;height:100%;width:${progressWidth}%;background:${thermo.bg};background-size:100cqw 100%;background-position:left top;border-radius:99px;"></div>
      </div>
    </header>
  `;

  const stageBtnsHTML = (TECH_INTERVIEW_STAGES || []).map(st => {
    const stTasks = allMeta.filter(x => x.stageId === st.id);
    if(stTasks.length === 0) return '';
    const stDone = stTasks.filter(x => x.solved).length;
    const cleanName = String(st.shortTitle || st.title || '').replace(/^\d+\.\s*/, '').trim();
    return `
      <button type="button" class="ti-tasks-drawer-stage-btn ${filter === st.id ? 'active' : ''}" data-ti-tasks-filter="${st.id}">
        <span>${String(st.stepNum).padStart(2, '0')} · ${escapeHtmlStr(cleanName)}</span>
        <span style="font-family:var(--font-m);font-size:0.71rem;opacity:0.75;">${stDone}/${stTasks.length}</span>
      </button>
    `;
  }).join('');

  const drawerListHTML = pool.length > 0
    ? pool.map(item => `
        <button type="button" class="ti-tasks-drawer-item ti-touch-btn ${activeMeta && activeMeta.taskId === item.taskId ? 'is-current' : ''}" data-ti-tasks-pick="${item.taskId}">
          <span class="ti-tasks-drawer-item__main">
            <span class="ti-tasks-drawer-item__title">${escapeHtmlStr(item.title)}</span>
            <span class="ti-tasks-drawer-item__sub">Этап ${item.stageNum} · ${escapeHtmlStr(item.stageShort)}</span>
          </span>
          <span class="ti-srs-kind-pill ${item.solved ? '' : 'ti-srs-kind-pill--muted'}">${item.solved ? '✓ Решена' : 'Новая'}</span>
        </button>
      `).join('')
    : `<div style="padding:14px 8px;text-align:center;font-size:0.82rem;color:var(--ink-muted);">По этому фильтру задач нет.</div>`;

  const filterDrawerHTML = filtersOpen ? `
    <div class="ti-cards-filter-drawer" style="margin-bottom:14px;">
      <div class="ti-cards-filter-quick" style="grid-template-columns:repeat(3,minmax(0,1fr));">
        <button type="button" class="ti-cards-filter-seg ${filter === 'all' ? 'active' : ''}" data-ti-tasks-filter="all">
          <span>Все</span><span class="ti-cards-filter-seg-cnt">${allMeta.length}</span>
        </button>
        <button type="button" class="ti-cards-filter-seg ${filter === 'todo' ? 'active' : ''}" data-ti-tasks-filter="todo">
          <span>Нерешённые</span><span class="ti-cards-filter-seg-cnt">${todoCount}</span>
        </button>
        <button type="button" class="ti-cards-filter-seg ${filter === 'done' ? 'active' : ''}" data-ti-tasks-filter="done">
          <span>Решённые</span><span class="ti-cards-filter-seg-cnt">${solvedCount}</span>
        </button>
      </div>
      ${stageBtnsHTML ? `<div class="ti-tasks-drawer-stages">${stageBtnsHTML}</div>` : ''}
      <div class="ti-tasks-drawer-list">${drawerListHTML}</div>
    </div>
  ` : '';

  let bodyHTML = '';
  if(!activeMeta){
    bodyHTML = `
      <div class="card srs-empty-glow-card" style="max-width:600px;margin:16px auto;text-align:center;padding:28px 20px;border-radius:22px;">
        <h3 style="margin:0 0 8px;font-size:1.12rem;font-weight:800;color:var(--ink);">Задач по фильтру нет</h3>
        <p style="margin:0 0 18px;font-size:0.88rem;color:var(--ink-soft);">Сбросьте фильтр, чтобы открыть все ${allMeta.length} задач техсобеса.</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn" data-ti-tasks-filter="all" style="max-width:240px;margin:0 auto;">Показать все задачи</button>
      </div>
    `;
  } else if(!activeMeta.task){
    if(typeof ensureIdeTasksLoaded === 'function' && !window.__IDE_TASKS_READY__ && !ti._ideAutoLoadAttempted){
      ti._ideAutoLoadAttempted = true;
      ensureIdeTasksLoaded().then(() => { if(typeof runSilentUiRerender === 'function') runSilentUiRerender(); else render(); }).catch(() => {});
    }
    bodyHTML = `
      <div class="card srs-empty-glow-card" style="max-width:600px;margin:16px auto;text-align:center;padding:28px 20px;border-radius:22px;">
        <h3 style="margin:0 0 8px;font-size:1.12rem;font-weight:800;color:var(--ink);">Загружаем базу задач Zen IDE...</h3>
        <p style="margin:0 0 18px;font-size:0.86rem;color:var(--ink-soft);">Если загрузка задержалась, нажмите «Повторить».</p>
        <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ti-touch-btn" data-ti-ide-retry="1" style="max-width:240px;margin:0 auto;">Повторить загрузку</button>
      </div>
    `;
  } else {
    const posInPool = Math.max(0, pool.findIndex(x => x.taskId === activeMeta.taskId));
    const hasNext = pool.length > 1;
    bodyHTML = buildTechIdeTaskSplitHTML({
      ti,
      task: activeMeta.task,
      stage: activeMeta.stage,
      cheatStageId: activeMeta.stageId,
      cheatIdx: activeMeta.theoryIdx,
      stageBadgeText: `Этап ${activeMeta.stageNum} · ${activeMeta.stageShort} · ${posInPool + 1} / ${Math.max(1, pool.length)}`,
      nextBtnAttr: 'data-ti-tasks-next="true"',
      nextBtnLabel: hasNext ? 'Следующая задача' : 'К этапам'
    });
  }

  return `
    <div class="cards-hub-container cards-hub-theory ti-ide-lesson-wide" style="max-width:1140px;margin:0 auto;width:100%;padding:0;box-sizing:border-box;">
      ${headerBarHTML}
      ${filterDrawerHTML}
      ${bodyHTML}
    </div>
  `;
}

function renderTechInterviewRoomHTML(){
  const ti = techInterviewState || loadTechInterviewState();
  const subView = (ti.subView === 'lesson' || ti.subView === 'cards' || ti.subView === 'tasks' || ti.subView === 'srs') ? ti.subView : 'path';

  if(subView === 'lesson'){
    return `<div class="ti-room-shell">${renderTechInterviewLessonHTML()}</div>`;
  }

  if(subView === 'cards'){
    return `<div class="ti-room-shell">${renderTechInterviewCardsHTML()}</div>`;
  }

  if(subView === 'tasks'){
    return `<div class="ti-room-shell">${renderTechInterviewTasksHTML()}</div>`;
  }

  if(subView === 'srs'){
    return `<div class="ti-room-shell">${renderTechInterviewSrsHTML()}</div>`;
  }

  return `<div class="ti-room-shell">${renderTechInterviewPathHTML()}</div>`;
}

function renderHrSprintRoomHTML(){
  const ti = (typeof techInterviewState !== 'undefined' && techInterviewState) ? techInterviewState : loadTechInterviewState();
  const activeMode = (ti && ti.activeMode === 'tech') ? 'tech' : 'hr';

  if(activeMode === 'tech'){
    return `
      <div class="hr-sprint-container">
        ${renderScreeningModeSwitcherHTML()}
        <div role="tabpanel" aria-labelledby="tab-mode-tech" tabindex="0">
          ${renderTechInterviewRoomHTML()}
        </div>
      </div>
    `;
  }

  mockInterviewState.hrSubTab = mockInterviewState.hrSubTab || 'path';
  if(['questions', 'pitch', 'offer', 'plan'].includes(mockInterviewState.hrSubTab)){
    mockInterviewState.hrRehearsalSubTab = mockInterviewState.hrSubTab === 'offer' ? 'plan' : mockInterviewState.hrSubTab;
    mockInterviewState.hrSubTab = 'rehearsal';
  }
  if(mockInterviewState.hrSubTab === 'star' || mockInterviewState.hrRehearsalSubTab === 'star'){
    mockInterviewState.hrRehearsalSubTab = 'questions';
    mockInterviewState.tab = 'star';
    return renderUnifiedStarSplitHTML();
  }
  mockInterviewState.hrRehearsalSubTab = mockInterviewState.hrRehearsalSubTab || 'questions';

  const ui = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {};
  mockInterviewState.hrTermFilter = mockInterviewState.hrTermFilter || 'all';
  mockInterviewState.hrTermIndex = mockInterviewState.hrTermIndex || 0;
  mockInterviewState.hrPitchText = mockInterviewState.hrPitchText || (state.hrPitchText || '');
  mockInterviewState.hrOfferLvl = mockInterviewState.hrOfferLvl || ui.defaultOfferLvl || 'junior';
  mockInterviewState.hrOfferSalary = getHrOfferSalary();
  state.hrKnownTerms = state.hrKnownTerms || {};
  state.hrReadNotes = state.hrReadNotes || {};
  state.hrSolvedTasks = state.hrSolvedTasks || {};

  let innerHTML = '';
  if(mockInterviewState.hrSubTab === 'path') {
    innerHTML = renderHrPathTabHTML();
  } else if(mockInterviewState.hrSubTab === 'notes') {
    innerHTML = renderHrNotesTabHTML();
  } else if(mockInterviewState.hrSubTab === 'terms') {
    innerHTML = renderHrTermsTabHTML();
  } else if(mockInterviewState.hrSubTab === 'tasks') {
    innerHTML = renderHrTasksTabHTML();
  } else if(mockInterviewState.hrSubTab === 'rehearsal') {
    let rehearsalContent = '';
    if(mockInterviewState.hrRehearsalSubTab === 'questions') {
      rehearsalContent = renderHrQuestionsTabHTML();
    } else if(mockInterviewState.hrRehearsalSubTab === 'pitch') {
      rehearsalContent = renderHrPitchTabHTML();
    } else {
      rehearsalContent = renderHrOfferTabHTML();
    }

    innerHTML = `
      <div class="hr-rehearsal-wrapper">
        <div class="mock-subtabs-bar" role="tablist" aria-label="Разделы репетиции HR" style="margin-bottom:16px;padding-bottom:10px;border-bottom:1px solid var(--line-soft);">
          <button type="button" class="mock-subtab-btn ${mockInterviewState.hrRehearsalSubTab==='questions'?'active':''}" data-hr-rehearsal-subtab="questions">
            <span>Вопросы</span>
            <span class="mock-subtab-badge">${HR_GENERAL_QUESTIONS.length}</span>
          </button>
          <button type="button" class="mock-subtab-btn ${mockInterviewState.hrRehearsalSubTab==='pitch'?'active':''}" data-hr-rehearsal-subtab="pitch">
            <span>Питч 120с</span>
          </button>
          <button type="button" class="mock-subtab-btn ${mockInterviewState.hrRehearsalSubTab==='plan'?'active':''}" data-hr-rehearsal-subtab="plan">
            <span>${escapeHtmlStr(ui.rehearsalPlanTabLabel || 'Оффер и вилка')}</span>
          </button>
        </div>
        ${rehearsalContent}
      </div>
    `;
  }

  const hrSubLabels = {
    notes: 'Конспекты',
    terms: 'Карточки',
    tasks: 'Задачи',
    rehearsal: 'Репетиция HR'
  };
  const hrSubNavHTML = (mockInterviewState.hrSubTab !== 'path' && mockInterviewState.hrSubTab !== 'notes') ? `
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:14px;">
      <button type="button" class="btn btn-ghost ti-touch-btn" data-hr-subtab="path" style="padding:6px 12px;border:1px solid var(--line);border-radius:10px;font-size:0.80rem;font-weight:600;">← К этапам</button>
      <span style="font-size:0.76rem;font-weight:700;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.04em;">${hrSubLabels[mockInterviewState.hrSubTab] || ''}</span>
    </div>
  ` : '';

  return `
    <div class="hr-sprint-container">
      ${renderScreeningModeSwitcherHTML()}
      <div role="tabpanel" aria-labelledby="tab-mode-hr" tabindex="0">
        ${hrSubNavHTML}
        ${innerHTML}
      </div>
    </div>
  `;
}

function renderHrPathTabHTML(){
  const stats = getHrOverallSprintStats();
  const { readMap, knownMap, solvedMap } = stats;

  let activeStageIdx = -1;
  HR_SCREENING_PATH.forEach((st, idx) => {
    const stNotesDone = st.noteIds.filter(id => readMap[id]).length;
    const stCards = getHrStageCards(st);
    const stCardsDone = stCards.filter(c => knownMap[c.id] === true).length;
    const stTasksDone = st.taskIds.filter(id => solvedMap[id]).length;
    const stTotal = st.noteIds.length + stCards.length + st.taskIds.length;
    const stDone = stNotesDone + stCardsDone + stTasksDone;
    const isStageDone = (stTotal > 0 && stDone === stTotal);
    if(!isStageDone && activeStageIdx === -1){
      activeStageIdx = idx;
    }
  });
  if(activeStageIdx === -1) activeStageIdx = Math.max(0, HR_SCREENING_PATH.length - 1);

  const chapters = HR_SCREENING_PATH.map((st, idx) => {
    const stNotesDone = st.noteIds.filter(id => readMap[id]).length;
    const stCards = getHrStageCards(st);
    const stCardsDone = stCards.filter(c => knownMap[c.id] === true).length;
    const stTasksDone = st.taskIds.filter(id => solvedMap[id]).length;
    const stTotal = st.noteIds.length + stCards.length + st.taskIds.length;
    const stDone = stNotesDone + stCardsDone + stTasksDone;
    const pct = stTotal > 0 ? Math.round((stDone / stTotal) * 100) : 0;
    const isDone = (stTotal > 0 && stDone === stTotal);
    const isActive = (idx === activeStageIdx && !isDone);

    const firstUnreadNote = st.noteIds.find(id => !readMap[id]) || st.noteIds[0];
    const firstUnsolvedTask = st.taskIds.find(id => !solvedMap[id]) || st.taskIds[0];
    const cardFilterKey = getHrStageFilterKey(st);

    const rows = [];
    let firstActivePicked = false;
    const pickActive = (doneFlag) => {
      if(isActive && !doneFlag && !firstActivePicked){
        firstActivePicked = true;
        return true;
      }
      return false;
    };

    const shortTopic = String(st.shortTitle || '').replace(/^\d+\.\s*/, '').trim();
    const cardTopic = String(st.cardLabel || '').replace(/\s*\(\d+\)\s*$/, '').trim();
    const taskTopicRaw = String(st.practiceLabel || '').replace(/^Задач[аи]:\s*/i, '').trim();
    const taskTopic = taskTopicRaw ? (taskTopicRaw.charAt(0).toUpperCase() + taskTopicRaw.slice(1)) : '';
    const noteCount = st.noteIds.length;
    const noteWord = (typeof pluralizeRu === 'function')
      ? pluralizeRu(noteCount, 'конспект', 'конспекта', 'конспектов')
      : (noteCount === 1 ? 'конспект' : 'конспекта');

    if(firstUnreadNote){
      const notesAllDone = stNotesDone === st.noteIds.length;
      const notesPct = notesAllDone ? 100 : (st.noteIds.length > 0 ? Math.round((stNotesDone / st.noteIds.length) * 100) : 0);
      const notesSub = notesAllDone
        ? `Прочитано · ${noteCount} ${noteWord}`
        : (shortTopic ? `${noteCount} ${noteWord} · ${shortTopic}` : `${noteCount} ${noteWord} по этапу`);
      const hrNotesPool = (typeof getHrNotesOrderedList === 'function') ? getHrNotesOrderedList() : (typeof HR_NOTES !== 'undefined' ? HR_NOTES : []);
      let nextHrNotePicked = false;
      const noteSubitems = st.noteIds.length >= 2 ? st.noteIds.map(nid => {
        const nObj = hrNotesPool.find(n => n.id === nid) || {};
        const nDone = !!readMap[nid];
        const isNextN = isActive && !nDone && !nextHrNotePicked;
        if(isNextN) nextHrNotePicked = true;
        return {
          title: String(nObj.title || nid).replace(/^\d+\.\s*/, '').trim(),
          status: nDone ? 'прочитан' : '',
          state: nDone ? 'done' : (isNextN ? 'next' : 'todo'),
          isExam: false,
          attrs: `data-hr-path-open-note="${nid}"`
        };
      }) : null;
      rows.push({
        title: noteCount === 1 ? 'Конспект этапа' : 'Конспекты этапа',
        subtitleHTML: escapeHtmlStr(notesSub),
        chipText: notesPct > 0 ? `${notesPct}%` : '',
        isDone: notesAllDone,
        isActive: pickActive(notesAllDone),
        hasPartial: stNotesDone > 0 && !notesAllDone,
        attrs: `data-hr-path-open-note="${firstUnreadNote}"`,
        subitems: noteSubitems
      });
    }
    if(stCards.length > 0){
      const cardsAllDone = stCardsDone === stCards.length;
      const cardsPct = cardsAllDone ? 100 : Math.round((stCardsDone / stCards.length) * 100);
      const cardsSub = cardsAllDone
        ? 'Все карточки пройдены'
        : (cardTopic || 'Ключевые вопросы и блиц');
      rows.push({
        title: 'Карточки этапа',
        subtitleHTML: escapeHtmlStr(cardsSub),
        chipText: cardsPct > 0 ? `${cardsPct}%` : '',
        isDone: cardsAllDone,
        isActive: pickActive(cardsAllDone),
        hasPartial: stCardsDone > 0 && !cardsAllDone,
        attrs: `data-hr-path-open-cards="${cardFilterKey}"`
      });
    }
    if(st.taskIds.length > 0){
      const tasksAllDone = stTasksDone === st.taskIds.length;
      const tasksPct = tasksAllDone ? 100 : Math.round((stTasksDone / st.taskIds.length) * 100);
      const tasksSub = tasksAllDone
        ? 'Все задачи решены'
        : (taskTopic || 'Задачи на закрепление');
      const hrTasksPool = (typeof HR_PRACTICE_TASKS !== 'undefined' && Array.isArray(HR_PRACTICE_TASKS)) ? HR_PRACTICE_TASKS : [];
      let nextHrTaskPicked = false;
      const taskSubitems = st.taskIds.length >= 2 ? st.taskIds.map(tid => {
        const tObj = hrTasksPool.find(t => t.id === tid) || {};
        const tDone = !!solvedMap[tid];
        const isNextT = isActive && !tDone && !nextHrTaskPicked;
        if(isNextT) nextHrTaskPicked = true;
        return {
          title: String(tObj.title || tid).replace(/^\d+\.\s*/, '').trim(),
          status: tDone ? 'решена' : '',
          state: tDone ? 'done' : (isNextT ? 'next' : 'todo'),
          isExam: false,
          attrs: `data-hr-path-open-task="${tid}"`
        };
      }) : null;
      rows.push({
        title: st.taskIds.length === 1 ? 'Задача этапа' : 'Задачи этапа',
        subtitleHTML: escapeHtmlStr(tasksSub),
        chipText: tasksPct > 0 ? `${tasksPct}%` : '',
        isDone: tasksAllDone,
        isActive: pickActive(tasksAllDone),
        hasPartial: stTasksDone > 0 && !tasksAllDone,
        attrs: `data-hr-path-open-task="${firstUnsolvedTask}"`,
        subitems: taskSubitems
      });
    } else if(st.practiceTab){
      const pracSub = st.practiceTab === 'pitch'
        ? 'Репетиция рассказа с таймером на 2 минуты'
        : (st.practiceTab === 'offer' ? 'Ориентир по вилке, вопросы команде и условия оффера' : 'Перейти к тренировке');
      rows.push({
        title: st.practiceLabel || 'Практика',
        subtitleHTML: escapeHtmlStr(pracSub),
        chipText: '',
        isDone: isDone,
        isActive: pickActive(isDone),
        hasPartial: false,
        attrs: `data-hr-subtab="${st.practiceTab}"`
      });
    }

    const doneStepsCount = isDone ? rows.length : rows.filter(r => r.isDone).length;

    return {
      stepNum: st.stepNum,
      duration: st.duration,
      title: st.title,
      subtitle: st.subtitle || '',
      pct,
      statText: `${doneStepsCount} из ${rows.length}`,
      isDone,
      isActive,
      goal: st.goal,
      rows
    };
  });

  const hrTotalCards = Array.isArray(HR_KEYWORD_CARDS) ? HR_KEYWORD_CARDS.length : 0;
  const hrDoneCards = Array.isArray(HR_KEYWORD_CARDS) ? HR_KEYWORD_CARDS.filter(c => knownMap[c.id] === true).length : 0;
  const hrTotalTasks = Array.isArray(HR_PRACTICE_TASKS) ? HR_PRACTICE_TASKS.length : 0;
  const hrDoneTasks = Array.isArray(HR_PRACTICE_TASKS) ? HR_PRACTICE_TASKS.filter(t => !!solvedMap[t.id]).length : 0;
  const hrBentoPairHTML = (typeof buildBentoTrainersCapsHTML === 'function')
    ? buildBentoTrainersCapsHTML({
        cardsAttr: 'data-hr-path-open-cards="all"',
        cardsMeta: hrDoneCards > 0 ? `${hrDoneCards}/${hrTotalCards}` : `${hrTotalCards}`,
        tasksAttr: 'data-hr-open-all-tasks="1"',
        tasksMeta: hrDoneTasks > 0 ? `${hrDoneTasks}/${hrTotalTasks}` : `${hrTotalTasks}`,
        ariaLabel: 'Свободные тренажёры HR-скрининга'
      }).pairHTML
    : '';

  return buildMockProPathHTML({
    topExtraHTML: hrBentoPairHTML,
    chapters
  });
}

function buildMockBeadsBarHTML(items, curIdx, maxWindow = 15, necklaceId = ''){
  const list = Array.isArray(items) ? items : [];
  let startIdx = 0;
  let endIdx = list.length;
  const isWindowed = (maxWindow > 0 && list.length > maxWindow);
  if(isWindowed){
    const half = Math.floor(maxWindow / 2);
    startIdx = Math.max(0, Math.min(list.length - maxWindow, curIdx - half));
    endIdx = Math.min(list.length, startIdx + maxWindow);
  }
  const beadsHTML = [];
  for(let idx = startIdx; idx < endIdx; idx++){
    const it = list[idx];
    const isAct = (typeof it.isActive === 'boolean') ? it.isActive : (idx === curIdx);
    let cls = 'dot-jewel' + (it.extraCls ? ' ' + it.extraCls : '');
    if(it.isDone) cls += ' done bead-done rating-easy';
    else cls += ' future bead-future';
    if(isAct) cls += ' active bead-active-leading';
    if(isWindowed && !isAct && ((idx === startIdx && startIdx > 0) || (idx === endIdx - 1 && endIdx < list.length))){
      cls += ' dot-jewel--edge';
    }
    beadsHTML.push(`<span class="${cls}" ${it.attrs || ''} role="button" tabindex="0" title="${escapeHtmlStr(it.title || ('Шаг ' + (idx + 1)))}"></span>`);
  }
  const idAttr = necklaceId ? ` id="${escapeHtmlStr(necklaceId)}"` : '';
  return `
    <div class="srs-deck-beads-bar srs-beads-pure-floating" style="display:flex;flex-direction:column;align-items:center;justify-content:center;margin:0 auto 14px;padding:0;background:transparent;border:none;box-shadow:none;width:100%;">
      <div${idAttr} class="srs-beads-necklace fc-beads-necklace" style="display:flex;align-items:center;justify-content:center;gap:8px;margin:0 auto;padding:2px 0;background:transparent;border:none;box-shadow:none;">
        ${beadsHTML.join('')}
      </div>
    </div>
  `;
}
if(typeof window !== 'undefined' && !window.__tiBeadsResizeBound && typeof window.addEventListener === 'function'){
  window.__tiBeadsResizeBound = true;
  let _lastTiMobBeads = window.innerWidth <= 640;
  window.addEventListener('resize', () => {
    const nowMob = window.innerWidth <= 640;
    if(nowMob !== _lastTiMobBeads){
      _lastTiMobBeads = nowMob;
      const isTiLesson = (typeof techInterviewState !== 'undefined' && techInterviewState && techInterviewState.activeMode === 'tech' && techInterviewState.subView === 'lesson');
      const isSkillLesson = Boolean(document.getElementById('radar-dots-necklace'));
      if((isTiLesson || isSkillLesson) && typeof render === 'function'){
        render();
      }
    }
  }, { passive: true });
}

function getHrNoteFinalActionMeta(curNote, orderedNotes, curIdx){
  const curStage = (typeof HR_SCREENING_PATH !== 'undefined') ? HR_SCREENING_PATH.find(st => st.noteIds && st.noteIds.includes(curNote.id)) : null;
  const isLastNoteInStage = Boolean(curStage && curStage.noteIds && curStage.noteIds[curStage.noteIds.length - 1] === curNote.id);
  const stCards = curStage ? getHrStageCards(curStage) : [];
  if(isLastNoteInStage && stCards.length > 0){
    return {
      attrName: 'data-hr-finish-to-cards',
      attrVal: getHrStageFilterKey(curStage),
      label: `К карточкам (${stCards.length})`
    };
  }
  if(curIdx < orderedNotes.length - 1){
    return {
      attrName: 'data-hr-next-note',
      attrVal: 'true',
      label: 'Следующий конспект'
    };
  }
  return {
    attrName: 'data-hr-finish-to-cards',
    attrVal: 'all',
    label: 'К карточкам'
  };
}

function renderHrNotesTabHTML(){
  const orderedNotes = (typeof getHrNotesOrderedList === 'function') ? getHrNotesOrderedList() : HR_NOTES;
  mockInterviewState.hrNoteId = mockInterviewState.hrNoteId || (orderedNotes[0] ? orderedNotes[0].id : 'hr-note-1');
  const curNote = orderedNotes.find(n => n.id === mockInterviewState.hrNoteId) || orderedNotes[0];
  const curIdx = Math.max(0, orderedNotes.findIndex(n => n.id === curNote.id));
  const readMap = state.hrReadNotes || {};
  const isCurRead = !!readMap[curNote.id];

  const rawNoteSections = (typeof resolveTechTheoryBeads === 'function')
    ? resolveTechTheoryBeads(curNote)
    : ((typeof resolveTechTheorySteps === 'function') ? resolveTechTheorySteps(curNote) : []);
  const noteSections = (Array.isArray(rawNoteSections) && rawNoteSections.length > 0)
    ? rawNoteSections
    : [{ title: curNote.title, html: '' }];

  state.hrNoteSectionPos = (state.hrNoteSectionPos && typeof state.hrNoteSectionPos === 'object') ? state.hrNoteSectionPos : {};
  state.hrReadNoteSections = (state.hrReadNoteSections && typeof state.hrReadNoteSections === 'object') ? state.hrReadNoteSections : {};
  const savedSec = Number(state.hrNoteSectionPos[curNote.id]);
  let curSecIdx = Number.isFinite(savedSec) ? savedSec : 0;
  curSecIdx = Math.min(Math.max(0, curSecIdx), noteSections.length - 1);
  state.hrNoteSectionPos[curNote.id] = curSecIdx;

  const secMeta = (typeof getTechTheorySectionChunks === 'function')
    ? getTechTheorySectionChunks(noteSections[curSecIdx], curNote.title)
    : { title: (noteSections[curSecIdx] && noteSections[curSecIdx].title) || curNote.title, chunks: [(noteSections[curSecIdx] && noteSections[curSecIdx].html) || ''] };
  const sectionChunks = secMeta.chunks;
  const totalChunks = Math.max(1, sectionChunks.length);
  state.hrNoteChunkPos = (state.hrNoteChunkPos && typeof state.hrNoteChunkPos === 'object') ? state.hrNoteChunkPos : {};
  const savedChunk = Number(state.hrNoteChunkPos[curNote.id]);
  let curChunkIdx = Number.isFinite(savedChunk) ? savedChunk : 0;
  curChunkIdx = Math.min(Math.max(0, curChunkIdx), totalChunks - 1);
  state.hrNoteChunkPos[curNote.id] = curChunkIdx;
  const hasMoreChunks = (curChunkIdx + 1 < totalChunks);
  const hasMoreSections = (curSecIdx + 1 < noteSections.length);

  const curStage = (typeof HR_SCREENING_PATH !== 'undefined')
    ? HR_SCREENING_PATH.find(st => Array.isArray(st.noteIds) && st.noteIds.includes(curNote.id))
    : null;
  const beadsHTML = buildMockBeadsBarHTML(
    noteSections.map((secObj, secIdx) => {
      const cleanSecTitle = String((secObj && secObj.title) || curNote.title || ('Раздел ' + (secIdx + 1)))
        .replace(/^К-\d+\s*[:·•\-]\s*/i, '')
        .replace(/^\d+[\.\)\s\-·•]+\s*/, '')
        .replace(/`/g, '')
        .trim() || ('Раздел ' + (secIdx + 1));
      return {
        isDone: isCurRead || Boolean(state.hrReadNoteSections[`${curNote.id}:${secIdx}`]),
        title: `${secIdx + 1}. ${cleanSecTitle}`,
        attrs: `data-hr-note-section-idx="${secIdx}"`
      };
    }),
    curSecIdx,
    0
  );

  const finalMeta = getHrNoteFinalActionMeta(curNote, orderedNotes, curIdx);
  const dockCtaAttr = hasMoreChunks
    ? 'data-hr-note-chunk-more="1"'
    : (hasMoreSections ? `data-hr-note-next-section="${curSecIdx + 1}"` : `${finalMeta.attrName}="${escapeHtmlStr(finalMeta.attrVal)}"`);
  const dockCtaLabel = hasMoreChunks
    ? 'Дальше'
    : (hasMoreSections ? 'Следующий раздел' : finalMeta.label);
  const nextActionHTML = `<button type="button" id="hr-note-dock-cta" class="btn-glass-emerald btn-cta-dominant btn-sprint-cta btn-dock-cta-single" style="height:48px;border-radius:10px;font-size:0.96rem;font-weight:700;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;width:100%;letter-spacing:0.01em;" ${dockCtaAttr}><span>${escapeHtmlStr(dockCtaLabel)}</span></button>`;

  const hrQuantaRowHTML = (typeof buildNoteParagraphBeadsRowHTML === 'function')
    ? buildNoteParagraphBeadsRowHTML({
        id: 'hr-note-quanta-beads',
        items: noteSections,
        currentIdx: curSecIdx,
        jumpAttr: 'data-hr-note-next-section',
        isDoneAt: i => Boolean(isCurRead || state.hrReadNoteSections[`${curNote.id}:${i}`] || i < curSecIdx)
      })
    : '';

  const isLightHr = isLightThemeActive();
  const hrReadCount = orderedNotes.filter(n => !!readMap[n.id]).length;
  const hrProgPct = orderedNotes.length > 0 ? Math.min(100, Math.round((hrReadCount / orderedNotes.length) * 100)) : 0;
  const hrBarBg = isLightHr
    ? 'linear-gradient(90deg, #be123c 0%, #d97706 42%, #7c3aed 82%, #6d28d9 100%)'
    : 'linear-gradient(90deg, #e11d48 0%, #f43f5e 28%, #10b981 72%, #34d399 90%, #a7f3d0 100%)';

  const pathBaseSync = (!isCurRead && curSecIdx === 0 && typeof isTechTheoryBaseReadOnPath === 'function')
    ? isTechTheoryBaseReadOnPath(curNote)
    : { allRead: false, doneCount: 0, totalCount: 0 };
  const pathBaseBannerHTML = pathBaseSync.allRead
    ? `<div style="display:inline-flex;align-items:center;gap:6px;padding:4px 10px;margin:0 0 10px 0;border-radius:999px;background:${isLightHr ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.06)'};border:1px solid ${isLightHr ? 'rgba(15,23,42,0.12)' : 'rgba(255,255,255,0.12)'};color:var(--ink-soft);font-size:0.74rem;font-weight:600;">✓ База пройдена на Пути · адаптировано под скрининг</div>`
    : '';

  const displayHeading = secMeta.title || curNote.title;
  const feedChunksHTML = sectionChunks.slice(0, curChunkIdx + 1).map((chHtml, ci) => `
    <div class="feed-chunk ${ci < curChunkIdx ? 'feed-chunk-prev' : 'feed-chunk-new'} lesson-theory" data-chunk-idx="${ci}" style="overflow:visible;">${chHtml || ''}</div>
  `).join('');

  const hrNoteHeaderHTML = `
    <header class="srs-unified-header-bar" style="position:relative;display:flex;justify-content:space-between;align-items:center;height:30px;min-height:30px;gap:12px;margin-bottom:20px;padding:0 2px;background:transparent !important;border:none !important;box-shadow:none !important;box-sizing:border-box;">
      <div class="srs-header-title-wrap" style="min-width:0;flex:1;display:flex;align-items:center;gap:10px;height:30px;justify-content:flex-start;">
        <span class="srs-header-mode-title" style="display:inline-flex;align-items:center;gap:8px;font-size:0.76rem;font-weight:700;color:var(--ink-soft);letter-spacing:0.04em;text-transform:uppercase;box-sizing:border-box;">
          <span class="srs-live-status-dot"></span>
          <span class="srs-header-mode-label">Конспект HR-скрининга</span>
        </span>
      </div>
      <div class="srs-header-right-cluster" style="display:flex;align-items:center;gap:6px;height:30px;flex-shrink:0;">
        <button type="button" class="srs-header-close-btn" data-hr-subtab="path" style="width:30px;height:30px;min-width:30px;min-height:30px;padding:0;border-radius:50%;background:${isLightHr ? 'rgba(15,23,42,0.05)' : 'rgba(255,255,255,0.05)'};border:1px solid ${isLightHr ? 'rgba(15,23,42,0.14)' : 'rgba(255,255,255,0.12)'};color:var(--ink-muted);display:inline-flex;align-items:center;justify-content:center;font-size:0.78rem;cursor:pointer;box-sizing:border-box;" title="Закрыть (К этапам HR-скрининга)" aria-label="Закрыть">✕</button>
      </div>
      <div class="srs-header-progress-track" style="container-type:inline-size;position:absolute;bottom:-12px;left:0;right:0;height:4px;background:${isLightHr ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.06)'};border:none;border-radius:99px;overflow:visible;margin:0;padding:0;z-index:2;" title="Прочитано конспектов: ${hrReadCount} из ${orderedNotes.length} (${hrProgPct}%)">
        <div class="srs-header-progress-glow" style="position:absolute;top:-1px;left:0;height:calc(100% + 2px);width:${hrProgPct}%;background:${hrBarBg};background-size:100cqw 100%;background-position:left top;border-radius:99px;pointer-events:none;"></div>
        <div class="srs-header-progress-fill-echelon" style="position:relative;width:${hrProgPct}%;height:100%;border-radius:99px;background:${hrBarBg};background-size:100cqw 100%;background-position:left top;transition:width 0.35s ease;"></div>
      </div>
    </header>
  `;
  const hrNoteShieldSvg = '<svg class="srs-echelon-shield-svg" width="11" height="13" viewBox="2.5 0.5 19 23" fill="currentColor" fill-opacity="0.14" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>';
  return `
    <div class="container srs-notes-container" style="max-width:760px;margin:0 auto;width:100%;padding:0;box-sizing:border-box;">
      ${hrNoteHeaderHTML}
      ${beadsHTML}
      <main class="srs-card-stage" style="margin-top:0;perspective:none;margin-bottom:0;width:100%;max-width:760px;margin-left:auto;margin-right:auto;">
        <div class="srs-note-card">
          <div class="srs-note-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;padding-bottom:0;border-bottom:none;width:100%;box-sizing:border-box;">
            <nav class="srs-note-breadcrumbs" aria-label="Путь конспекта" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;min-width:0;flex:1 1 auto;font-size:0.78rem;line-height:1.4;margin:0;padding:0;">
              <button type="button" class="srs-breadcrumb-track" data-hr-subtab="path" title="К этапам HR-скрининга" style="display:inline-flex;align-items:center;gap:6px;color:var(--ink);font-weight:700;white-space:nowrap;">${hrNoteShieldSvg}<span>${curStage ? `Этап ${curStage.stepNum}` : 'HR-скрининг'}</span></button>
              <span class="srs-breadcrumb-sep">/</span>
              <span class="srs-breadcrumb-topic" style="color:var(--ink-soft);font-weight:600;">${escapeHtmlStr(curNote.title)}</span>
            </nav>
            <div class="srs-top-right-group" style="display:inline-flex;align-items:center;gap:8px;flex-shrink:0;">
              <button type="button" class="btn btn-ghost srs-return-to-card-btn ${isCurRead?'is-read':''}" data-hr-toggle-note-done="${curNote.id}" style="display:inline-flex;align-items:center;gap:5px;height:26px;padding:0 9px;border-radius:8px;background:${isCurRead ? (isLightHr ? 'rgba(124,58,237,0.14)' : 'rgba(16,185,129,0.16)') : 'transparent'};border:1px solid ${isCurRead ? (isLightHr ? 'rgba(124,58,237,0.40)' : 'rgba(16,185,129,0.40)') : 'var(--line)'};color:${isCurRead ? 'var(--emerald)' : 'var(--ink-muted)'};font-size:0.72rem;font-weight:700;cursor:pointer;white-space:nowrap;">${isCurRead ? '✓ Изучено' : 'Отметить'}</button>
            </div>
          </div>
          ${pathBaseBannerHTML}
          <h2 class="srs-note-step-title" style="margin:6px 0 14px 0;">${typeof formatRichInlineText === 'function' ? formatRichInlineText(displayHeading) : escapeHtmlStr(displayHeading)}</h2>
          <div class="note-canvas-body" style="color:var(--ink);font-size:0.96rem;line-height:1.72;">
            ${curSecIdx === 0 && curNote.summary ? `<div class="hr-note-lead-card"><p class="hr-note-lead-text">${escapeHtmlStr(curNote.summary)}</p></div>` : ''}
            <div class="scroll-feed feed-container" id="hr-note-feed" style="min-height:auto;display:flex;flex-direction:column;justify-content:flex-start;gap:12px;overflow:visible;font-size:0.96rem;line-height:1.68;color:var(--ink-soft);">
              ${feedChunksHTML}
            </div>
          </div>
        </div>
      </main>
      <footer class="srs-action-dock note-action-dock srs-action-dock-container srs-note-fixed-dock">
        <div class="srs-dock-action-wrapper" style="display:flex;flex-direction:column;align-items:center;width:100%;max-width:520px;margin:0 auto;">
          ${hrQuantaRowHTML}
          ${nextActionHTML}
        </div>
      </footer>
    </div>
  `;
}

function renderHrTasksTabHTML(){
  mockInterviewState.hrTaskId = mockInterviewState.hrTaskId || 'hr-task-1';
  mockInterviewState.hrTaskDrafts = mockInterviewState.hrTaskDrafts || {};
  mockInterviewState.hrTaskRunStatus = mockInterviewState.hrTaskRunStatus || null;
  mockInterviewState.hrTaskRunOutput = mockInterviewState.hrTaskRunOutput || '';
  mockInterviewState.hrTaskHintLevel = mockInterviewState.hrTaskHintLevel || 0;

  const curTask = HR_PRACTICE_TASKS.find(t => t.id === mockInterviewState.hrTaskId) || HR_PRACTICE_TASKS[0];
  const draftCode = (mockInterviewState.hrTaskDrafts[curTask.id] !== undefined)
    ? mockInterviewState.hrTaskDrafts[curTask.id]
    : curTask.initialCode;
  const solvedMap = state.hrSolvedTasks || {};

  const tasksNavHTML = HR_PRACTICE_TASKS.map((t, idx) => {
    const isAct = (t.id === curTask.id);
    const isSolved = !!solvedMap[t.id];
    return `
      <button type="button" class="mock-subtab-btn ${isAct?'active':''}" data-hr-task-select="${t.id}">
        <span style="font-family:var(--font-m);font-size:0.72rem;">${isSolved ? '✓' : (idx + 1)}</span>
        <span>${escapeHtmlStr(t.title)}</span>
      </button>
    `;
  }).join('');

  const hrPassNextBtnHTML = (function(){
    const curStage = (typeof HR_SCREENING_PATH !== 'undefined') ? HR_SCREENING_PATH.find(st => st.taskIds && st.taskIds.includes(curTask.id)) : null;
    if(curStage && curStage.taskIds){
      const tIdx = curStage.taskIds.indexOf(curTask.id);
      if(tIdx < curStage.taskIds.length - 1){
        const nextTid = curStage.taskIds[tIdx + 1];
        return `<div style="margin-top:10px;"><button type="button" class="btn btn-primary dominant-btn" data-hr-task-select="${nextTid}" style="padding:9px 18px;font-weight:700;border-radius:10px;">Следующая задача (${tIdx + 2}/${curStage.taskIds.length})</button></div>`;
      }
      return `<div style="margin-top:10px;"><button type="button" class="btn btn-primary dominant-btn" data-hr-subtab="${curStage.practiceTab || 'path'}" style="padding:9px 18px;font-weight:700;border-radius:10px;">${curStage.practiceTab === 'offer' ? 'Задачи решены · К условиям оффера' : (curStage.practiceTab === 'pitch' ? 'Задачи решены · К питчу' : 'Задачи этапа решены · На Путь')}</button></div>`;
    }
    return '';
  })();

  const hrPassExtraHTML = `
    <div style="margin-top:8px;padding-top:8px;border-top:1px solid var(--line-soft);">
      <div style="color:${isLightThemeActive() ? '#5b21b6' : '#34d399'};font-size:0.74rem;font-weight:700;text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px;">Разбор эталонного решения</div>
      <pre style="margin:4px 0 6px 0;padding:8px 10px;background:var(--velvet-tray);border:1px solid var(--velvet-border);border-radius:8px;font-family:var(--font-m);font-size:0.78rem;color:var(--ink);white-space:pre-wrap;">${escapeHtmlStr(curTask.solution)}</pre>
      <div style="font-size:0.76rem;color:var(--ink-soft);line-height:1.45;"><b>Сложность:</b> ${escapeHtmlStr(curTask.complexity || 'Время: O(N), Память: O(N)')}</div>
      ${hrPassNextBtnHTML}
    </div>
  `;

  const hrDrawerHTML = buildZenTerminalDrawerHTML({
    runStatus: mockInterviewState.hrTaskRunStatus,
    runOutput: mockInterviewState.hrTaskRunOutput,
    drawerTab: mockInterviewState.hrDrawerTab || 'tests',
    drawerCollapsed: mockInterviewState.hrDrawerCollapsed,
    tabAttr: 'data-hr-drawer-tab',
    toggleAttr: 'data-hr-drawer-toggle="1"',
    dataAttr: 'data-hr-drawer="1"',
    passSubtitle: 'Задача решена по стандартам скрининга.',
    passExtraHTML: hrPassExtraHTML
  });

  const taskHints = (curTask.hints && curTask.hints.length)
    ? curTask.hints
    : [curTask.hint || 'Внимательно проверьте входные данные и ожидаемый результат.'];
  const hintLevel = Math.min(mockInterviewState.hrTaskHintLevel || 0, taskHints.length);

  const hintsHTML = buildSocraticHintsListHTML(taskHints, hintLevel, {
    mode: 'count',
    formatFn: hText => formatTaskRichHTML(hText, { inline: true })
  });

  const isFreeAllTasksMode = !!mockInterviewState.hrTasksAllMode;
  const curTaskStage = (!isFreeAllTasksMode && typeof HR_SCREENING_PATH !== 'undefined')
    ? HR_SCREENING_PATH.find(st => Array.isArray(st.taskIds) && st.taskIds.includes(curTask.id))
    : null;
  const stageTasks = (curTaskStage && Array.isArray(curTaskStage.taskIds) && curTaskStage.taskIds.length)
    ? curTaskStage.taskIds.map(tid => HR_PRACTICE_TASKS.find(t => t.id === tid)).filter(Boolean)
    : HR_PRACTICE_TASKS;
  const curTaskIdx = Math.max(0, stageTasks.findIndex(t => t.id === curTask.id));
  const prevTask = curTaskIdx > 0 ? stageTasks[curTaskIdx - 1] : curTask;
  const nextTask = curTaskIdx < stageTasks.length - 1 ? stageTasks[curTaskIdx + 1] : curTask;
  const isCurSolved = !!solvedMap[curTask.id];

  const taskBeadsHTML = buildMockBeadsBarHTML(
    stageTasks.map((t, idx) => ({
      isDone: !!solvedMap[t.id],
      title: `${idx + 1}. ${t.title}`,
      attrs: `data-hr-task-select="${t.id}"`
    })),
    curTaskIdx,
    0
  );

  const hrBreadcrumbsHTML = `
    <nav class="srs-note-breadcrumbs" aria-label="Путь задачи" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;font-size:0.78rem;line-height:1.4;margin:0 0 10px 0;padding:0;">
      <button type="button" class="srs-breadcrumb-track" data-hr-subtab="path" title="К этапам HR-скрининга" style="color:var(--ink);font-weight:700;white-space:nowrap;">${curTaskStage ? `Этап ${curTaskStage.stepNum}` : 'HR-скрининг'}</button>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-topic" style="color:var(--ink-soft);font-weight:600;white-space:nowrap;">Задача ${curTaskIdx + 1} из ${stageTasks.length}</span>
      <span class="srs-breadcrumb-sep">/</span>
      <span class="srs-breadcrumb-skill" style="color:var(--emerald);font-weight:700;white-space:nowrap;">${escapeHtmlStr(curTask.topic)}</span>
    </nav>
  `;

  const hrLeftExtraHTML = `
    ${curTask.vocalPlan ? `
      <details style="border:1px solid var(--velvet-border);border-radius:10px;padding:9px 12px;margin-top:12px;background:var(--velvet-tray);">
        <summary style="cursor:pointer;font-size:0.80rem;font-weight:600;color:var(--ink-soft);list-style:none;display:flex;justify-content:space-between;align-items:center;">
          <span>Что проговорить вслух интервьюеру</span>
          <span style="font-size:0.72rem;color:var(--ink-muted);">Раскрыть ▾</span>
        </summary>
        <div style="font-size:0.84rem;color:var(--ink);margin-top:8px;line-height:1.5;">${formatTaskRichHTML(curTask.vocalPlan, { inline: true })}</div>
      </details>
    ` : ''}
    ${hintLevel > 0 ? `
      <div style="margin-top:8px;">
        <button type="button" class="btn btn-ghost" data-hr-task-reset-hints="true" style="padding:5px 11px;font-size:0.76rem;border:1px solid var(--line);color:var(--ink-muted);border-radius:8px;">
          ↺ Скрыть подсказки
        </button>
      </div>
    ` : ''}
  `;

  const hasNextHrTask = (curTaskIdx < stageTasks.length - 1);

  return `
    <div style="width:100%;max-width:1180px;margin:0 auto;box-sizing:border-box;">
      ${taskBeadsHTML}
      ${buildCanonicalIdeSplitHTML({
        breadcrumbsHTML: hrBreadcrumbsHTML,
        isSolved: isCurSolved,
        title: curTask.title,
        socraticHints: taskHints,
        hintLevel: hintLevel,
        hintAttr: 'data-hr-task-next-hint="true"',
        descHTML: formatTaskRichHTML(curTask.desc),
        examplesHTML: buildCanonicalExamplesHTML(curTask, curTask.desc),
        leftExtraHTML: hrLeftExtraHTML,
        hintsHTML: hintsHTML,
        editorId: 'hr-task-editor',
        codeDraft: draftCode,
        minHeight: 270,
        resetAttr: `data-hr-task-reset="${curTask.id}"`,
        drawerHTML: hrDrawerHTML,
        isPassed: (mockInterviewState.hrTaskRunStatus === 'pass' || isCurSolved),
        runAttr: `data-hr-task-run="${curTask.id}"`,
        runStatus: mockInterviewState.hrTaskRunStatus,
        nextAttr: hasNextHrTask ? `data-hr-task-select="${nextTask.id}"` : '',
        nextLabel: hasNextHrTask ? 'Следующая задача' : ''
      })}
    </div>
  `;
}

function renderHrQuestionsTabHTML(){
  mockInterviewState.hrQIndex = mockInterviewState.hrQIndex || 0;
  mockInterviewState.hrQShowIdeal = !!mockInterviewState.hrQShowIdeal;
  state.hrQDrafts = state.hrQDrafts || {};
  const qList = HR_GENERAL_QUESTIONS;
  let curIdx = mockInterviewState.hrQIndex || 0;
  if(curIdx >= qList.length) curIdx = 0;
  mockInterviewState.hrQIndex = curIdx;
  const curQ = qList[curIdx] || qList[0];
  const myDraft = state.hrQDrafts[curQ.id] || '';
  const stepperHTML = (typeof buildUnifiedMicroStepperHTML === 'function')
    ? buildUnifiedMicroStepperHTML(curIdx, qList.length, 'Вопрос', 'data-hr-q-select')
    : `<span class="unified-stepper-label">Вопрос ${curIdx + 1} из ${qList.length}</span>`;

  const beadsHTML = buildMockBeadsBarHTML(
    qList.map((q, idx) => ({
      isDone: (state.hrQDrafts[q.id] || '').trim().length > 0,
      title: `${idx + 1}. ${q.title}`,
      attrs: `data-hr-q-select="${idx}"`
    })),
    curIdx,
    0
  );

  return `
    <div class="container srs-notes-container" style="max-width:760px;margin:0 auto;width:100%;padding:0;box-sizing:border-box;">
      ${beadsHTML}
      <main class="srs-card-stage" style="margin-top:0;perspective:none;margin-bottom:0;width:100%;max-width:760px;margin-left:auto;margin-right:auto;">
        <div class="srs-note-card">
          <div class="srs-note-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;padding-bottom:0;border-bottom:none;width:100%;box-sizing:border-box;">
            <nav class="srs-note-breadcrumbs" aria-label="Путь вопросов HR" style="display:flex;align-items:center;flex-wrap:wrap;gap:4px 6px;min-width:0;flex:1 1 auto;font-size:0.78rem;line-height:1.4;margin:0;padding:0;">
              <button type="button" class="srs-breadcrumb-track" data-hr-subtab="path" title="К этапам HR-скрининга" style="color:var(--ink);font-weight:700;white-space:nowrap;">HR-скрининг</button>
              <span class="srs-breadcrumb-sep" style="opacity:0.35;">/</span>
              <span class="srs-breadcrumb-topic" style="color:var(--ink-soft);font-weight:600;white-space:nowrap;">Вопрос ${curIdx + 1} из ${qList.length}</span>
              <span class="srs-breadcrumb-sep" style="opacity:0.35;">/</span>
              <span class="srs-breadcrumb-skill" style="color:var(--emerald);font-weight:700;white-space:nowrap;">⏱ ${escapeHtmlStr(curQ.timing || '')}</span>
            </nav>
          </div>
          <h2 class="srs-note-step-title" style="margin:6px 0 14px 0;">${escapeHtmlStr(curQ.title)}</h2>
          <div class="note-canvas-body">
            <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;margin-bottom:14px;">
              <div class="hr-criteria-box">
                <b style="color:var(--emerald);display:block;margin-bottom:4px;">Что ищет рекрутер</b>
                ${escapeHtmlStr(curQ.whatHrWants)}
              </div>
              <div class="hr-redflag-box">
                <b style="color:#fda4af;display:block;margin-bottom:4px;">Красные флаги</b>
                ${escapeHtmlStr(curQ.redFlags)}
              </div>
            </div>
            <div style="margin-bottom:12px;">
              <label style="font-size:0.80rem;font-weight:700;color:var(--ink-muted);display:block;margin-bottom:6px;">Ваш ответ своими словами (автосохранение):</label>
              <textarea id="hr-q-editor" class="code-editor" data-q-id="${curQ.id}" style="width:100%;box-sizing:border-box;min-height:92px;font-family:var(--font-b);font-size:0.9rem;line-height:1.6;padding:12px;border-radius:14px;"
                placeholder="Напишите ключевые тезисы вашего ответа на этот вопрос...">${escapeHtmlStr(myDraft)}</textarea>
            </div>
            <div style="margin-bottom:12px;">
              <button type="button" class="btn btn-ghost" data-hr-q-toggle-ideal="true" style="padding:7px 16px;font-size:0.82rem;border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.40)' : 'rgba(16,185,129,0.42)'};color:var(--emerald);font-weight:700;border-radius:12px;">
                ${mockInterviewState.hrQShowIdeal ? 'Скрыть эталонный ответ' : 'Показать эталонный ответ'}
              </button>
            </div>
            ${mockInterviewState.hrQShowIdeal ? `
              <div class="hr-ideal-answer-box">
                <b style="color:var(--emerald);display:block;margin-bottom:6px;font-size:0.82rem;text-transform:uppercase;letter-spacing:0.04em;">✓ Эталонный ответ:</b>
                ${escapeHtmlStr(curQ.ideal)}
              </div>
            ` : ''}
          </div>
          <div class="hr-note-action-dock">
            <div class="hr-dock-left">
              <button type="button" class="btn btn-ghost hr-dock-back-btn" data-hr-q-prev="true" ${curIdx===0?'disabled':''}>← Назад</button>
            </div>
            <div class="hr-dock-center">${stepperHTML}</div>
            <div class="hr-dock-right">
              <button type="button" class="btn btn-primary dominant-btn hr-dock-dominant-btn" data-hr-q-next="true" ${curIdx===qList.length-1?'disabled':''}>Следующий ➔</button>
            </div>
          </div>
        </div>
      </main>
    </div>
  `;
}

function renderHrPitchTabHTML(){
  const ringCircum = 2 * Math.PI * 46;
  const totalSec = 120;
  const secLeft = mockInterviewState.pitchSecondsLeft !== undefined ? mockInterviewState.pitchSecondsLeft : totalSec;
  const ringOffset = (ringCircum * (1 - (secLeft / totalSec))).toFixed(1);
  const isWarn = secLeft <= 40;
  const isDang = secLeft <= 15;
  const ringColor = isDang ? 'var(--danger)' : isWarn ? '#f59e0b' : 'var(--emerald)';

  const currentPhase = secLeft > 100 ? 1 : secLeft > 60 ? 2 : secLeft > 30 ? 3 : 4;

  const userText = mockInterviewState.hrPitchText || '';
  const wordCount = userText.trim().length ? userText.trim().split(/\s+/).length : 0;
  const estSeconds = Math.round((wordCount / 120) * 60);

  const getStepClass = (stepNum) => {
    if(stepNum < currentPhase) return 'teleprompter-step done';
    if(stepNum === currentPhase) return 'teleprompter-step current';
    return 'teleprompter-step';
  };

  return `
    <div class="mock-flat-split" style="grid-template-columns:280px minmax(0,1fr);">
      <aside class="mock-split-rail mock-split-rail--keep-mobile" style="gap:10px;padding-right:16px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <div>
            <div style="font-size:0.96rem;font-weight:800;color:var(--ink);">⏱ Elevator Pitch</div>
            <div style="font-size:0.74rem;color:var(--ink-muted);">Норматив: 90–120с</div>
          </div>
          <div style="display:inline-flex;align-items:center;gap:6px;">
            <button type="button" class="btn btn-primary dominant-btn" data-star-pitch-toggle style="padding:6px 12px;font-size:0.78rem;font-weight:700;border-radius:10px;">
              ${mockInterviewState.pitchRunning ? '⏸ Пауза' : '▶ Старт'}
            </button>
            <button type="button" class="btn btn-ghost" data-star-pitch-reset title="Сбросить таймер" style="padding:6px 9px;font-size:0.78rem;border:1px solid var(--line);border-radius:10px;">↺</button>
          </div>
        </div>

        <div style="display:flex;align-items:center;justify-content:center;padding:6px 0;">
          <div style="position:relative;width:104px;height:104px;display:flex;align-items:center;justify-content:center;">
            <svg width="104" height="104" viewBox="0 0 110 110" style="transform:rotate(-90deg);">
              <circle cx="55" cy="55" r="46" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="6" />
              <circle id="star-pitch-ring" cx="55" cy="55" r="46" fill="none" stroke="${ringColor}" stroke-width="6"
                stroke-dasharray="${ringCircum}" stroke-dashoffset="${ringOffset}" stroke-linecap="round"
                style="transition:stroke-dashoffset 0.8s ease, stroke 0.3s ease;" />
            </svg>
            <div id="star-pitch-display" style="position:absolute;font-family:var(--font-m);font-size:1.4rem;font-weight:800;color:${ringColor};">
              ${formatPomo(secLeft)}
            </div>
          </div>
        </div>

        <div class="mock-glass-box" style="display:flex;align-items:center;justify-content:space-between;padding:8px 10px;">
          <span style="font-size:0.75rem;color:var(--ink-muted);">Форма речи:</span>
          <div style="display:flex;gap:5px;">
            <button type="button" class="btn btn-ghost" data-hr-pitch-persona="fem" style="padding:3px 9px;font-size:0.74rem;border-radius:8px;border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.35)' : 'rgba(16,185,129,0.35)'};color:var(--emerald);">👩 Она</button>
            <button type="button" class="btn btn-ghost" data-hr-pitch-persona="masc" style="padding:3px 9px;font-size:0.74rem;border-radius:8px;border:1px solid var(--line);color:var(--ink-muted);">👨 Он</button>
          </div>
        </div>

        <div style="display:flex;flex-direction:column;gap:6px;">
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span style="font-size:0.72rem;font-weight:800;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.04em;">Суфлёр 4 фаз</span>
            <button type="button" class="btn btn-ghost" data-hr-filter-pitch="true" style="padding:2px 7px;font-size:0.70rem;border-radius:6px;border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.32)' : 'rgba(16,185,129,0.3)'};color:var(--emerald);">🗂️ Карточки ➔</button>
          </div>
          <div class="${getStepClass(1)}"><span class="step-time">00–20с</span> <b>Кто вы:</b> Python/FastAPI бэкенд</div>
          <div class="${getStepClass(2)}"><span class="step-time">20–60с</span> <b>Проект:</b> REST API, БД, JWT</div>
          <div class="${getStepClass(3)}"><span class="step-time">60–90с</span> <b>Факты:</b> Redis, Docker, pytest</div>
          <div class="${getStepClass(4)}"><span class="step-time">90–120с</span> <b>Финал:</b> интерес к задачам</div>
        </div>
      </aside>

      <div class="mock-split-main" style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <div>
            <h3 style="margin:0;font-size:1.15rem;font-weight:800;color:var(--ink);">📝 Черновик самопрезентации</h3>
            <div style="font-size:0.76rem;color:var(--ink-muted);">Автосохранение при наборе текста</div>
          </div>
          <div id="hr-pitch-stats" style="font-size:0.80rem;color:var(--ink-muted);">
            <span>Слов: <b style="color:var(--ink);">${wordCount}</b></span> · <span>~<b style="color:var(--ink);">${estSeconds}</b> сек</span>
          </div>
        </div>

        <textarea id="hr-pitch-editor" class="code-editor" style="min-height:200px;resize:vertical;font-family:var(--font-b);font-size:0.9rem;line-height:1.62;padding:13px;border-radius:14px;"
          placeholder="Напишите ваш рассказ: Кто вы ➔ Стек и проект ➔ Факты ➔ Почему эта вакансия...">${escapeHtmlStr(userText)}</textarea>

        <div class="mock-glass-box mock-glass-box--emerald">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;gap:8px;flex-wrap:wrap;">
            <span style="font-size:0.78rem;font-weight:800;color:var(--emerald);text-transform:uppercase;letter-spacing:0.04em;">⭐ Эталонный питч</span>
            <button type="button" class="btn btn-ghost" data-paste-pitch-template="true" style="padding:3px 10px;font-size:0.74rem;border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.35)' : 'rgba(16,185,129,0.35)'};color:var(--emerald);border-radius:8px;">Скопировать в блокнот 📋</button>
          </div>
          <div style="font-size:0.84rem;line-height:1.58;color:var(--ink);">
            ${escapeHtmlStr(getHrPitchTemplate(false)).replace(/\n\n/g, '<br><br>')}
          </div>
        </div>

        <div class="mock-glass-box" style="font-size:0.80rem;">
          <b style="color:var(--ink);display:block;margin-bottom:4px;">💡 Чек-лист перед звонком:</b>
          <div>✓ Стек: Python 3.11+, FastAPI, PostgreSQL, SQLAlchemy, Docker, pytest, Git.</div>
          <div>✓ Реальный сервис и ваша личная роль в нём без пустых клише.</div>
        </div>
      </div>
    </div>
  `;
}

function getHrTermPoolCards(forceReshuffle){
  const filter = mockInterviewState.hrTermFilter || 'all';
  const allCards = HR_KEYWORD_CARDS || [];
  const knownMap = state.hrKnownTerms || {};
  const ratingsMap = state.hrTermRatings || {};
  const weakCards = allCards.filter(c => knownMap[c.id] === false || (ratingsMap[c.id] && ratingsMap[c.id] <= 2));
  const activeCats = (filter && filter !== 'all' && filter !== 'weak') ? filter.split(',') : [];
  let baseCards = allCards;
  if(filter === 'weak'){
    baseCards = weakCards;
  } else if(activeCats.length > 0){
    baseCards = allCards.filter(c => activeCats.includes(c.cat));
  }
  const hidePath = !!mockInterviewState.hrHidePathKnown;
  if(hidePath && typeof isCardKnownViaPath === 'function'){
    baseCards = baseCards.filter(c => !isCardKnownViaPath(c));
  }
  const baseIds = baseCards.map(c => c.id);
  const needRebuild = forceReshuffle
    || mockInterviewState.hrTermOrderFilter !== filter
    || !!mockInterviewState.hrTermHidePathOrder !== hidePath
    || !Array.isArray(mockInterviewState.hrTermOrder)
    || mockInterviewState.hrTermOrder.length !== baseIds.length
    || baseIds.some(id => !mockInterviewState.hrTermOrder.includes(id));
  if(needRebuild){
    const shuffled = baseIds.slice();
    for(let i = shuffled.length - 1; i > 0; i--){
      const j = Math.floor(Math.random() * (i + 1));
      const tmp = shuffled[i];
      shuffled[i] = shuffled[j];
      shuffled[j] = tmp;
    }
    mockInterviewState.hrTermOrder = shuffled;
    mockInterviewState.hrTermOrderFilter = filter;
    mockInterviewState.hrTermHidePathOrder = hidePath;
  }
  const byId = {};
  baseCards.forEach(c => { byId[c.id] = c; });
  return mockInterviewState.hrTermOrder.map(id => byId[id]).filter(Boolean);
}
window.getHrTermPoolCards = getHrTermPoolCards;

function renderHrTermsTabHTML(){
  const filter = mockInterviewState.hrTermFilter || 'all';
  const allCards = HR_KEYWORD_CARDS;
  const knownMap = state.hrKnownTerms || {};
  const ratingsMap = state.hrTermRatings || {};
  const weakCards = allCards.filter(c => knownMap[c.id] === false || (ratingsMap[c.id] && ratingsMap[c.id] <= 2));
  const activeCats = (filter && filter !== 'all' && filter !== 'weak') ? filter.split(',') : [];
  const filteredCards = getHrTermPoolCards(false);

  const knownCount = allCards.filter(c => knownMap[c.id] === true).length;
  const pct = allCards.length > 0 ? Math.round((knownCount / allCards.length) * 100) : 0;

  const currentStage = (typeof HR_SCREENING_PATH !== 'undefined') ? HR_SCREENING_PATH.find(st => getHrStageFilterKey(st) === filter || st.cardCat === filter) : null;

  const categories = [
    { key: 'all', label: `Все (${allCards.length})` },
    { key: 'pitch', label: `🎙️ 1. Питч (${allCards.filter(c=>c.cat==='pitch').length})` },
    { key: 'fastapi', label: `⚡ 2. FastAPI (${allCards.filter(c=>c.cat==='fastapi').length})` },
    { key: 'py', label: `🐍 3. Core (${allCards.filter(c=>c.cat==='py').length})` },
    { key: 'db', label: `🗄️ 4. SQL (${allCards.filter(c=>c.cat==='db').length})` },
    { key: 'general', label: `💬 5. Общие (${allCards.filter(c=>c.cat==='general').length})` },
    { key: 'web', label: `🌐 Сети (${allCards.filter(c=>c.cat==='web').length})` },
    { key: 'infra', label: `🚀 Инфра (${allCards.filter(c=>c.cat==='infra').length})` },
    { key: 'test', label: `🧪 Тесты (${allCards.filter(c=>c.cat==='test').length})` },
    { key: 'puzzles', label: `🧩 Загадки (${allCards.filter(c=>c.cat==='puzzles').length})` },
    { key: 'weak', label: `⚠️ Риск (${weakCards.length})` }
  ];

  const catChipsHTML = categories.map(cat => {
    const isWeak = cat.key === 'weak';
    const isAct = (filter === cat.key) || (activeCats.length > 0 && activeCats.includes(cat.key));
    const borderCol = isAct ? (isWeak ? 'var(--danger)' : 'var(--emerald)') : (isWeak && weakCards.length > 0 ? 'rgba(244,63,94,0.45)' : 'var(--line)');
    const bgCol = isAct ? (isWeak ? 'rgba(244,63,94,0.18)' : 'var(--emerald-soft)') : 'transparent';
    const textCol = isAct ? (isWeak ? 'var(--danger)' : 'var(--emerald)') : (isWeak && weakCards.length > 0 ? '#fb7185' : 'var(--ink)');

    return `
      <button type="button" class="btn btn-ghost ${isAct?'active':''}" data-hr-filter="${cat.key}"
        style="padding:5px 12px;font-size:0.78rem;border-radius:999px;border:1px solid ${borderCol};background:${bgCol};color:${textCol};white-space:nowrap;flex-shrink:0;">
        ${cat.label}
      </button>
    `;
  }).join('');

  const hidePath = !!mockInterviewState.hrHidePathKnown;
  const topControlsBar = buildInterviewCardsTopBarHTML({
    catChipsHTML,
    hidePath,
    hidePathAttr: 'data-hr-toggle-hide-path',
    shuffleAttr: 'data-hr-shuffle-cards',
    knownCount,
    totalCount: allCards.length,
    pct
  });

  if(filter === 'weak' && weakCards.length === 0){
    return `
      <div class="hr-terms-wrapper">
        ${topControlsBar}
        <div class="card srs-empty-glow-card" style="max-width:600px;margin:20px auto 8px;text-align:center;padding:36px 24px;border-radius:24px;">
          <div style="font-size:2.4rem;margin-bottom:10px;">✨</div>
          <h3 style="margin:0 0 8px 0;font-size:1.28rem;font-weight:800;color:var(--emerald);">В «Зоне риска» пусто!</h3>
          <p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:420px;margin-left:auto;margin-right:auto;">Все разобранные карточки закреплены в памяти. Нажмите «Все», чтобы повторить колоду целиком.</p>
          <button type="button" class="btn btn-primary dominant-btn" data-hr-filter="all" style="padding:10px 22px;font-weight:700;border-radius:14px;">Показать все карточки (${allCards.length})</button>
        </div>
      </div>
    `;
  }

  if(filteredCards.length === 0){
    return `
      <div class="hr-terms-wrapper">
        ${topControlsBar}
        <div class="card srs-empty-glow-card" style="max-width:600px;margin:20px auto 8px;text-align:center;padding:36px 24px;border-radius:24px;">
          <div style="font-size:2.4rem;margin-bottom:10px;">🧭</div>
          <h3 style="margin:0 0 8px 0;font-size:1.24rem;font-weight:800;color:var(--ink);">Все карточки здесь уже знакомы по Пути</h3>
          <p style="margin:0 0 18px 0;font-size:0.88rem;color:var(--ink-soft);line-height:1.55;max-width:420px;margin-left:auto;margin-right:auto;">Отключите фильтр, чтобы прогнать устные формулировки даже по знакомым темам.</p>
          <button type="button" class="btn btn-primary dominant-btn" data-hr-toggle-hide-path="true" style="padding:10px 22px;font-weight:700;border-radius:14px;">Показать все карточки</button>
        </div>
      </div>
    `;
  }

  if(mockInterviewState.hrTermFinished){
    const nextStage = currentStage ? HR_SCREENING_PATH.find(st => st.stepNum === currentStage.stepNum + 1) : null;
    return `
      <div class="hr-terms-wrapper">
        ${topControlsBar}
        <div class="card srs-empty-glow-card srs-zen-rest-screen" style="max-width:600px;margin:20px auto 8px;text-align:center;padding:36px 24px;border-radius:24px;">
          <div style="font-size:2.8rem;margin-bottom:10px;display:inline-block;filter:drop-shadow(0 0 14px ${isLightThemeActive() ? 'rgba(124,58,237,0.32)' : 'rgba(16,185,129,0.45)'});">✨</div>
          <div style="display:inline-block;padding:4px 12px;border-radius:999px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.15)'};color:${isLightThemeActive() ? '#5b21b6' : '#10b981'};font-size:0.74rem;font-weight:700;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.06em;">
            ${currentStage ? `Этап «${escapeHtmlStr(currentStage.shortTitle)}» закреплён` : 'Спринт завершён · Память в тонусе'}
          </div>
          <h2 style="font-size:1.35rem;font-weight:800;color:var(--ink);margin:0 0 8px;">
            ${currentStage ? 'Карточки этапа успешно отработаны' : 'Карточки закреплены в долговременной памяти'}
          </h2>
          <p style="font-size:0.90rem;color:var(--ink-muted);max-width:440px;margin:0 auto 20px;line-height:1.55;">
            Ключевые формулировки проработаны.
          </p>

          <div style="display:flex;gap:10px;justify-content:center;align-items:center;flex-wrap:wrap;max-width:460px;margin:0 auto;">
            ${(currentStage && currentStage.taskIds && currentStage.taskIds.length > 0) ? `
              <button type="button" class="btn btn-primary dominant-btn" data-hr-path-open-task="${currentStage.taskIds[0]}" style="width:100%;padding:11px 22px;font-weight:700;border-radius:14px;">
                Перейти к задачам этапа в Zen IDE (${currentStage.taskIds.length}) ➔
              </button>
            ` : (currentStage && currentStage.practiceTab === 'pitch' ? `
              <button type="button" class="btn btn-primary dominant-btn" data-hr-subtab="pitch" style="width:100%;padding:11px 22px;font-weight:700;border-radius:14px;">
                Перейти к тренажёру питча (120с) ➔
              </button>
            ` : (currentStage && currentStage.practiceTab === 'offer' ? `
              <button type="button" class="btn btn-primary dominant-btn" data-hr-subtab="offer" style="width:100%;padding:11px 22px;font-weight:700;border-radius:14px;">
                ${escapeHtmlStr(((window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {}).termsOfferCtaLabel || 'Перейти к условиям оффера ➔')}
              </button>
            ` : (nextStage ? `
              <button type="button" class="btn btn-primary dominant-btn" data-hr-filter="${getHrStageFilterKey(nextStage)}" style="width:100%;padding:11px 22px;font-weight:700;border-radius:14px;">
                Перейти к карточкам следующего этапа ➔
              </button>
            ` : `
              <button type="button" class="btn btn-primary dominant-btn" data-hr-subtab="path" style="width:100%;padding:11px 22px;font-weight:700;border-radius:14px;">
                Вернуться на Путь скрининга ➔
              </button>
            `)))}
            <button type="button" class="btn btn-ghost" data-hr-restart-cards="true" style="padding:9px 18px;border:1px solid var(--line);border-radius:12px;font-size:0.84rem;font-weight:600;">
              Повторить карточки ещё раз ↺
            </button>
          </div>
        </div>
      </div>
    `;
  }

  let curIdx = mockInterviewState.hrTermIndex || 0;
  if(curIdx >= filteredCards.length) curIdx = 0;
  mockInterviewState.hrTermIndex = curIdx;

  const card = filteredCards[curIdx] || allCards[0];
  const isFlipped = !!mockInterviewState.hrTermFlipped;
  mockInterviewState.hrShowTheses = mockInterviewState.hrShowTheses || {};
  const showTheses = !!mockInterviewState.hrShowTheses[card.id];

  // Ожерелье бусин 1:1 как в интервалках (buildSrsDeckContextBarHTML)
  const totalInFilter = filteredCards.length;
  const SPRINT_SIZE = 15;
  let startIdx = 0;
  let endIdx = totalInFilter;
  if(totalInFilter > SPRINT_SIZE){
    const half = Math.floor(SPRINT_SIZE / 2);
    startIdx = Math.max(0, Math.min(totalInFilter - SPRINT_SIZE, curIdx - half));
    endIdx = Math.min(totalInFilter, startIdx + SPRINT_SIZE);
  }

  const jewelsHTML = [];
  for(let i = startIdx; i < endIdx; i++){
    const cItem = filteredCards[i];
    const isCur = (i === curIdx);
    const isDone = (knownMap[cItem.id] === true);
    let cls = 'dot-jewel';
    if(isDone){
      cls += ' done bead-done rating-easy';
    } else {
      cls += ' future bead-future';
    }
    if(isCur){
      cls += ' active bead-active-leading';
    }

    const cleanTitleQ = String(cItem.q || '').replace(/```(?:python)?/g, '').replace(/`/g, '').replace(/\s+/g, ' ').trim();
    const titleAttr = `Карточка ${i + 1} из ${totalInFilter}: ${escapeHtmlStr(cleanTitleQ.slice(0, 45))}...`;
    jewelsHTML.push(`<span class="${cls}" data-hr-goto-card="${i}" role="button" tabindex="0" title="${titleAttr}"></span>`);
  }

  const cardStatusBadge = knownMap[card.id]
    ? `<span class="srs-card-status-badge" style="display:inline-flex;align-items:center;padding:0 9px;height:24px;border-radius:999px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.14)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.34)' : 'rgba(16,185,129,0.35)'};color:${isLightThemeActive() ? '#5b21b6' : '#34d399'};font-size:0.72rem;font-weight:700;white-space:nowrap;">✓ Закреплено</span>`
    : (knownMap[card.id] === false ? `<span class="srs-card-status-badge" style="display:inline-flex;align-items:center;padding:0 9px;height:24px;border-radius:999px;background:rgba(244,63,94,0.14);border:1px solid rgba(244,63,94,0.35);color:${isLightThemeActive() ? '#be123c' : '#fda4af'};font-size:0.72rem;font-weight:700;white-space:nowrap;">⚠️ Зона риска</span>` : '');
  const pathKnownBadge = (typeof isCardKnownViaPath === 'function' && isCardKnownViaPath(card))
    ? `<span class="srs-card-status-badge srs-badge-path-known" style="display:inline-flex;align-items:center;padding:0 9px;height:24px;border-radius:999px;background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(56,189,248,0.14)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.34)' : 'rgba(56,189,248,0.38)'};color:${isLightThemeActive() ? '#5b21b6' : '#38bdf8'};font-size:0.72rem;font-weight:700;white-space:nowrap;flex-shrink:0;">🧭 Знакомо по Пути</span>`
    : '';

  const formattedQ = typeof formatCardQuestionHTML === 'function' ? formatCardQuestionHTML(card.q) : (typeof formatRichInlineText === 'function' ? formatRichInlineText(card.q) : escapeHtmlStr(card.q));
  const formattedIdeal = typeof formatRichInlineText === 'function' ? formatRichInlineText(card.ideal) : escapeHtmlStr(card.ideal);

  return `
    <div class="hr-terms-wrapper">
      ${topControlsBar}

      <div class="srs-deck-beads-bar srs-beads-pure-floating" style="display:flex;align-items:center;justify-content:center;margin:0 auto 16px;padding:0;background:transparent;border:none;box-shadow:none;">
        <div class="srs-beads-necklace fc-beads-necklace" style="display:flex;align-items:center;justify-content:center;gap:8px;margin:0 auto;padding:2px 0;background:transparent;border:none;box-shadow:none;">
          ${jewelsHTML.join('')}
        </div>
      </div>

      <div class="cards-hub-content" style="width:100%;max-width:700px;margin:0 auto;box-sizing:border-box;">
        <main class="srs-card-stage fc-stage" style="width:100%;max-width:700px;margin:0 auto;padding:0;perspective:1200px;box-sizing:border-box;">
          <div class="fc-card demo-card ${isFlipped ? 'is-flipped fc-card--flipped' : ''}" id="hr-active-card" data-flipped="${isFlipped ? 'true' : 'false'}" data-hr-flip="true" style="width:100%;max-width:700px;box-sizing:border-box;">

            <!-- Лицевая грань: Вопрос (1:1 как в интервалках) -->
            <div class="card-face card-front fc-card-front">
              <div class="fc-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                <div class="fc-badge-group" style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                  <span class="srs-card-status-badge" style="display:inline-flex;align-items:center;padding:0 10px;height:24px;border-radius:999px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);font-size:0.72rem;font-weight:700;color:var(--ink-soft);white-space:nowrap;">
                    ${escapeHtmlStr(card.catLabel)}
                  </span>
                  ${cardStatusBadge}
                  ${pathKnownBadge}
                </div>
                <div class="fc-top-actions-cluster" style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <div class="fc-actions-dock">
                    <button type="button" class="fc-top-rescue-btn hr-top-theses-btn ${showTheses ? 'is-active' : ''}" data-toggle-theses="${card.id}" title="💡 4 тезиса (H)" aria-pressed="${showTheses ? 'true' : 'false'}">
                      <span class="rescue-icon" style="line-height:1;display:inline-flex;align-items:center;"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="display:inline-block;flex-shrink:0;vertical-align:middle;"><path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-1 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"></path><path d="M9 18h6"></path><path d="M10 22h4"></path></svg></span>
                      <span class="rescue-text hide-on-mobile">4 тезиса</span>
                    </button>
                  </div>
                  <span class="fc-card-counter-badge">${curIdx + 1} / ${filteredCards.length}</span>
                </div>
              </div>

              <div class="fc-card-body fc-q" style="margin:0;padding:12px 0 16px;font-size:clamp(1.15rem, 2.1vw, 1.35rem);line-height:1.55;font-weight:600;color:var(--ink);letter-spacing:-0.01em;">
                ${formattedQ}
              </div>

              ${showTheses ? `
                <div class="hr-theses-card" style="margin-top:4px;padding:12px 15px;border-radius:12px;background:var(--surface-2);border:1px solid var(--line);text-align:left;animation:fadeIn 0.24s cubic-bezier(0.16,1,0.3,1);">
                  <div style="font-size:0.72rem;font-weight:800;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:6px;">4 опорных тезиса для ответа:</div>
                  <div style="display:flex;flex-direction:column;gap:5px;">
                    ${(card.keywords || []).map(kw => `
                      <div class="hr-theses-item" style="font-size:0.85rem;line-height:1.48;color:var(--ink-soft);display:flex;align-items:flex-start;gap:8px;">
                        <span class="hr-theses-bullet" style="color:var(--emerald);font-weight:700;">•</span>
                        <span>${typeof formatRichInlineText === 'function' ? formatRichInlineText(kw) : escapeHtmlStr(kw)}</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
              ` : ''}
            </div>

            <!-- Оборотная грань: Ответ (Mastery Emerald, 1:1 как в интервалках) -->
            <div class="card-face card-back fc-card-back">
              <div class="fc-top-row" style="display:flex;justify-content:space-between;align-items:center;gap:8px;width:100%;">
                <div class="fc-badge-group" style="display:flex;align-items:center;gap:8px;min-width:0;flex:1;">
                  <span class="srs-card-otvet-chip" style="display:inline-flex;align-items:center;gap:5px;font-size:0.75rem;font-weight:800;color:${isLightThemeActive() ? '#5b21b6' : '#34d399'};background:${isLightThemeActive() ? 'rgba(124,58,237,0.12)' : 'rgba(16,185,129,0.20)'};border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.36)' : 'rgba(16,185,129,0.50)'};padding:0 10px;height:26px;min-height:26px;line-height:24px;border-radius:999px;box-shadow:${isLightThemeActive() ? 'none' : '0 0 12px rgba(16,185,129,0.28)'};white-space:nowrap;flex-shrink:0;box-sizing:border-box;">✓ Ответ</span>
                  ${cardStatusBadge}
                  ${pathKnownBadge}
                </div>
                <div class="fc-top-actions-cluster" style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
                  <span class="fc-card-counter-badge">${curIdx + 1} / ${filteredCards.length}</span>
                  <button type="button" class="btn btn-ghost btn-hub-turn-back fc-flip-back-btn" data-hr-flip="true" style="background:transparent;border:none;box-shadow:none;color:var(--ink-soft);font-size:0.78rem;font-weight:600;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:5px;height:26px;min-height:26px;line-height:1;letter-spacing:0.01em;padding:0 4px;border-radius:6px;box-sizing:border-box;transition:opacity .15s ease, color .15s ease;">← К вопросу <span class="hide-on-mobile"><span class="fc-kbd-sep"> </span><kbd class="fc-kbd-hint" style="font-size:0.68rem;padding:1px 5px;background:${isLightThemeActive() ? 'rgba(15,23,42,0.08)' : 'rgba(255,255,255,0.12)'};border:1px solid ${isLightThemeActive() ? 'rgba(15,23,42,0.18)' : 'rgba(255,255,255,0.2)'};border-radius:4px;color:${isLightThemeActive() ? '#334155' : '#fff'};">Esc</kbd></span></button>
                </div>
              </div>

              <div class="fc-card-body" style="margin:auto 0;padding:12px 0;width:100%;">
                <div class="fc-q-sub" style="font-size:0.88rem;font-weight:600;line-height:1.4;color:${isLightThemeActive() ? '#5b21b6' : '#a7f3d0'};opacity:${isLightThemeActive() ? '1' : '0.85'};margin-bottom:6px;">${formattedQ}</div>
                <div class="fc-divider" style="height:1px;background:linear-gradient(90deg, transparent, ${isLightThemeActive() ? 'rgba(124,58,237,0.30)' : 'rgba(52,211,153,0.30)'}, transparent);margin:6px 0 10px;"></div>
                <div class="fc-a-mastery" style="font-size:1.06rem;line-height:1.6;color:${isLightThemeActive() ? '#0f172a' : '#ffffff'};font-weight:500;">${formattedIdeal}</div>
              </div>
            </div>

          </div>
        </main>

        <!-- Нижний док действий под карточкой: 1 кнопка на вопросе, 2 кнопки (Плохо / Хорошо) на ответе -->
        <footer class="srs-action-dock" style="margin-top:14px;">
          <button type="button" class="btn-cta-dominant btn-glass-emerald btn-style-glass btn-sprint-cta ${isFlipped ? 'srs-hidden' : ''}" id="btn-show-answer" data-hr-flip="true" style="${isFlipped ? 'display:none !important;' : 'display:flex !important;'}">
            <span>Показать ответ</span>
          </button>

          <div class="srs-rating-grid card-rating-grid hr-rating-grid ${isFlipped ? '' : 'srs-hidden'}" id="srs-rating-panel" style="${isFlipped ? 'display:grid !important;' : 'display:none !important;'}">
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--again fc-rate-btn--again" data-hr-rate="1" data-card-id="${card.id}">
              <span class="srs-btn-title">Плохо</span>
              <span class="kbd-badge hide-on-mobile" style="font-size:0.7rem;opacity:0.7;">1</span>
            </button>
            <button type="button" class="fc-rate-btn card-rating-btn card-rating-btn--good fc-rate-btn--good action-accent" data-hr-rate="3" data-card-id="${card.id}">
              <span class="srs-btn-title">Хорошо</span>
              <span class="kbd-badge hide-on-mobile" style="font-size:0.7rem;opacity:0.7;">2</span>
            </button>
          </div>
        </footer>

        <div style="display:flex;justify-content:space-between;align-items:center;margin-top:14px;">
          <button type="button" class="btn btn-ghost" data-hr-prev="true" style="padding:7px 16px;border:1px solid var(--line);border-radius:12px;font-size:0.82rem;" ${curIdx===0?'disabled':''}>← Предыдущая</button>
          <div class="hide-on-mobile" style="font-size:0.76rem;color:var(--ink-muted);">Горячие клавиши: <b>Пробел</b> — оборот · <b>1–2</b> — оценка · <b>H</b> — тезисы</div>
          <button type="button" class="btn btn-ghost" data-hr-next="true" style="padding:7px 16px;border:1px solid var(--line);border-radius:12px;font-size:0.82rem;" ${curIdx===filteredCards.length-1?'disabled':''}>Следующая →</button>
        </div>
      </div>
    </div>
  `;
}

function renderUnifiedStarSplitHTML(){
  const curScen = STAR_SCENARIOS.find(x => x.id === mockInterviewState.starScenarioId) || STAR_SCENARIOS[0];
  const ev = mockInterviewState.starEval;

  const scenRailHTML = STAR_SCENARIOS.map((s, idx) => `
    <button type="button" class="mock-rail-item ${s.id===curScen.id?'active':''}" data-star-scenario="${s.id}">
      <span class="mock-rail-idx">${idx + 1}</span>
      <span class="mock-rail-title">${escapeHtmlStr(s.title.split(':')[0])}</span>
    </button>
  `).join('');

  const scenMobileHTML = STAR_SCENARIOS.map(s => `
    <button type="button" class="mock-subtab-btn ${s.id===curScen.id?'active':''}" data-star-scenario="${s.id}">
      <span>${escapeHtmlStr(s.title.split(':')[0])}</span>
    </button>
  `).join('');

  let evalBlock = '';
  if(ev){
    const passFlag = !!(ev.passed || ev.pass);
    if(Array.isArray(ev.checks)){
      const rows = ev.checks.map(c => `<div style="margin:4px 0;">${c.ok ? '✓' : '✗'} ${c.label}</div>`).join('');
      evalBlock = `
        <div class="mock-glass-box ${passFlag ? 'mock-glass-box--emerald' : 'mock-glass-box--carmine'}" style="margin-top:14px;">
          <strong style="color:${passFlag ? 'var(--emerald)' : '#fda4af'};">Оценка STAR-ответа: ${ev.score} из ${ev.total} критериев</strong>
          <div style="margin-top:6px;">${rows}</div>
        </div>`;
    } else {
      evalBlock = `
        <div class="mock-glass-box ${passFlag ? 'mock-glass-box--emerald' : 'mock-glass-box--carmine'}" style="margin-top:14px;">
          <div style="font-weight:800;color:${passFlag ? 'var(--emerald)' : '#fda4af'};margin-bottom:6px;">
            ${passFlag ? '✓ Отличный STAR-ответ (все 4 фазы раскрыты)' : '⚠️ Ответ не полон:'}
          </div>
          <div style="font-size:0.86rem;line-height:1.55;color:var(--ink);">${escapeHtmlStr(ev.feedback || '')}</div>
        </div>`;
    }
  }

  return `
    <div>
      <div class="mock-mobile-strip" role="tablist" aria-label="Сценарии STAR">
        ${scenMobileHTML}
      </div>

      <div class="mock-flat-split">
        <aside class="mock-split-rail mock-split-rail--keep-mobile">
          <div class="mock-split-rail-head">
            <span>Сценарии STAR</span>
            <span style="font-family:var(--font-m);color:var(--emerald);">${STAR_SCENARIOS.length}</span>
          </div>
          ${scenRailHTML}

          <div class="mock-glass-box" style="margin-top:12px;padding:11px 12px;">
            <div style="font-size:0.74rem;font-weight:700;color:var(--ink-muted);margin-bottom:6px;">🎤 Таймер устного питча (2 мин)</div>
            <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
              <strong id="star-pitch-display" class="pitch-timer-display" style="font-family:var(--font-m);font-size:1.15rem;color:var(--emerald);">${formatPomo(mockInterviewState.pitchSecondsLeft || 120)}</strong>
              <div style="display:flex;gap:5px;">
                <button type="button" class="btn btn-ghost" style="padding:4px 9px;font-size:0.75rem;border:1px solid var(--line);border-radius:8px;" data-star-pitch-toggle>${mockInterviewState.pitchRunning ? '⏸' : '▶ 02:00'}</button>
                <button type="button" class="btn btn-ghost" style="padding:4px 8px;font-size:0.75rem;border:1px solid var(--line);border-radius:8px;" data-star-pitch-reset>↺</button>
              </div>
            </div>
          </div>
        </aside>

        <div class="mock-split-main">
          <div style="margin-bottom:14px;">
            <div style="font-family:var(--font-m);font-size:0.73rem;font-weight:700;color:var(--emerald);text-transform:uppercase;letter-spacing:0.04em;margin-bottom:4px;">Методика STAR · Situation · Task · Action · Result</div>
            <h3 style="margin:0 0 8px 0;font-size:1.22rem;font-weight:800;color:var(--ink);">${escapeHtmlStr(curScen.title)}</h3>
            <div class="mock-glass-box" style="font-size:0.86rem;color:var(--ink);">
              <b>Вопрос интервьюера:</b> ${escapeHtmlStr(curScen.prompt)}
            </div>
          </div>

          <div class="star-matrix-grid">
            <div class="star-quadrant-card">
              <label class="meta" style="font-weight:700;display:flex;justify-content:space-between;margin-bottom:4px;"><span>S — Situation (Контекст, стек)</span><span>${String(mockInterviewState.starS||'').trim().length >= 25 ? '✓' : '≥25 симв.'}</span></label>
              <textarea id="star-s-input" class="code-editor" style="min-height:76px;border-radius:12px;padding:10px 12px;" placeholder="Например: В сервисе заказов на FastAPI + PostgreSQL при нагрузке 300 RPS...">${escapeHtmlStr(mockInterviewState.starS)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta" style="font-weight:700;display:flex;justify-content:space-between;margin-bottom:4px;"><span>T — Task (Инженерная цель)</span><span>${String(mockInterviewState.starT||'').trim().length >= 20 ? '✓' : '≥20 симв.'}</span></label>
              <textarea id="star-t-input" class="code-editor" style="min-height:76px;border-radius:12px;padding:10px 12px;" placeholder="Например: Нужно было снизить p95 латентность ниже 150 мс...">${escapeHtmlStr(mockInterviewState.starT)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta" style="font-weight:700;display:flex;justify-content:space-between;margin-bottom:4px;"><span>A — Action (Личный вклад: «Я…»)</span><span>${String(mockInterviewState.starA||'').trim().length >= 35 ? '✓' : 'глагол «Я»'}</span></label>
              <textarea id="star-a-input" class="code-editor" style="min-height:84px;border-radius:12px;padding:10px 12px;" placeholder="Например: Я снял план через EXPLAIN ANALYZE, добавил индекс и selectinload...">${escapeHtmlStr(mockInterviewState.starA)}</textarea>
            </div>
            <div class="star-quadrant-card">
              <label class="meta" style="font-weight:700;display:flex;justify-content:space-between;margin-bottom:4px;"><span>R — Result (Метрики: мс, %, RPS)</span><span>${/(\d+|%|мс|ms|сек|раз|x)/i.test(String(mockInterviewState.starR||'')) ? '✓' : 'числа/%'}</span></label>
              <textarea id="star-r-input" class="code-editor" style="min-height:76px;border-radius:12px;padding:10px 12px;" placeholder="Например: Время ответа упало с 4000 мс до 45 мс, нагрузка на БД −65%...">${escapeHtmlStr(mockInterviewState.starR)}</textarea>
            </div>
          </div>

          <div style="margin-top:14px;display:flex;gap:10px;flex-wrap:wrap;align-items:center;">
            <button type="button" class="btn btn-primary dominant-btn" data-star-evaluate style="padding:10px 22px;font-weight:700;border-radius:12px;">✓ Проверить ответ по чек-листу STAR</button>
            <button type="button" class="btn btn-ghost" data-star-fill-demo style="border:1px solid var(--line);padding:10px 16px;border-radius:12px;">Заполнить эталонный пример</button>
          </div>

          ${evalBlock}
        </div>
      </div>
    </div>
  `;
}

function renderHrStarTabHTML(){
  return renderUnifiedStarSplitHTML();
}

function buildHrOfferTaxBreakdownHTML(salary){
  const ui = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {};
  const sal = Number(salary) || (ui.defaultOfferSalary || 85000);
  const grossSalary = Math.round(sal / 0.87);
  const tkGrossTotal = Math.round(grossSalary * 1.30);
  if(ui.offerTaxMode === 'ip_npd'){
    const npdGross = Math.round(sal / 0.94);
    return `
      <div style="font-family:var(--font-m);font-size:0.72rem;font-weight:800;color:var(--emerald);text-transform:uppercase;margin-bottom:8px;letter-spacing:0.04em;">
        📊 Налоговые режимы для ${sal.toLocaleString('ru-RU')} ₽ на руки:
      </div>
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;font-size:0.78rem;">
        <div class="mock-glass-box mock-glass-box--cyan" style="padding:9px;">
          <b style="color:${isLightThemeActive() ? '#6d28d9' : '#38bdf8'};display:block;margin-bottom:2px;">НПД (Самозан.)</b>
          <div style="color:var(--ink-muted);font-size:0.72rem;">Налог 6%</div>
          <div style="font-size:0.92rem;font-weight:800;color:var(--ink);margin:3px 0;">${npdGross.toLocaleString('ru-RU')} ₽</div>
          <div style="color:var(--emerald);font-size:0.70rem;">Взносы: 0 ₽</div>
        </div>
        <div class="mock-glass-box mock-glass-box--emerald" style="padding:9px;">
          <b style="color:var(--emerald);display:block;margin-bottom:2px;">ИП УСН 6%</b>
          <div style="color:var(--ink-muted);font-size:0.72rem;">B2B счёт</div>
          <div style="font-size:0.92rem;font-weight:800;color:var(--ink);margin:3px 0;">${npdGross.toLocaleString('ru-RU')} ₽</div>
          <div style="color:var(--emerald);font-size:0.70rem;">Расход компании</div>
        </div>
        <div class="mock-glass-box mock-glass-box--amber" style="padding:9px;">
          <b style="color:#fbbf24;display:block;margin-bottom:2px;">ТК РФ (штат)</b>
          <div style="color:var(--ink-muted);font-size:0.72rem;">13% + 30%</div>
          <div style="font-size:0.92rem;font-weight:800;color:var(--ink);margin:3px 0;">${tkGrossTotal.toLocaleString('ru-RU')} ₽</div>
          <div style="color:#fbbf24;font-size:0.70rem;">Полный ФОТ</div>
        </div>
      </div>
    `;
  }
  return `
    <div style="font-family:var(--font-m);font-size:0.72rem;font-weight:800;color:var(--emerald);text-transform:uppercase;margin-bottom:8px;letter-spacing:0.04em;">
      📊 Пересчёт вилки для ${sal.toLocaleString('ru-RU')} ₽ на руки:
    </div>
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px;font-size:0.78rem;">
      <div class="mock-glass-box mock-glass-box--cyan" style="padding:9px;">
        <b style="color:${isLightThemeActive() ? '#6d28d9' : '#38bdf8'};display:block;margin-bottom:2px;">Net (на руки)</b>
        <div style="color:var(--ink-muted);font-size:0.72rem;">Чистая сумма</div>
        <div style="font-size:0.92rem;font-weight:800;color:var(--ink);margin:3px 0;">${sal.toLocaleString('ru-RU')} ₽</div>
        <div style="color:var(--emerald);font-size:0.70rem;">Ориентир кандидата</div>
      </div>
      <div class="mock-glass-box mock-glass-box--emerald" style="padding:9px;">
        <b style="color:var(--emerald);display:block;margin-bottom:2px;">Gross (оклад)</b>
        <div style="color:var(--ink-muted);font-size:0.72rem;">До вычета 13%</div>
        <div style="font-size:0.92rem;font-weight:800;color:var(--ink);margin:3px 0;">${grossSalary.toLocaleString('ru-RU')} ₽</div>
        <div style="color:var(--emerald);font-size:0.70rem;">Сумма в договоре</div>
      </div>
      <div class="mock-glass-box mock-glass-box--amber" style="padding:9px;">
        <b style="color:#fbbf24;display:block;margin-bottom:2px;">Полный бюджет</b>
        <div style="color:var(--ink-muted);font-size:0.72rem;">С учётом взносов</div>
        <div style="font-size:0.92rem;font-weight:800;color:var(--ink);margin:3px 0;">${tkGrossTotal.toLocaleString('ru-RU')} ₽</div>
        <div style="color:#fbbf24;font-size:0.70rem;">Ориентир ФОТ</div>
      </div>
    </div>
  `;
}

function renderHrOfferTabHTML(){
  const ui = (window.PRIVATE_PROFILE_DATA && window.PRIVATE_PROFILE_DATA.ui) || {};
  const lvl = mockInterviewState.hrOfferLvl || ui.defaultOfferLvl || 'junior';
  const salary = getHrOfferSalary();
  const lvlLabels = (ui.offerLevelLabels && typeof ui.offerLevelLabels === 'object') ? ui.offerLevelLabels : {};

  const phraseText = getHrOfferSalaryPhrase(salary);
  const offerTitle = ui.offerSectionTitle || 'Формат оформления и условия оффера';
  const offerDesc = ui.offerSectionDesc || 'На старте важно уточнить формат договора (штат по ТК РФ или B2B-контракт) и соотнести суммы «на руки» (net) и «до налогов» (gross).';
  const offerSafeAnswer = ui.offerSafeAnswer || '«Подходит как оформление в штат, так и B2B-формат. Подскажите, какой вариант принят в вашей команде?»';

  const uncomfortableHTML = HR_UNCOMFORTABLE_QUESTIONS.map(uq => `
    <div class="mock-glass-box" style="margin-bottom:10px;">
      <h4 style="margin:0 0 6px 0;font-size:0.95rem;font-weight:700;color:#fbbf24;">${escapeHtmlStr(uq.q)}</h4>
      <div style="font-size:0.80rem;color:#fda4af;margin-bottom:5px;"><b>Ловушка:</b> ${escapeHtmlStr(uq.trap)}</div>
      <div style="font-size:0.80rem;color:var(--emerald);margin-bottom:8px;"><b>Формула:</b> ${escapeHtmlStr(uq.formula)}</div>
      <div class="mock-glass-box mock-glass-box--emerald" style="padding:10px 12px;font-size:0.84rem;color:var(--ink);">
        ${escapeHtmlStr(uq.answer)}
      </div>
    </div>
  `).join('');

  const companyQuestionsHTML = HR_QUESTIONS_TO_COMPANY.map(qc => `
    <div class="mock-glass-box" style="margin-bottom:8px;padding:11px 14px;">
      <div style="font-family:var(--font-m);font-size:0.72rem;font-weight:800;color:var(--emerald);text-transform:uppercase;margin-bottom:3px;letter-spacing:0.04em;">${escapeHtmlStr(qc.title)}</div>
      <div style="font-size:0.88rem;font-weight:700;color:var(--ink);margin-bottom:4px;">${escapeHtmlStr(qc.q)}</div>
      <div style="font-size:0.80rem;color:var(--ink-muted);line-height:1.45;"><i>Зачем задавать:</i> ${escapeHtmlStr(qc.why)}</div>
    </div>
  `).join('');

  return `
    <div class="mock-flat-split" style="grid-template-columns:repeat(auto-fit,minmax(310px,1fr));gap:22px;">
      <div class="mock-split-pane-sep" style="display:flex;flex-direction:column;gap:16px;">
        <div class="mock-glass-box mock-glass-box--amber">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px;">
            <span style="font-size:1.1rem;">📑</span>
            <h3 style="margin:0;font-size:1.02rem;font-weight:800;color:#fbbf24;">${escapeHtmlStr(offerTitle)}</h3>
          </div>
          <div style="font-size:0.84rem;line-height:1.55;color:var(--ink-soft);margin-bottom:10px;">
            ${escapeHtmlStr(offerDesc)}
          </div>
          <div class="mock-glass-box mock-glass-box--emerald" style="padding:10px 12px;font-size:0.84rem;color:var(--ink);">
            <b style="color:var(--emerald);">Спокойный ответ на скрининге:</b><br>
            <i>${escapeHtmlStr(offerSafeAnswer)}</i>
          </div>
        </div>

        <div>
          <h3 style="margin:0 0 10px 0;font-size:1.10rem;font-weight:800;color:var(--ink);">💰 Конструктор вилки</h3>
          <div style="display:flex;gap:6px;margin-bottom:12px;flex-wrap:wrap;">
            <button type="button" class="mock-subtab-btn ${lvl==='junior'?'active':''}" data-hr-lvl="junior">${escapeHtmlStr(lvlLabels.junior || 'Junior')}</button>
            <button type="button" class="mock-subtab-btn ${lvl==='junior_plus'?'active':''}" data-hr-lvl="junior_plus">${escapeHtmlStr(lvlLabels.junior_plus || 'Junior+')}</button>
            <button type="button" class="mock-subtab-btn ${lvl==='middle'?'active':''}" data-hr-lvl="middle">${escapeHtmlStr(lvlLabels.middle || 'Middle-')}</button>
          </div>

          <div style="margin-bottom:12px;">
            <label style="font-size:0.80rem;font-weight:700;color:var(--ink-muted);display:block;margin-bottom:5px;">Сумма «на руки» (руб.):</label>
            <input type="number" id="hr-salary-input" value="${salary}" step="5000" min="35000" max="300000"
              style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.05);border:1px solid var(--line);border-radius:12px;padding:9px 13px;color:var(--ink);font-size:1.05rem;font-weight:700;">
          </div>

          <div id="hr-tax-breakdown-box" class="mock-glass-box" style="margin-bottom:12px;">
            ${buildHrOfferTaxBreakdownHTML(salary)}
          </div>

          <div class="mock-glass-box mock-glass-box--emerald" style="margin-bottom:10px;">
            <div style="font-family:var(--font-m);font-size:0.72rem;font-weight:800;color:var(--emerald);text-transform:uppercase;margin-bottom:4px;letter-spacing:0.04em;">Готовая фраза для HR:</div>
            <div id="hr-salary-phrase-text" style="font-size:0.88rem;line-height:1.55;color:var(--ink);">${escapeHtmlStr(phraseText)}</div>
          </div>

          <button type="button" class="btn btn-primary dominant-btn" data-copy-salary-phrase style="width:100%;padding:10px;font-weight:700;border-radius:12px;">📋 Скопировать фразу</button>
        </div>

        <div class="mock-flat-section">
          <h3 style="margin:0 0 8px 0;font-size:1.05rem;font-weight:800;color:var(--ink);">🙋 Топ-5 вопросов к компании</h3>
          ${companyQuestionsHTML}
        </div>
      </div>

      <div class="mock-split-main">
        <h3 style="margin:0 0 4px 0;font-size:1.10rem;font-weight:800;color:var(--ink);">🛡️ 4 неудобных вопроса HR</h3>
        <div style="font-size:0.80rem;color:var(--ink-muted);margin-bottom:12px;">Разбор ловушек и дипломатичные формулировки</div>
        ${uncomfortableHTML}
      </div>
    </div>
  `;
}

function ensureEventsModal(){
  let el = document.getElementById('events-modal-overlay');
  if(!el){
    el = document.createElement('div');
    el.id = 'events-modal-overlay';
    el.className = 'modal-overlay';
    el.style.display = 'none';
    document.body.appendChild(el);
  }
  return el;
}

function renderEventsModalHTML(){
  const events = ensureScheduledEventsState();

  const eventsListHTML = events.map(ev => {
    const diffMs = ev.date - Date.now();
    const diffHours = Math.max(0, Math.round(diffMs / (3600 * 1000)));
    const dateStr = new Date(ev.date).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

    return `
      <div style="background:rgba(255,255,255,0.04);border:1.5px solid ${ev.active&&!ev.completed?'#f59e0b':'rgba(255,255,255,0.10)'};border-radius:var(--r-md);padding:14px;margin-bottom:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div>
          <div style="display:flex;align-items:center;gap:8px;">
            <span style="font-size:0.95rem;font-weight:700;color:var(--text);">${escapeHtmlStr(ev.title)}</span>
            <span style="padding:2px 6px;border-radius:4px;font-size:0.72rem;font-weight:700;background:${ev.type==='hr'?'rgba(245,158,11,0.18)':(isLightThemeActive()?'rgba(124,58,237,0.12)':'rgba(16,185,129,0.2)')};color:${ev.type==='hr'?(isLightThemeActive()?'#b45309':'#f59e0b'):'var(--emerald)'};">
              ${ev.type==='hr'?'HR-скрининг':'Тех-интервью'}
            </span>
            ${ev.active && !ev.completed ? '<span style="color:#f59e0b;font-size:0.75rem;font-weight:700;">[АКТИВНО]</span>' : ''}
            ${ev.completed ? '<span style="color:var(--emerald);font-size:0.75rem;font-weight:700;">[ПРОЙДЕНО ✓]</span>' : ''}
          </div>
          <div style="font-size:0.82rem;color:var(--text-sub);margin-top:4px;">
            Компания: <b>${escapeHtmlStr(ev.company)}</b> · Дата: <b>${dateStr}</b> (~${diffHours} ч.)
          </div>
        </div>

        <div style="display:flex;gap:6px;">
          ${!ev.active && !ev.completed ? `<button class="btn btn-ghost" data-set-active-event="${ev.id}" style="padding:4px 10px;font-size:0.76rem;border:1px solid rgba(245,158,11,0.40);color:#f59e0b;">Сделать активным</button>` : ''}
          ${!ev.completed ? `<button class="btn btn-ghost" data-complete-event="${ev.id}" style="padding:4px 10px;font-size:0.76rem;border:1px solid ${isLightThemeActive() ? 'rgba(124,58,237,0.40)' : 'rgba(16,185,129,0.40)'};color:var(--emerald);">✓ Пройдено</button>` : ''}
          <button class="btn btn-ghost" data-delete-event="${ev.id}" style="padding:4px 8px;font-size:0.76rem;color:#f43f5e;" title="Удалить">✕</button>
        </div>
      </div>
    `;
  }).join('');

  return `
    <div class="modal-card" style="max-width:580px;width:92%;background:var(--card-bg);border:1.5px solid rgba(245,158,11,0.40);border-radius:var(--r-lg);padding:24px;box-shadow:0 24px 60px rgba(0,0,0,0.65);">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;border-bottom:1px solid rgba(255,255,255,0.10);padding-bottom:12px;">
        <h3 style="margin:0;font-size:1.2rem;font-weight:800;color:var(--text);">📅 Управление собеседованиями</h3>
        <button class="btn btn-ghost" data-close-events-modal style="padding:4px 10px;font-size:1.1rem;">✕</button>
      </div>

      <div style="margin-bottom:20px;">
        <div style="font-size:0.8rem;font-weight:700;color:var(--text-sub);text-transform:uppercase;margin-bottom:8px;">Запланированные события:</div>
        ${eventsListHTML}
      </div>

      <div style="background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);border-radius:var(--r-md);padding:16px;">
        <div style="font-size:0.82rem;font-weight:700;color:#f59e0b;text-transform:uppercase;margin-bottom:10px;">+ Добавить новое собеседование</div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:10px;">
          <div>
            <label style="font-size:0.78rem;color:var(--text-sub);display:block;margin-bottom:4px;">Тип события:</label>
            <select id="new-ev-type" style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:var(--r-sm);padding:8px;color:var(--text);font-size:0.85rem;">
              <option value="hr">HR-скрининг (Первичное)</option>
              <option value="tech">Технический скрининг (Эшелон 1)</option>
            </select>
          </div>
          <div>
            <label style="font-size:0.78rem;color:var(--text-sub);display:block;margin-bottom:4px;">Компания:</label>
            <input type="text" id="new-ev-company" placeholder="Например: Яндекс, Ozon..." style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:var(--r-sm);padding:8px;color:var(--text);font-size:0.85rem;">
          </div>
        </div>

        <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:14px;">
          <div>
            <label style="font-size:0.78rem;color:var(--text-sub);display:block;margin-bottom:4px;">Название:</label>
            <input type="text" id="new-ev-title" value="HR-скрининг" style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:var(--r-sm);padding:8px;color:var(--text);font-size:0.85rem;">
          </div>
          <div>
            <label style="font-size:0.78rem;color:var(--text-sub);display:block;margin-bottom:4px;">Дедлайн:</label>
            <select id="new-ev-time-preset" style="width:100%;box-sizing:border-box;background:rgba(255,255,255,0.05);border:1px solid rgba(255,255,255,0.15);border-radius:var(--r-sm);padding:8px;color:var(--text);font-size:0.85rem;">
              <option value="48">Послезавтра (+48 часов)</option>
              <option value="24">Завтра (+24 часа)</option>
              <option value="72">Через 3 дня (+72 часа)</option>
              <option value="168">Через неделю (+7 дней)</option>
            </select>
          </div>
        </div>

        <button class="btn btn-primary" data-add-event style="width:100%;padding:10px;font-weight:700;">Сохранить событие</button>
      </div>
    </div>
  `;
}

function viewMockInterview(){
  if(typeof loadAuthAndPrivateProfile === 'function' && (!window.AUTH_STATUS || !window.AUTH_STATUS.checked || (window.AUTH_STATUS.authenticated && !window.PRIVATE_PROFILE_DATA))){
    loadAuthAndPrivateProfile();
  }
  if(mockInterviewState.tab === 'hr' && (mockInterviewState.hrSubTab === 'star' || mockInterviewState.hrRehearsalSubTab === 'star')){
    mockInterviewState.hrRehearsalSubTab = 'questions';
    mockInterviewState.tab = 'star';
  }

  const tiActive = (typeof techInterviewState !== 'undefined' && techInterviewState && techInterviewState.activeMode === 'tech');
  const curTab = mockInterviewState.tab || 'hr';
  const curHrSub = mockInterviewState.hrSubTab || 'path';
  const isWideMock = (curTab === 'live') || (curTab === 'star') || (curTab === 'hr' && !tiActive && ['notes', 'tasks', 'rehearsal'].includes(curHrSub));
  const tiSubView = (tiActive && techInterviewState && (techInterviewState.subView === 'lesson' || techInterviewState.subView === 'cards' || techInterviewState.subView === 'tasks' || techInterviewState.subView === 'srs'))
    ? techInterviewState.subView
    : 'path';
  const isCanvasRouteMock = (curTab === 'live') || ((curTab === 'hr') && ((tiActive && (tiSubView === 'path' || tiSubView === 'lesson' || tiSubView === 'cards' || tiSubView === 'tasks' || tiSubView === 'srs')) || (!tiActive && ['path', 'notes', 'tasks'].includes(curHrSub))));

  const sprintStats = getHrOverallSprintStats();
  const tiHeaderStats = (curTab === 'hr' && tiActive) ? getTechInterviewStats() : null;
  const activePct = tiHeaderStats ? tiHeaderStats.overallPct : sprintStats.overallPct;
  const activeMetaStat = tiHeaderStats ? `${tiHeaderStats.doneUnits}/${tiHeaderStats.totalUnits}` : `${sprintStats.doneUnits}/${sprintStats.totalUnits}`;
  const isTechScreenFocus = (curTab === 'hr' && tiActive);
  const hideSlimHeaderForTiSub = (isTechScreenFocus && tiSubView !== 'path') || (curTab === 'hr' && !tiActive && curHrSub === 'notes');
  const slimHeaderHTML = hideSlimHeaderForTiSub ? '' : buildMockSlimHeaderHTML(activePct, activeMetaStat, isCanvasRouteMock);
  const eventEditorHTML = hideSlimHeaderForTiSub || (isTechScreenFocus && tiSubView === 'path') ? '' : buildMockEventEditorHTML();

  let bodyHTML = '';
  if(curTab === 'hr'){
    bodyHTML = renderHrSprintRoomHTML();
  } else if(curTab === 'live'){
    const curTask = IDE_TASKS_BY_ID[mockInterviewState.taskId] || IDE_TASKS[0];
    if(!mockInterviewState.codeDraft){
      mockInterviewState.codeDraft = getIdeDraft(curTask.id, curTask.initialCode);
    }
    const socraticHints = buildSocraticHintsForTask(curTask);
    const shownHints = buildSocraticHintsListHTML(socraticHints, mockInterviewState.hintLevel, { mode: 'count' });

    const mockDrawerHTML = buildZenTerminalDrawerHTML({
      runStatus: mockInterviewState.runStatus,
      runOutput: mockInterviewState.runOutput,
      drawerTab: mockInterviewState.liveDrawerTab || 'tests',
      drawerCollapsed: mockInterviewState.liveDrawerCollapsed,
      tabAttr: 'data-mock-drawer-tab',
      toggleAttr: 'data-mock-drawer-toggle="1"',
      dataAttr: 'data-mock-drawer="live"',
      passSubtitle: 'Live-Coding раунд успешно пройден (+40 XP).'
    });

    const effEchId = getActiveMockEchelonId();
    const effEchelonMeta = (effEchId !== 'all') ? getEchelonMeta(effEchId) : { tier: 'all', icon: '🌐', shortTitle: 'Все 4 эшелона' };
    const stagePool = getMockCandidateTasks().slice(0, 25).map(t => t.id);
    const baseCurated = (mockInterviewState.echelonFilter === 'auto' || effEchId === 'all')
      ? MOCK_CURATED_TASK_IDS
      : MOCK_CURATED_TASK_IDS.filter(id => getTaskEchelonId(id) === effEchId);
    const poolIds = Array.from(new Set([curTask.id].concat(baseCurated).concat(stagePool))).filter(id => IDE_TASKS_BY_ID[id]);
    const taskOpts = poolIds.map(id => {
      const t = IDE_TASKS_BY_ID[id];
      const eMeta = getEchelonMeta(getTaskEchelonId(t.id));
      return `<option value="${t.id}" ${t.id===curTask.id?'selected':''}>#${t.id} [${eMeta.shortLabel} · ${t.tier}] ${t.title} (${t.topic})</option>`;
    }).join('');

    const curTaskEchId = getTaskEchelonId(curTask.id);
    const curEchMeta = getEchelonMeta(curTaskEchId);
    const mockDescRaw = String(curTask.desc || '');
    const mockDescText = mockDescRaw.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    const mockDescClean = mockDescText.replace(/^(?:Задание|Задача)\s*[:·\-–—]?\s*/i, '').replace(/[.]\s*$/, '');
    const mockTitleClean = String(curTask.title || '').replace(/[.]\s*$/, '');
    const mockDescRedundant = !mockDescClean || mockDescClean === mockTitleClean;

    const totalSec = 20 * 60;
    const ringCircum = 138.2;
    const ringOffset = (ringCircum * (1 - (mockInterviewState.secondsLeft / totalSec))).toFixed(1);
    const isWarningTime = mockInterviewState.secondsLeft <= 600;
    const isDangerTime = mockInterviewState.secondsLeft <= 180;
    const ringColor = isDangerTime ? '#ef4444' : (isWarningTime ? '#d97706' : 'var(--moss)');
    const timerStateCls = isDangerTime ? ' mock-timer--danger' : (isWarningTime ? ' mock-timer--warn' : '');
    const mockOrderedEchelons = getOrderedEchelons().filter(e => !getEchelonProgress(e.id).isInDevelopment);
    const mockFilterVal = (mockInterviewState.echelonFilter === 'auto' || mockInterviewState.echelonFilter === 'all')
      ? mockInterviewState.echelonFilter
      : resolveEchelonId(mockInterviewState.echelonFilter);

    const mockStageBadgeHTML = `
      <span class="topic-badge" style="margin:0;">Live-Coding #${curTask.id} · ${curTask.tier} · ${curTask.topic}</span>
      <span class="echelon-badge ${curEchMeta.badgeClass}">${curEchMeta.shortLabel}</span>
    `;
    const mockInterviewerBubbleHTML = `
      <div class="chat-bubble chat-bubble--interviewer" style="margin-top:12px;">
        <div class="chat-bubble__author">🎙️ Tech Lead · Сократический интервьюер</div>
        <div>Оцени контракт функции, граничные случаи и асимптотику <span class="math-formula">O(n)</span> до написания кода.</div>
      </div>
    `;

    bodyHTML = `
      <div class="mock-live-ide-wrap">
        <div class="mock-live-toolbar" style="padding:10px 14px;margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
          <div class="mock-timer-ring-wrap mock-timer-wrap${timerStateCls}" style="gap:10px;">
            <svg class="mock-timer-svg circular-progress-ring" width="42" height="42" viewBox="0 0 54 54" aria-hidden="true">
              <circle class="mock-timer-ring-bg mock-timer-circle-bg" cx="27" cy="27" r="22" fill="none" stroke-width="4"></circle>
              <circle id="mock-timer-ring-fg" class="mock-timer-ring-fg mock-timer-circle-fg" cx="27" cy="27" r="22" fill="none" stroke="${ringColor}" stroke-width="4" stroke-dasharray="${ringCircum}" stroke-dashoffset="${ringOffset}"></circle>
            </svg>
            <div>
              <div style="font-size:0.70rem;color:var(--ink-muted);font-weight:600;">Регламент 20 мин</div>
              <div id="mock-timer-display" style="font-family:var(--font-m);font-size:1.30rem;font-weight:800;line-height:1.1;color:${ringColor};">${formatPomo(mockInterviewState.secondsLeft)}</div>
            </div>
          </div>

          <div style="display:flex;gap:6px;flex-wrap:wrap;align-items:center;min-width:0;">
            <select id="mock-echelon-select" class="code-editor" style="min-height:auto;padding:6px 10px;width:auto;max-width:100%;min-width:0;font-size:0.80rem;border-radius:10px;">
              <option value="auto" ${mockFilterVal==='auto'?'selected':''}>🎯 Авто (${effEchelonMeta.icon} Эшелон ${effEchelonMeta.tier})</option>
              ${mockOrderedEchelons.map(e => `<option value="${e.id}" ${mockFilterVal===e.id?'selected':''}>${e.icon} Эшелон ${e.tier} · ${e.shortTitle}</option>`).join('')}
              <option value="all" ${mockFilterVal==='all'?'selected':''}>🌐 Все 4 эшелона</option>
            </select>
            <button type="button" class="btn ${mockInterviewState.running?'btn-clay':'btn-primary'}" data-mock-timer-toggle style="padding:6px 12px;font-size:0.80rem;border-radius:10px;">${mockInterviewState.running ? '⏸ Пауза' : '▶ Старт 20:00'}</button>
            <button type="button" class="btn btn-ghost" data-mock-timer-reset style="padding:6px 10px;font-size:0.80rem;border:1px solid var(--line);border-radius:10px;" title="Сброс таймера">↺</button>
            <button type="button" class="btn btn-ghost" data-mock-random-task style="padding:6px 12px;font-size:0.80rem;border:1px solid var(--line);border-radius:10px;">🎲 Случайная</button>
          </div>
        </div>

        <div style="margin-bottom:14px;">
          <select id="mock-task-select" class="code-editor" style="min-height:auto;padding:8px 12px;font-weight:600;font-size:0.84rem;border-radius:10px;">${taskOpts}</select>
        </div>

        ${buildCanonicalIdeSplitHTML({
          stageBadgeHTML: mockStageBadgeHTML,
          title: curTask.title,
          socraticHints: socraticHints,
          hintLevel: mockInterviewState.hintLevel,
          hintAttr: 'data-mock-hint',
          descHTML: !mockDescRedundant ? formatTaskRichHTML(curTask.desc) : '',
          examplesHTML: buildCanonicalExamplesHTML(curTask, curTask.desc),
          leftExtraHTML: mockInterviewerBubbleHTML,
          hintsHTML: shownHints,
          editorId: 'mock-code-editor',
          codeDraft: mockInterviewState.codeDraft,
          minHeight: 260,
          resetAttr: `data-mock-reset="${curTask.id}"`,
          drawerHTML: mockDrawerHTML,
          isPassed: (mockInterviewState.runStatus === 'pass'),
          runAttr: `data-mock-run="${curTask.id}"`,
          runStatus: mockInterviewState.runStatus,
          nextAttr: 'data-mock-random-task',
          nextLabel: 'Другая задача'
        })}
      </div>
    `;
  } else {
    bodyHTML = renderUnifiedStarSplitHTML();
  }

  return `
    <div class="container cards-hub-container lesson-monolith-shell ${isWideMock ? 'lesson-monolith-shell--wide' : ''} mock-monolith-shell${isCanvasRouteMock ? ' mock-monolith-shell--canvas' : ''}">
      ${slimHeaderHTML}
      ${eventEditorHTML}
      ${bodyHTML}
    </div>
  `;
}

