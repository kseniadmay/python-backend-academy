#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
scripts/audit_cheatsheets.py

Постоянный аудитор прямой шпаргалки (noteId + noteStepIndex) для:
  1. Всех карточек SRS (data/content/cards.json — 6 032 шт.)
  2. Всех практических задач Zen IDE (data/content/tasks/*.json — 1 063 шт.)

Проверяет детерминированную ссылку notes[noteId].steps[noteStepIndex]:
  - валидность noteId и границ noteStepIndex;
  - 100% присутствие технических API / код-токенов ответа прямо в открываемом параграфе;
  - сбитые noteStepIndex (ответ/API целиком или заметно лучше находится в другом шаге того же конспекта);
  - размазывание по 2+ шагам того же конспекта;
  - отсутствие API в целевом конспекте (с подсказкой альтернативных noteId в курсе);
  - смысловой скоринг для текстовых карточек (без код-токенов или со слабым попаданием в шаг).
"""

from __future__ import annotations

import argparse
import html as html_lib
import io
import json
import re
import sys
from collections import defaultdict
from pathlib import Path
from typing import Any

ROOT_DIR = Path(__file__).resolve().parent.parent
CONTENT_DIR = ROOT_DIR / 'data' / 'content'
TASKS_DIR = CONTENT_DIR / 'tasks'
NOTES_JSON = CONTENT_DIR / 'notes.json'
CARDS_JSON = CONTENT_DIR / 'cards.json'
STANDARDS_HTML = ROOT_DIR / 'standards' / 'standards.html'

SCRIPTS_DIR = Path(__file__).resolve().parent
if str(SCRIPTS_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPTS_DIR))

import audit_content_acceptance as aca  # noqa: E402
import audit_tasks_vs_notes as atvn  # noqa: E402

FILE_EXTENSIONS = {
    'py', 'js', 'ts', 'jsx', 'tsx', 'html', 'htm', 'css', 'scss', 'json',
    'yml', 'yaml', 'toml', 'ini', 'cfg', 'conf', 'env', 'txt', 'md', 'rst',
    'csv', 'tsv', 'xml', 'sql', 'sh', 'bash', 'zsh', 'bat', 'ps1', 'log',
    'gz', 'tar', 'zip', 'bz2', 'xz', 'pdf', 'png', 'jpg', 'jpeg', 'svg',
    'webp', 'ico', 'db', 'sqlite', 'sqlite3', 'sock', 'pid', 'lock', 'bak',
    'pyc', 'pyo', 'so', 'dll', 'exe', 'whl', 'egg', 'com', 'org', 'net',
    'io', 'ru', 'dev', 'local', 'internal', 'example',
}

# Общеязыковые/примерные идентификаторы в <code>...</code>, не являющиеся проверяемым API
CARD_CODE_STOP = {
    'a', 'b', 'c', 'd', 'e', 'f', 'g', 'h', 'i', 'j', 'k', 'l', 'm', 'n',
    'o', 'p', 'q', 'r', 's', 't', 'u', 'v', 'w', 'x', 'y', 'z',
    'x1', 'x2', 'y1', 'y2', 'k1', 'k2', 'v1', 'v2', 'a1', 'a2', 'b1', 'b2',
    'fn', 'func', 'foo', 'bar', 'baz', 'qux', 'obj', 'val', 'vals', 'value',
    'values', 'key', 'keys', 'item', 'items', 'elem', 'elems', 'el', 'num',
    'nums', 'res', 'result', 'ret', 'ans', 'out', 'output', 'inp', 'data',
    'info', 'msg', 'err', 'exc', 'txt', 'text', 'line', 'lines', 'word',
    'words', 'char', 'chars', 'arr', 'lst', 'seq', 'col', 'row', 'rows',
    'mat', 'matrix', 'node', 'nodes', 'edge', 'edges', 'graph', 'tree',
    'root', 'left', 'right', 'mid', 'low', 'high', 'start', 'end', 'stop',
    'step', 'idx', 'index', 'pos', 'cnt', 'count', 'total', 'acc', 'cur',
    'curr', 'prev', 'nxt', 'tmp', 'temp', 'buf', 'flag', 'ok', 'done',
    'user', 'users', 'name', 'names', 'age', 'email', 'alice', 'bob', 'alex',
    'anna', 'john', 'ivan', 'petr', 'apple', 'banana', 'pie', 'cat', 'dog',
    'car', 'book', 'order', 'orders', 'item1', 'item2', 'product', 'products',
    'price', 'amount', 'balance', 'score', 'status', 'title', 'body', 'url',
    'path', 'file', 'files', 'dir', 'folder', 'app', 'api', 'srv', 'server',
    'client', 'req', 'resp', 'request', 'response', 'db', 'conn', 'cursor',
    'session', 'table', 'tables', 'col1', 'col2', 'id', 'ids', 'uid', 'pid',
    'sid', 'tid', 'pk', 'fk', 'my_list', 'my_dict', 'my_set', 'my_func',
    'my_class', 'my_obj', 'my_var', 'my_gen', 'my_iter', 'original', 'target',
    'source', 'src', 'dst', 'dest', 'new', 'old', 'first', 'second', 'last',
    'head', 'tail', 'top', 'bottom', 'size', 'length', 'width', 'height',
    'self', 'cls', 'args', 'kwargs', 'arg', 'kwarg', 'param', 'params',
    'true', 'false', 'none', 'pass', 'break', 'continue', 'return', 'def',
    'class', 'if', 'else', 'elif', 'for', 'while', 'in', 'not', 'and', 'or',
    'is', 'as', 'from', 'import', 'try', 'except', 'finally', 'with', 'raise',
    'del', 'assert', 'lambda', 'expr', 'cond', 'condition', 'iterable',
    'print', 'len', 'range', 'int', 'str', 'float', 'bool', 'list', 'dict',
    'set', 'tuple', 'type', 'object', 'sum', 'min', 'max', 'abs', 'round',
    'sorted', 'reversed', 'enumerate', 'zip', 'map', 'filter', 'any', 'all',
    'open', 'input', 'id', 'chr', 'ord', 'hex', 'bin', 'oct', 'pow', 'divmod',
    'example', 'com', 'org', 'net', 'localhost', 'http', 'https', 'www',
    'test', 'tests', 'main', 'module', 'pkg', 'package', 'utils', 'helper',
    'config', 'settings', 'service', 'repo', 'model', 'schema', 'router',
    'handler', 'worker', 'task', 'tasks', 'job', 'jobs', 'event', 'events',
    'queue', 'cache', 'store', 'state', 'ctx', 'context', 'wrapper', 'inner',
    'outer', 'child', 'parent', 'base', 'sub', 'derived', 'animal', 'dog',
    'person', 'point', 'rect', 'circle', 'shape', 'box', 'bag', 'stack',
    'heap', 'pool', 'lock', 'sem', 'token', 'secret', 'password', 'pwd',
    'hash', 'salt', 'payload', 'header', 'headers', 'cookie', 'cookies',
    'method', 'action', 'route', 'endpoint', 'host', 'port', 'addr', 'ip',
    'code', 'error', 'errors', 'detail', 'details', 'message', 'reason',
    'limit', 'offset', 'page', 'per_page', 'sort', 'order_by', 'group_by',
    'where', 'select', 'insert', 'update', 'delete', 'create', 'drop', 'alter',
    'into', 'values', 'set', 'from', 'join', 'on', 'as', 'by', 'asc', 'desc',
    'and', 'or', 'not', 'null', 'is', 'in', 'like', 'between', 'distinct',
    'get', 'post', 'put', 'patch', 'head', 'options', 'ok', 'created',
    'hello', 'world', 'python', 'sql', 'html', 'css', 'json', 'xml', 'utf',
    'ascii', 'bytes', 'byte', 'bit', 'bits', 'kb', 'mb', 'gb', 'ms', 'sec',
    'ns', 'us', 'hz', 'cpu', 'ram', 'io', 'os', 'db', 'ui', 'ux', 'ip',
    'tcp', 'udp', 'dns', 'tls', 'ssl', 'ssh', 'ftp', 'rpc', 'rest', 'crud',
    'orm', 'nosql', 'acid', 'cap', 'jwt', 'rbac', 'abac', 'cors', 'csrf',
    'xss', 'sqli', 'ddos', 'cdn', 'waf', 'lb', 'nat', 'vpn', 'ci', 'cd',
    'git', 'k8s', 'vm', 'sdk', 'cli', 'ide', 'gui', 'v1', 'v2', 'v3',
    'foo_bar', 'baz_qux', 'hello_world', 'my_app', 'project_name', 'my_project',
    'my_branch', 'feature', 'develop', 'master', 'origin', 'upstream',
    'salary', 'employees', 'employee', 'department', 'departments', 'manager',
    'manager_id', 'customer', 'customers', 'article', 'articles', 'post_id',
    'user_id', 'order_id', 'product_id', 'created_at', 'updated_at', 'is_active',
    'member', 'members', 'score1', 'score2', 'mykey', 'myhash', 'mylist',
    'myset', 'myzset', 'channel', 'topic', 'stream', 'group1', 'consumer1',
    'readme', 'document', 'report', 'archive', 'backup', 'image', 'container',
    'my_image', 'my_container', 'my_network', 'my_volume', 'my_service',
    'web', 'nginx', 'postgres', 'mysql', 'redis', 'mongo', 'kafka', 'rabbit',
    'calc', 'compute', 'process', 'run', 'exec', 'execute', 'fetch', 'load',
    'save', 'read', 'write', 'send', 'recv', 'connect', 'close', 'init',
    'setup', 'teardown', 'check', 'validate', 'parse', 'format', 'render',
    'build', 'clean', 'reset', 'clear', 'copy', 'clone', 'merge', 'split',
    'push', 'pop', 'peek', 'add', 'remove', 'append', 'extend', 'insert',
    'find', 'search', 'match', 'replace', 'strip', 'lower', 'upper', 'join',
    'keys', 'items', 'values', 'get', 'update', 'setdefault',
}

CPYTHON_OPCODES = {
    'LOAD_FAST', 'LOAD_GLOBAL', 'LOAD_DEREF', 'LOAD_CONST', 'LOAD_ATTR',
    'LOAD_METHOD', 'LOAD_NAME', 'LOAD_CLOSURE', 'STORE_FAST', 'STORE_GLOBAL',
    'STORE_DEREF', 'STORE_ATTR', 'STORE_NAME', 'DELETE_FAST', 'LIST_APPEND',
    'SET_ADD', 'MAP_ADD', 'BUILD_LIST', 'BUILD_TUPLE', 'BUILD_SET',
    'BUILD_MAP', 'BUILD_STRING', 'CALL_FUNCTION', 'CALL_METHOD', 'PRECALL',
    'RETURN_VALUE', 'YIELD_VALUE', 'YIELD_FROM', 'GET_ITER', 'FOR_ITER',
    'BINARY_ADD', 'BINARY_SUBTRACT', 'BINARY_MULTIPLY', 'BINARY_OP',
    'COMPARE_OP', 'POP_TOP', 'POP_JUMP_IF_FALSE', 'POP_JUMP_IF_TRUE',
    'JUMP_FORWARD', 'JUMP_BACKWARD', 'MAKE_FUNCTION', 'IMPORT_NAME',
    'RAISE_VARARGS', 'SETUP_FINALLY', 'RESUME', 'PUSH_NULL', 'KW_NAMES',
}

FRAMEWORK_AND_INFRA_APIS = {
    # Celery
    'shared_task', 'apply_async', 'delay', 'AsyncResult', 'chain', 'chord',
    'group', 'bind=True', 'self.retry', 'self.request', 'acks_late',
    'task_acks_late', 'worker_prefetch_multiplier', 'autoretry_for',
    'retry_backoff', 'max_retries', 'countdown', 'eta', 'soft_time_limit',
    'time_limit', 'CELERY_', 'celery -A', 'beat', 'flower', 'concurrency',
    # Django
    'QuerySet', 'TemplateView', 'ListView', 'DetailView', 'CreateView',
    'UpdateView', 'DeleteView', 'FormView', 'ModelForm', 'ModelAdmin',
    'template_name', 'context_object_name', 'object_list', 'get_queryset',
    'get_context_data', 'select_related', 'prefetch_related', 'bulk_create',
    'bulk_update', 'update_or_create', 'get_or_create', 'only', 'defer',
    'values_list', 'annotate', 'aggregate', 'Subquery', 'OuterRef',
    'Prefetch', 'Q', 'F', 'Count', 'Sum', 'Avg', 'Max', 'Min', 'Coalesce',
    'django-redis', 'django.core.cache', 'RedisCache', 'TextField',
    'CharField', 'IntegerField', 'ForeignKey', 'ManyToManyField',
    'OneToOneField', 'DateTimeField', 'JSONField', 'DecimalField',
    'BooleanField', 'UUIDField', 'SlugField', 'EmailField', 'ImageField',
    'FileField', 'AutoField', 'BigAutoField', 'related_name', 'on_delete',
    'CASCADE', 'PROTECT', 'SET_NULL', 'DO_NOTHING', 'makemigrations',
    'migrate', 'showmigrations', 'sqlmigrate', 'collectstatic', 'createsuperuser',
    'django.contrib', 'CSRF_TRUSTED_ORIGINS', 'ALLOWED_HOSTS', 'MIDDLEWARE',
    'INSTALLED_APPS', 'DATABASES', 'CACHES', 'TEMPLATES', 'STATIC_ROOT',
    'MEDIA_ROOT', 'csrf_token', 'extends', 'block', 'url', 'static',
    # Flask
    'Blueprint', 'current_app', 'jsonify', 'make_response', 'abort',
    'redirect', 'url_for', 'render_template', 'send_file', 'before_request',
    'after_request', 'teardown_request', 'teardown_appcontext', 'errorhandler',
    'app_context', 'test_request_context', 'request.args', 'request.form',
    'request.json', 'request.files', 'request.headers', 'request.cookies',
    'request.method', 'request.path', 'threading.local', 'ContextVar',
    'LocalProxy', 'Werkzeug', 'Flask', 'app.route', 'app.run',
    # FastAPI / Starlette / Pydantic / SQLAlchemy / Alembic
    'APIRouter', 'FastAPI', 'Depends', 'HTTPException', 'BackgroundTasks',
    'WebSocket', 'WebSocketDisconnect', 'StreamingResponse', 'FileResponse',
    'JSONResponse', 'HTMLResponse', 'RedirectResponse', 'PlainTextResponse',
    'UploadFile', 'Form', 'File', 'Query', 'Path', 'Header', 'Cookie', 'Body',
    'Security', 'OAuth2PasswordBearer', 'OAuth2PasswordRequestForm',
    'HTTPBearer', 'APIKeyHeader', 'CORSMiddleware', 'TrustedHostMiddleware',
    'GZipMiddleware', 'BaseHTTPMiddleware', 'TestClient', 'AsyncClient',
    'dependency_overrides', 'include_router', 'add_middleware', 'lifespan',
    'BaseModel', 'Field', 'ConfigDict', 'field_validator', 'model_validator',
    'computed_field', 'TypeAdapter', 'ValidationError', 'model_dump',
    'model_dump_json', 'model_validate', 'model_validate_json', 'model_copy',
    'model_json_schema', 'from_attributes', 'populate_by_name', 'alias_generator',
    'DeclarativeBase', 'Mapped', 'mapped_column', 'relationship', 'ForeignKey',
    'sessionmaker', 'async_sessionmaker', 'create_engine', 'create_async_engine',
    'AsyncSession', 'joinedload', 'selectinload', 'subqueryload', 'raiseload',
    'lazyload', 'noload', 'with_for_update', 'expire_on_commit', 'autoflush',
    'pool_size', 'max_overflow', 'pool_pre_ping', 'pool_recycle', 'alembic',
    'upgrade head', 'downgrade', 'autogenerate', 'revision', 'op.add_column',
    'op.create_table', 'op.create_index',
    # Redis / Kafka / RabbitMQ
    'redis-py', 'StrictRedis', 'SETEX', 'SETNX', 'MGET', 'MSET', 'INCR',
    'DECR', 'EXPIRE', 'TTL', 'PTTL', 'PERSIST', 'HSET', 'HGET', 'HGETALL',
    'HDEL', 'LPUSH', 'RPUSH', 'LPOP', 'RPOP', 'LRANGE', 'LLEN', 'BLPOP',
    'BRPOP', 'SADD', 'SREM', 'SMEMBERS', 'SISMEMBER', 'SCARD', 'SINTER',
    'SUNION', 'SDIFF', 'ZADD', 'ZREM', 'ZRANGE', 'ZREVRANGE', 'ZSCORE',
    'ZRANK', 'ZCARD', 'ZREMRANGEBYSCORE', 'ZINCRBY', 'PFADD', 'PFCOUNT',
    'XADD', 'XREAD', 'XREADGROUP', 'XACK', 'XGROUP', 'XLEN', 'PUBLISH',
    'SUBSCRIBE', 'PSUBSCRIBE', 'MULTI', 'EXEC', 'WATCH', 'DISCARD',
    'EVAL', 'EVALSHA', 'SCAN', 'KEYS', 'FLUSHDB', 'FLUSHALL', 'INFO',
    'SAVE', 'BGSAVE', 'AOF', 'RDB', 'allkeys-lru', 'volatile-lru',
    'noeviction', 'allkeys-lfu', 'maxmemory-policy',
    'basic_ack', 'basic_nack', 'basic_reject', 'basic_qos', 'prefetch_count',
    'dead-letter', 'x-dead-letter-exchange', 'fanout', 'direct', 'topic',
    'auto_offset_reset', 'enable_auto_commit', 'acks=all', 'min.insync.replicas',
    'consumer_group', 'partition', 'offset', 'rebalance',
    # SQL / PostgreSQL / MySQL / Oracle / MS SQL
    'ONLY_FULL_GROUP_BY', 'CURRENT_TIMESTAMP', 'FETCH FIRST', 'ROWS ONLY',
    'ROWNUM', 'SELECT TOP', 'EXPLAIN', 'ANALYZE', 'BUFFERS', 'VACUUM',
    'AUTOVACUUM', 'REINDEX', 'CLUSTER', 'CREATE INDEX', 'DROP INDEX',
    'CONCURRENTLY', 'USING GIN', 'USING GIST', 'USING BRIN', 'USING HASH',
    'USING BTREE', 'JSONB', 'HSTORE', 'TSVECTOR', 'TSQUERY', 'SERIAL',
    'BIGSERIAL', 'GENERATED ALWAYS', 'IDENTITY', 'ON CONFLICT', 'DO UPDATE',
    'DO NOTHING', 'RETURNING', 'UPSERT', 'MERGE INTO', 'SAVEPOINT',
    'ROLLBACK TO', 'FOR UPDATE', 'FOR SHARE', 'SKIP LOCKED', 'NOWAIT',
    'READ UNCOMMITTED', 'READ COMMITTED', 'REPEATABLE READ', 'SERIALIZABLE',
    'DISTINCT ON', 'GROUPING SETS', 'ROLLUP', 'CUBE', 'FILTER (WHERE',
    'WITH RECURSIVE', 'MATERIALIZED VIEW', 'REFRESH MATERIALIZED',
    'PARTITION BY', 'RANGE', 'LIST', 'HASH', 'pg_stat_activity',
    'pg_stat_statements', 'pg_locks', 'pg_advisory_lock', 'pgbouncer',
    'transaction pooling', 'session pooling', 'statement pooling',
    # Linux / Bash / Git / Docker / K8s / Nginx
    'printenv', 'export', 'source', 'bashrc', 'zshrc', 'profile', 'SHELL',
    'HOME', 'PATH', 'USER', 'PWD', 'LANG', 'chmod', 'chown', 'chgrp',
    'umask', 'sudo', 'su', 'grep', 'awk', 'sed', 'find', 'xargs', 'cut',
    'sort', 'uniq', 'wc', 'head', 'tail', 'less', 'cat', 'tee', 'tar',
    'gzip', 'gunzip', 'curl', 'wget', 'dig', 'nslookup', 'ping', 'traceroute',
    'ss', 'netstat', 'lsof', 'iptables', 'ufw', 'systemctl', 'journalctl',
    'crontab', 'cron', 'nohup', 'tmux', 'screen', 'strace', 'htop', 'top',
    'ps aux', 'kill -9', 'SIGTERM', 'SIGKILL', 'SIGHUP', 'SIGINT',
    'df -h', 'du -sh', 'free -m', 'uptime', 'dmesg', 'ulimit', 'symlink',
    'ln -s', 'rsync', 'scp', 'ssh-keygen', 'authorized_keys', '.gitignore',
    '.dockerignore', 'Dockerfile', 'docker-compose', 'compose.yaml',
    'FROM', 'RUN', 'CMD', 'ENTRYPOINT', 'COPY', 'ADD', 'WORKDIR', 'ENV',
    'ARG', 'EXPOSE', 'VOLUME', 'USER', 'HEALTHCHECK', 'LABEL', 'ONBUILD',
    'Deployment', 'StatefulSet', 'DaemonSet', 'ReplicaSet', 'ConfigMap',
    'Secret', 'Ingress', 'Service', 'ClusterIP', 'NodePort', 'LoadBalancer',
    'PersistentVolume', 'PersistentVolumeClaim', 'HorizontalPodAutoscaler',
    'livenessProbe', 'readinessProbe', 'startupProbe', 'resourceQuota',
    'proxy_pass', 'upstream', 'least_conn', 'ip_hash', 'keepalive',
    'client_max_body_size', 'proxy_read_timeout', 'proxy_connect_timeout',
    'proxy_set_header', 'limit_req_zone', 'limit_req', 'gzip_types',
    'try_files', 'location', 'server_name', 'ssl_certificate',
    # Testing / Observability
    'pytest', 'conftest.py', 'fixture', 'parametrize', 'monkeypatch',
    'tmp_path', 'capsys', 'caplog', 'mocker', 'MagicMock', 'AsyncMock',
    'PropertyMock', 'patch', 'patch.object', 'side_effect', 'return_value',
    'assert_called_once', 'assert_called_once_with', 'assert_awaited_once',
    'assert_not_called', 'autospec', 'spec_set', 'pytest.raises',
    'pytest.approx', 'pytest.mark', 'pytest.skip', 'pytest.xfail',
    'Counter', 'Gauge', 'Histogram', 'Summary', 'OpenTelemetry', 'Prometheus',
    'Grafana', 'Jaeger', 'Sentry', 'structlog', 'logging.getLogger',
    'StreamHandler', 'FileHandler', 'RotatingFileHandler', 'Formatter',
    # Python Core / pathlib / os / sys / gc / typing
    'os.getcwd', 'os.chdir', 'os.listdir', 'os.walk', 'os.scandir',
    'os.makedirs', 'os.remove', 'os.unlink', 'os.rmdir', 'os.rename',
    'os.replace', 'os.environ', 'os.getenv', 'os.path', 'os.sep',
    'os.fork', 'os.pipe', 'os.kill', 'os.cpu_count', 'os.urandom',
    'sys.path', 'sys.modules', 'sys.argv', 'sys.stdin', 'sys.stdout',
    'sys.stderr', 'sys.exit', 'sys.getsizeof', 'sys.getrefcount',
    'sys.setrecursionlimit', 'sys.getrecursionlimit', 'sys.intern',
    'sys.exc_info', 'sys.version_info', 'sys.maxsize', 'sys.flags',
    'gc.collect', 'gc.disable', 'gc.enable', 'gc.get_threshold',
    'gc.set_threshold', 'gc.get_referrers', 'gc.get_referents',
    'shutil.rmtree', 'shutil.copy2', 'shutil.copytree', 'shutil.move',
    'pathlib.Path', '.parts', '.stem', '.suffix', '.suffixes', '.parent',
    '.parents', '.name', '.anchor', '.resolve', '.relative_to',
    '.with_suffix', '.with_name', '.read_text', '.write_text',
    '.read_bytes', '.write_bytes', '.mkdir', '.unlink', '.rmdir',
    '.glob', '.rglob', '.iterdir', '.exists', '.is_file', '.is_dir',
    '__context__', '__cause__', '__traceback__', '__suppress_context__',
    '__notes__', '__class__', '__bases__', '__mro__', '__subclasses__',
    '__dict__', '__slots__', '__weakref__', '__wrapped__', '__annotations__',
    '__qualname__', '__module__', '__name__', '__doc__', '__all__',
    '__code__', '__closure__', '__defaults__', '__kwdefaults__', '__globals__',
    '__neg__', '__pos__', '__abs__', '__invert__', '__mul__', '__rmul__',
    '__truediv__', '__floordiv__', '__mod__', '__pow__', '__sub__',
    '__and__', '__or__', '__xor__', '__lshift__', '__rshift__',
    '__index__', '__int__', '__float__', '__complex__', '__bytes__',
    '__format__', '__sizeof__', '__copy__', '__deepcopy__', '__reduce__',
    '__getstate__', '__setstate__', '__instancecheck__', '__subclasscheck__',
    '__init_subclass__', '__set_name__', '__missing__', '__class_getitem__',
    '__prepare__', '__new__', '__del__', '__post_init__',
    'nonlocal', 'global', 'yield from', 'async with', 'async for',
    'bytearray', 'memoryview', 'frozenset', 'OrderedDict', 'ChainMap',
    'defaultdict', 'deque', 'namedtuple', 'NamedTuple', 'dataclass',
    'Protocol', 'TypeVar', 'Generic', 'ParamSpec', 'Literal', 'TypedDict',
    'Final', 'Annotated', 'TypeGuard', 'Never', 'Self', 'Concatenate',
    'ABC', 'abstractmethod', 'Enum', 'IntEnum', 'StrEnum', 'Flag',
    'WeakValueDictionary', 'WeakKeyDictionary', 'WeakSet', 'ref',
    'contextmanager', 'asynccontextmanager', 'suppress', 'ExitStack',
    'AsyncExitStack', 'lru_cache', 'cache', 'wraps', 'partial', 'reduce',
    'singledispatch', 'total_ordering', 'cmp_to_key', 'islice', 'groupby',
    'product', 'permutations', 'combinations', 'accumulate', 'tee',
    'zip_longest', 'cycle', 'repeat', 'starmap', 'batched', 'pairwise',
    'dropwhile', 'takewhile', 'compress', 'heappush', 'heappop', 'heapify',
    'heapreplace', 'heappushpop', 'nlargest', 'nsmallest', 'bisect_left',
    'bisect_right', 'insort', 'insort_left', 'insort_right', 'TopologicalSorter',
}

ALWAYS_TRACK_CARD_TOKENS = (
    set(atvn.SPECIAL_METHODS)
    | set(atvn.SPECIAL_DUNDERS)
    | set(atvn.SPECIAL_EXCEPTIONS)
    | set(atvn.SPECIAL_KWARGS)
    | CPYTHON_OPCODES
    | FRAMEWORK_AND_INFRA_APIS
)

# Слишком общие однословные токены, которые не проверяем сами по себе (если нет dotted/контекста)
AMBIGUOUS_SINGLE_TOKENS = {
    'get', 'set', 'add', 'sub', 'pop', 'clear', 'copy', 'update', 'values',
    'keys', 'items', 'object', 'type', 'str', 'int', 'list', 'dict', 'tuple',
    'open', 'id', 'len', 'iter', 'next', 'repr', 'match', 'case', 'time',
    'os', 'sys', 're', 'io', 'gc', 'dis', 'abc', 'enum', 'json', 'csv',
    'http', 'ssl', 'math', 'queue', 'array', 'types', 'signal', 'socket',
    'random', 'struct', 'pickle', 'shutil', 'select', 'field', 'cache',
    'patch', 'raises', 'execute', 'commit', 'rollback', 'refresh', 'expire',
    'flush', 'defer', 'alias', 'strict', 'slots', 'frozen', 'daemon', 'auto',
    'group', 'chain', 'beat', 'only', 'url', 'block', 'static', 'sort',
    'head', 'tail', 'cut', 'find', 'less', 'cat', 'tee', 'top', 'ps',
    'source', 'export', 'profile', 'HOME', 'PATH', 'USER', 'PWD', 'LANG',
    'RUN', 'CMD', 'ADD', 'COPY', 'ENV', 'ARG', 'LABEL', 'FROM', 'RANGE',
    'LIST', 'HASH', 'INFO', 'SAVE', 'KEYS', 'EXEC', 'WATCH', 'MULTI',
    'location', 'upstream', 'partition', 'offset', 'topic', 'direct',
    'Secret', 'Service', 'Form', 'File', 'Query', 'Path', 'Header', 'Cookie',
    'Body', 'Security', 'Count', 'Sum', 'Avg', 'Max', 'Min', 'Q', 'F',
    'Counter', 'Summary', 'ref', 'revision', 'downgrade', 'delay', 'eta',
    'countdown', 'repeat', 'cycle', 'compress', 'product', 'accumulate',
    'suppress', 'partial', 'reduce', 'wraps', 'compile', 'search', 'match',
    'sub', 'split', 'strip', 'join', 'format', 'render', 'send', 'close',
    'name', 'parent', 'parents', 'exists', 'resolve', 'anchor',
    'Lock', 'Event', 'Queue', 'Field', 'Final', 'Flag', 'Barrier',
    'Condition', 'Semaphore', 'RLock', 'Self', 'Never', 'Protocol',
}

# Базовые общепитоновские токены, которые в задачах продвинутых треков
# часто используются как вспомогательный клей и НЕ являются прикладным пробелом шпаргалки.
BASIC_GLUE_TASK_TOKENS = {
    'property', 'classmethod', 'staticmethod', 'time', 'random', 'copy',
    'deepcopy', 'math', 're', 'json', 'dumps', 'loads', 'datetime',
    'timedelta', 'timezone', 'uuid', 'uuid4', 'UUID', 'logging', 'io',
    'StringIO', 'BytesIO', 'typing', 'dataclass', 'field', 'asdict', 'Enum',
    'IntEnum', 'StrEnum', 'ABC', 'abstractmethod', 'AttributeError',
    'ZeroDivisionError', 'NotImplementedError', 'LookupError', 'OSError',
    'FileNotFoundError', 'TimeoutError', 'OverflowError', 'RecursionError',
    'StopIteration', 'KeyError', 'ValueError', 'TypeError', 'RuntimeError',
    '__init__', '__repr__', '__str__', '__len__', '__iter__', '__next__',
    '__eq__', '__hash__', '__lt__', '__le__', '__gt__', '__ge__', '__bool__',
    '__call__', '__getitem__', '__setitem__', '__contains__', '__enter__',
    '__exit__', '__aenter__', '__aexit__', 'async def', 'async with',
    'async for', 'global', ':=', 'encoding', 'newline', 'strict', 'default_factory',
    'frozen', 'slots', 'kw_only', 'maxsplit', 'ensure_ascii', 'sort_keys',
    'os', 'sys', 'pathlib', 'shutil', 'tempfile', 'hashlib', 'hmac', 'secrets',
    'base64', 'urllib', 'collections', 'functools', 'itertools', 'contextlib',
    'dataclasses', 'abc', 'enum', 'types', 'inspect', 'statistics', 'decimal',
    'fractions', 'operator', 'struct', 'zlib', 'gzip', 'csv', 'sqlite3',
    'execute', 'fetchone', 'fetchall', 'commit', 'rollback', 'search', 'findall',
    'sub', 'compile', 'hexdigest', 'digest', 'compare_digest', 'b64encode',
    'b64decode', 'isoformat', 'fromisoformat', 'strftime', 'strptime',
    'token_urlsafe', 'token_hex', 'getenv', 'read_text', 'write_text',
    'mkdir', 'unlink', 'parents', 'exist_ok', 'missing_ok',
    'splitlines', 'setdefault', 'issubset', 'PermissionError', 'bytearray',
    'executemany',
}

RU_STOP_WORDS = {
    'это', 'как', 'что', 'для', 'или', 'при', 'его', 'она', 'они', 'оно',
    'все', 'всё', 'так', 'уже', 'нет', 'если', 'чем', 'тем', 'том', 'чтобы',
    'когда', 'где', 'почему', 'зачем', 'какой', 'какая', 'какие', 'какого',
    'каком', 'какую', 'каким', 'можно', 'нужно', 'должен', 'должна', 'должно',
    'только', 'также', 'через', 'между', 'после', 'перед', 'вместо', 'внутри',
    'более', 'менее', 'очень', 'всегда', 'никогда', 'обычно', 'часто', 'редко',
    'может', 'могут', 'будет', 'будут', 'быть', 'есть', 'было', 'были',
    'является', 'называется', 'работает', 'используется', 'использовать',
    'позволяет', 'делает', 'создаёт', 'создает', 'вернёт', 'вернет', 'возвращает',
    'принимает', 'передаётся', 'передается', 'отличается', 'отличие', 'разница',
    'каков', 'какова', 'каковы', 'каких', 'какими', 'сколько', 'потому',
    'поэтому', 'однако', 'например', 'случае', 'случаях', 'код', 'кода',
    'коде', 'python', 'питон', 'объект', 'объекта', 'объектов', 'значение',
    'значения', 'значений', 'элемент', 'элемента', 'элементов', 'данные',
    'данных', 'метод', 'метода', 'методов', 'функция', 'функции', 'функций',
    'класс', 'класса', 'классов', 'тип', 'типа', 'типов', 'строка', 'строки',
    'список', 'списка', 'словарь', 'словаря', 'запрос', 'запроса', 'сервер',
    'сервера', 'клиент', 'клиента', 'система', 'системы', 'база', 'базы',
    'таблица', 'таблицы', 'файл', 'файла', 'память', 'памяти', 'время',
    'времени', 'ошибка', 'ошибки', 'исключение', 'исключения', 'поток',
    'потока', 'процесс', 'процесса', 'задача', 'задачи', 'пример', 'главная',
    'главное', 'основная', 'основное', 'основные', 'главные', 'происходит',
    'произойдёт', 'произойдет', 'означает', 'значит', 'нужен', 'нужна',
    'нужны', 'лучше', 'хуже', 'быстрее', 'медленнее', 'проще', 'который',
    'которая', 'которое', 'которые', 'которого', 'которой', 'которых',
    'которым', 'которыми', 'этого', 'этой', 'этим', 'этих', 'этом', 'эту',
    'этот', 'эта', 'эти', 'такой', 'такая', 'такое', 'такие', 'один',
    'одна', 'одно', 'одни', 'два', 'две', 'три', 'каждый', 'каждая', 'любой',
    'любая', 'любое', 'свой', 'своя', 'своё', 'свои', 'самый', 'самая',
    'самое', 'самые', 'без', 'под', 'над', 'про', 'раз', 'ещё', 'еще',
    'лишь', 'даже', 'ведь', 'тут', 'там', 'здесь', 'туда', 'сюда', 'куда',
    'откуда', 'пока', 'хотя', 'разве', 'неужели', 'именно', 'просто',
    'вопрос', 'ответ', 'правильно', 'неправильно', 'верно', 'неверно',
    'записи', 'запись', 'чтение', 'чтения', 'поиск', 'поиска', 'работа',
    'работы', 'работе', 'способ', 'способы', 'способов', 'вариант', 'варианты',
    'плюсы', 'минусы', 'преимущества', 'недостатки', 'особенность', 'особенности',
    'механизм', 'принцип', 'правило', 'правила', 'условие', 'условия',
    'сразу', 'сначала', 'потом', 'затем', 'далее', 'выше', 'ниже', 'больше',
    'меньше', 'первый', 'второй', 'третий', 'новый', 'новая', 'новое', 'новые',
    'старый', 'другой', 'другая', 'другое', 'другие', 'иной', 'сам', 'сама',
    'само', 'сами', 'весь', 'вся', 'всех', 'всем', 'всеми', 'нём', 'нем',
    'ней', 'них', 'ним', 'ними', 'него', 'неё', 'нее', 'себя', 'себе', 'собой',
}

# SQL паттерны для карточек: без контекстно-ложных EXCEPT (Python try/except) и INCLUDE (...) (FastAPI include_router)
SAFE_SQL_PATTERNS_FOR_CARDS = [
    (lbl, pat) for lbl, pat in atvn.SQL_PATTERNS
    if lbl not in {'EXCEPT', 'INCLUDE (...)'}
]
# Добавляем строгие регистрозависимые SQL-паттерны для EXCEPT/FETCH FIRST/ROWNUM/ONLY_FULL_GROUP_BY
EXTRA_SQL_CARD_PATTERNS = [
    ('SQL EXCEPT', r'\bSELECT\b[\s\S]{0,80}\bEXCEPT\b'),
    ('FETCH FIRST', r'\bFETCH\s+(?:FIRST|NEXT)\b'),
    ('ROWNUM', r'\bROWNUM\b'),
    ('SELECT TOP', r'\bSELECT\s+TOP\b'),
    ('ONLY_FULL_GROUP_BY', r'\bONLY_FULL_GROUP_BY\b'),
    ('CURRENT_TIMESTAMP', r'\bCURRENT_TIMESTAMP\b'),
    ('CREATE INDEX', r'\bCREATE\s+(?:UNIQUE\s+)?INDEX\b'),
]
ALL_CARD_PATTERNS = SAFE_SQL_PATTERNS_FOR_CARDS + EXTRA_SQL_CARD_PATTERNS + atvn.DOMAIN_PATTERNS


def _stem_word(w: str) -> str:
    w = w.lower().replace('ё', 'е')
    if len(w) <= 4:
        return w
    if re.match(r'^[а-я]+$', w):
        return w[:6] if len(w) >= 7 else w[:5]
    return w[:7] if len(w) >= 8 else w


def extract_semantic_stems(text: str) -> set[str]:
    clean = aca.strip_html(text)
    words = re.findall(r'[A-Za-zА-Яа-яЁё0-9_-]{3,}', clean)
    stems: set[str] = set()
    for w in words:
        wl = w.lower().replace('ё', 'е')
        if wl.isdigit() or wl in RU_STOP_WORDS:
            continue
        if re.match(r'^[a-z0-9_-]+$', wl) and len(wl) <= 2:
            continue
        stems.add(_stem_word(wl))
    return stems


def extract_code_snippets(raw_html_or_md: str) -> list[str]:
    out: list[str] = []
    for m in re.finditer(r'<code[^>]*>([\s\S]*?)</code>', raw_html_or_md, re.IGNORECASE):
        out.append(html_lib.unescape(re.sub(r'<[^>]+>', '', m.group(1))))
    for m in re.finditer(r'```[a-zA-Z0-9_-]*\n([\s\S]*?)```', raw_html_or_md):
        out.append(m.group(1))
    cleaned = re.sub(r'```[\s\S]*?```', ' ', raw_html_or_md)
    for m in re.finditer(r'`([^`\n]+)`', cleaned):
        out.append(m.group(1))
    return out


def extract_card_api_tokens(text: str) -> list[str]:
    """Извлекает значимые технические токены (API/dunder/SQL/HTTP/bytecode/CLI/framework) из ответа карточки."""
    found: list[str] = []
    seen: set[str] = set()

    def add(tok: str) -> None:
        t = tok.strip()
        if not t or t in seen:
            return
        seen.add(t)
        found.append(t)

    plain = aca.strip_html(text)

    # 1. SQL и Domain паттерны по тексту
    for label, pat in ALL_CARD_PATTERNS:
        flags = 0 if label == 'SQL EXCEPT' else re.IGNORECASE
        if re.search(pat, plain, flags):
            add(label)

    # 2. CPython опкоды по точному списку
    for m in re.finditer(r'\b([A-Z]{2,}_[A-Z0-9_]{2,})\b', plain):
        tok = m.group(1)
        if tok in CPYTHON_OPCODES:
            add(tok)

    # 3. Код-фрагменты (<code>...</code> и `...`)
    snippets = extract_code_snippets(text)
    for snip in snippets:
        # 3a. Dotted API (os.getcwd, django.core.cache, request.args, self.retry, models.TextField, threading.local)
        for m in re.finditer(r'\b([A-Za-z_][A-Za-z0-9_]*(?:\.[A-Za-z_][A-Za-z0-9_]*)+)\b', snip):
            full = m.group(1)
            parts = full.split('.')
            last = parts[-1]
            first = parts[0]
            # Игнорируем имена файлов/доменов (base.html, settings.json, file.txt, example.com)
            if last.lower() in FILE_EXTENSIONS:
                continue
            if full in ALWAYS_TRACK_CARD_TOKENS:
                add(full)
                continue
            if len(parts) >= 3 and first in {'django', 'django_redis', 'sqlalchemy', 'fastapi', 'starlette', 'pydantic', 'celery', 'flask', 'unittest', 'collections', 'itertools', 'functools', 'os', 'sys', 'pathlib', 'asyncio', 'concurrent', 'urllib', 'http', 'email', 'logging', 'importlib', 'typing'}:
                add(full)
                continue
            if first in atvn.TRACKED_IMPORTS and last not in CARD_CODE_STOP:
                add(full)
                continue
            if first in {'request', 'models', 'self', 'app', 'op', 'pytest', 'git', 'docker'} and last not in CARD_CODE_STOP:
                if f'{first}.{last}' in ALWAYS_TRACK_CARD_TOKENS or last in ALWAYS_TRACK_CARD_TOKENS or (first in {'request', 'models', 'op'} and len(last) >= 4):
                    add(full)
                    continue
            if last.startswith('__') and last.endswith('__') and len(last) > 4:
                add(last)
                continue
            if last in ALWAYS_TRACK_CARD_TOKENS and last not in AMBIGUOUS_SINGLE_TOKENS and last not in CARD_CODE_STOP:
                add(last)
                continue

        # 3b. Ведущая точка атрибута (`.parts`, `.stem`, `.suffix`, `.resolve`, `.gitignore`)
        for m in re.finditer(r'(?<![A-Za-z0-9_])(\.[a-z_][a-z0-9_]{3,})\b', snip):
            dot_tok = m.group(1)
            if dot_tok in ALWAYS_TRACK_CARD_TOKENS:
                add(dot_tok)

        # 3c. Dunder-методы и атрибуты (__len__, __hash__, __wrapped__, __slots__ и т.д.)
        for m in re.finditer(r'\b(__[a-zA-Z0-9_]+__)\b', snip):
            add(m.group(1))

        # 3d. Декораторы (@property, @lru_cache, @shared_task, @app.teardown_request)
        for m in re.finditer(r'@([A-Za-z_][A-Za-z0-9_.]*)', snip):
            dec = m.group(1)
            base_dec = dec.split('.')[-1]
            if base_dec in ALWAYS_TRACK_CARD_TOKENS or dec in ALWAYS_TRACK_CARD_TOKENS:
                add(base_dec)

        # 3e. Дефисные пакеты / опции (django-redis, redis-py, allkeys-lru, --concurrency, --cached)
        for m in re.finditer(r'\b([a-z][a-z0-9]*(?:-[a-z0-9]+)+)\b', snip):
            htok = m.group(1)
            if htok in ALWAYS_TRACK_CARD_TOKENS:
                add(htok)

        # 3f. Одиночные идентификаторы из ALWAYS_TRACK_CARD_TOKENS
        for m in re.finditer(r'\b([A-Za-z_][A-Za-z0-9_]*)\b', snip):
            tok = m.group(1)
            if tok in ALWAYS_TRACK_CARD_TOKENS and tok not in AMBIGUOUS_SINGLE_TOKENS:
                add(tok)

        # 3g. CLI-команды (git ..., docker ..., kubectl ..., celery ..., alembic ..., source ~/.bashrc, printenv)
        for m in re.finditer(
            r'\b(git\s+[a-z-]+(?:\s+--[a-z-]+)?|docker\s+[a-z-]+|kubectl\s+[a-z-]+|alembic\s+[a-z-]+|celery\s+-A|source\s+~/\.(?:bashrc|zshrc)|printenv\b|echo\s+\$\?)',
            snip,
            re.IGNORECASE,
        ):
            add(re.sub(r'\s+', ' ', m.group(1).strip()))

    # Убираем дубли (если уже есть `os.getcwd`, не дублируем `getcwd`; если есть `git bisect`, не дублируем `bisect`)
    composite_parts = set()
    for t in found:
        if '.' in t and not t.startswith('.'):
            for p in t.split('.'):
                composite_parts.add(p)
        if ' ' in t:
            for p in t.split():
                composite_parts.add(p)
    filtered = [t for t in found if t not in composite_parts]
    return filtered


def token_in_step(token: str, step_text: str, step_lower: str) -> bool:
    tok = token.strip()
    if not tok:
        return True
    if tok == 'SQL EXCEPT':
        return bool(re.search(r'\bEXCEPT\b', step_text))
    if tok.startswith('.'):
        return tok.lower() in step_lower or atvn.token_in_text(tok[1:], step_text, step_lower)
    if '.' in tok and ' ' not in tok:
        if tok.lower() in step_lower:
            return True
        parts = tok.split('.')
        # Для 2-частных вроде os.getcwd проверяем либо оба, либо полное
        if len(parts) == 2:
            lhs, rhs = parts
            if atvn.token_in_text(rhs, step_text, step_lower) and atvn.token_in_text(lhs, step_text, step_lower):
                return True
        else:
            # Для 3+ частных (django.core.cache, django_redis.cache.RedisCache)
            if atvn.token_in_text(parts[-1], step_text, step_lower) and atvn.token_in_text(parts[0], step_text, step_lower):
                return True
        return False
    if tok in CPYTHON_OPCODES:
        return bool(re.search(rf'(?<![A-Za-z0-9_]){re.escape(tok)}(?![A-Za-z0-9_])', step_text))
    if tok.startswith('git ') or tok.startswith('docker ') or tok.startswith('kubectl ') or tok.startswith('alembic '):
        parts = tok.lower().split()
        if tok.lower() in step_lower:
            return True
        # Например git diff --cached -> проверяем наличие git diff и --cached
        if len(parts) == 3 and f'{parts[0]} {parts[1]}' in step_lower and parts[2] in step_lower:
            return True
        return False
    return atvn.token_in_text(tok, step_text, step_lower)


def build_course_index(html_text: str) -> tuple[dict[str, dict[str, Any]], dict[str, dict[str, Any]], dict[str, dict[str, Any]]]:
    """Возвращает (note_meta, deck_meta, skill_meta) с эшелоном и юнитом."""
    unit_meta = aca.extract_unit_meta(html_text)
    masteries = aca.extract_mastery_objects(html_text)

    note_meta: dict[str, dict[str, Any]] = {}
    deck_meta: dict[str, dict[str, Any]] = {}
    skill_meta: dict[str, dict[str, Any]] = {}

    for m_name, m_obj in masteries.items():
        track = m_name.replace('_MASTERY', '').lower()
        for u in m_obj.get('units', []):
            uid = u['id']
            um = unit_meta.get(uid, {'tier': u.get('tier', 4), 'rank': 99})
            tier = um['tier']
            rank = um.get('rank', 99)
            for sk in u.get('skills', []):
                kids = list(sk.get('kIds') or sk.get('notes') or [])
                fids = list(sk.get('fIds') or sk.get('decks') or [])
                skill_meta[sk['id']] = {
                    'unitId': uid,
                    'unitTitle': u.get('title', ''),
                    'tier': tier,
                    'rank': rank,
                    'track': track,
                    'title': sk.get('title', ''),
                    'kIds': kids,
                    'fIds': fids,
                }
                for kid in kids:
                    if kid not in note_meta or tier < note_meta[kid]['tier']:
                        note_meta[kid] = {
                            'tier': tier, 'rank': rank, 'unitId': uid,
                            'track': track, 'skillId': sk['id'], 'skillTitle': sk.get('title', ''),
                        }
                for fid in fids:
                    if fid not in deck_meta or tier < deck_meta[fid]['tier']:
                        deck_meta[fid] = {
                            'tier': tier, 'rank': rank, 'unitId': uid,
                            'track': track, 'skillId': sk['id'], 'kIds': kids,
                        }
    return note_meta, deck_meta, skill_meta


def prepare_notes_index(notes_data: dict[str, Any]) -> dict[str, dict[str, Any]]:
    idx: dict[str, dict[str, Any]] = {}
    for nid, nobj in notes_data.items():
        steps_info = []
        all_parts = [nobj.get('title', '')]
        for s_i, st in enumerate(nobj.get('steps', [])):
            st_title = st.get('title', '')
            st_html = st.get('html', '')
            st_plain = f'{st_title} {aca.strip_html(st_html)}'
            st_low = st_plain.lower()
            st_stems = extract_semantic_stems(st_plain)
            st_title_stems = extract_semantic_stems(st_title)
            steps_info.append({
                'idx': s_i,
                'title': st_title,
                'plain': st_plain,
                'lower': st_low,
                'stems': st_stems,
                'title_stems': st_title_stems,
            })
            all_parts.append(st_plain)
        full_plain = ' '.join(all_parts)
        idx[nid] = {
            'id': nid,
            'title': nobj.get('title', ''),
            'steps': steps_info,
            'full_plain': full_plain,
            'full_lower': full_plain.lower(),
            'full_stems': extract_semantic_stems(full_plain),
        }
    return idx


def score_step_semantic(q_stems: set[str], a_stems: set[str], rescue_stems: set[str], step_info: dict[str, Any]) -> float:
    st_stems = step_info['stems']
    title_stems = step_info['title_stems']
    raw = 0.0
    raw += 2.2 * len(a_stems & st_stems)
    raw += 1.0 * len(q_stems & st_stems)
    raw += 2.8 * len(rescue_stems & st_stems)
    raw += 3.5 * len((a_stems | q_stems | rescue_stems) & title_stems)
    # Нормализуем на длину шага, чтобы длинные параграфы не перетягивали короткие точные
    denom = (len(st_stems) + 18) ** 0.35
    return raw / denom


def has_strong_title_anchor(q_raw: str, step_title: str) -> bool:
    """Проверяет, совпадает ли главный технический термин вопроса прямо с заголовком текущего шага."""
    title_low = step_title.lower()
    # Проверяем код-токены вопроса
    for snip in extract_code_snippets(q_raw):
        for tok in re.findall(r'@?[A-Za-z_][A-Za-z0-9_.-]{2,}', snip):
            tl = tok.lower().lstrip('@')
            if tl in CARD_CODE_STOP or len(tl) <= 2:
                continue
            if re.search(rf'(?<![a-z0-9_]){re.escape(tl)}(?![a-z0-9_])', title_low):
                return True
    # Проверяем яркие англоязычные термины/аббревиатуры в вопросе (OCP, LSP, DIP, SRP, Money, Facade, Singleton, slice, yield from)
    plain_q = aca.strip_html(q_raw)
    for tok in re.findall(r'\b(?:[A-Z]{2,}|[A-Z][a-z]+[A-Z][A-Za-z]*|[a-z]+_[a-z_]+|yield from|async with|async for)\b', plain_q):
        tl = tok.lower()
        if tl in {'api', 'sql', 'http', 'url', 'ram', 'cpu', 'web', 'cli', 'ide', 'orm', 'json', 'html', 'css'}:
            continue
        if re.search(rf'(?<![a-z0-9_]){re.escape(tl)}(?![a-z0-9_])', title_low):
            return True
    return False


def audit_cards(
    cards_data: dict[str, Any],
    notes_idx: dict[str, dict[str, Any]],
    note_meta: dict[str, dict[str, Any]],
    deck_meta: dict[str, dict[str, Any]],
    tier_filter: str,
    note_filter: str | None,
) -> dict[str, Any]:
    results = {
        'total': 0,
        'oob': [],
        'exact_ok': 0,
        'api_misaligned': [],
        'semantic_misaligned': [],
        'split_across_steps': [],
        'missing_in_note': [],
        'semantic_weak': [],
        'by_tier': defaultdict(lambda: {
            'total': 0, 'exact_ok': 0, 'oob': 0, 'api_misaligned': 0,
            'semantic_misaligned': 0, 'split_across_steps': 0, 'missing_in_note': 0,
            'semantic_weak': 0,
        }),
        'missing_by_note': defaultdict(lambda: {
            'noteId': '', 'title': '', 'tier': 4, 'unitId': '?', 'track': '?',
            'cards': [], 'missing_tokens': set(),
        }),
    }

    for fid, deck in cards_data.items():
        d_info = deck_meta.get(fid, {'tier': 4, 'unitId': '?', 'track': '?', 'kIds': []})
        for c_idx, card in enumerate(deck.get('cards', [])):
            nid = str(card.get('noteId') or '')
            step_idx = card.get('noteStepIndex')
            n_meta = note_meta.get(nid, d_info)
            tier = n_meta.get('tier', d_info.get('tier', 4))
            uid = n_meta.get('unitId', d_info.get('unitId', '?'))
            track = n_meta.get('track', d_info.get('track', '?'))

            if tier_filter != 'all' and str(tier) != tier_filter:
                continue
            if note_filter and nid != note_filter:
                continue

            results['total'] += 1
            results['by_tier'][tier]['total'] += 1

            n_entry = notes_idx.get(nid)
            if not n_entry or not isinstance(step_idx, int) or step_idx < 0 or step_idx >= len(n_entry['steps']):
                results['oob'].append({
                    'deckId': fid, 'cardIdx': c_idx, 'noteId': nid,
                    'noteStepIndex': step_idx, 'tier': tier, 'unitId': uid,
                    'q': aca.strip_html(card.get('q', ''))[:100],
                })
                results['by_tier'][tier]['oob'] += 1
                continue

            steps = n_entry['steps']
            cur_step = steps[step_idx]
            q_raw = str(card.get('q') or '')
            a_raw = str(card.get('a') or '')
            rescue_raw = str(card.get('rescueTerm') or '')

            ans_tokens = extract_card_api_tokens(a_raw)
            q_stems = extract_semantic_stems(q_raw)
            a_stems = extract_semantic_stems(a_raw)
            r_stems = extract_semantic_stems(rescue_raw)

            if ans_tokens:
                cur_present = [t for t in ans_tokens if token_in_step(t, cur_step['plain'], cur_step['lower'])]
                cur_missing = [t for t in ans_tokens if t not in cur_present]

                if not cur_missing:
                    results['exact_ok'] += 1
                    results['by_tier'][tier]['exact_ok'] += 1
                    continue

                note_missing = [t for t in cur_missing if not token_in_step(t, n_entry['full_plain'], n_entry['full_lower'])]

                if note_missing:
                    same_skill_hits = []
                    for alt_k in d_info.get('kIds', []):
                        if alt_k != nid and alt_k in notes_idx:
                            alt_n = notes_idx[alt_k]
                            if all(token_in_step(t, alt_n['full_plain'], alt_n['full_lower']) for t in ans_tokens):
                                same_skill_hits.append(alt_k)

                    item = {
                        'deckId': fid, 'cardIdx': c_idx, 'noteId': nid,
                        'noteStepIndex': step_idx, 'stepTitle': cur_step['title'],
                        'tier': tier, 'unitId': uid, 'track': track,
                        'missing_in_note': note_missing,
                        'all_ans_tokens': ans_tokens,
                        'same_skill_alt_notes': same_skill_hits,
                        'q': aca.strip_html(q_raw)[:120],
                        'a': aca.strip_html(a_raw)[:140],
                    }
                    results['missing_in_note'].append(item)
                    results['by_tier'][tier]['missing_in_note'] += 1
                    g = results['missing_by_note'][nid]
                    g['noteId'] = nid
                    g['title'] = n_entry['title']
                    g['tier'] = tier
                    g['unitId'] = uid
                    g['track'] = track
                    g['cards'].append(f'{fid}[{c_idx}]')
                    for t in note_missing:
                        g['missing_tokens'].add(t)
                    continue

                cur_anchored = has_strong_title_anchor(q_raw, cur_step['title'])
                best_idx = step_idx
                best_key = (len(cur_present), score_step_semantic(q_stems, a_stems, r_stems, cur_step))
                best_hits = len(cur_present)

                for s in steps:
                    hits = sum(1 for t in ans_tokens if token_in_step(t, s['plain'], s['lower']))
                    sem = score_step_semantic(q_stems, a_stems, r_stems, s)
                    key = (hits, sem)
                    if key > best_key:
                        best_key = key
                        best_idx = s['idx']
                        best_hits = hits

                best_anchored = has_strong_title_anchor(q_raw, steps[best_idx]['title'])
                allow_move = (not cur_anchored) or (len(cur_present) == 0 and best_anchored)

                if best_idx != step_idx and best_hits > len(cur_present) and allow_move:
                    results['api_misaligned'].append({
                        'deckId': fid, 'cardIdx': c_idx, 'noteId': nid,
                        'currentStep': step_idx, 'bestStep': best_idx,
                        'currentStepTitle': cur_step['title'],
                        'bestStepTitle': steps[best_idx]['title'],
                        'tier': tier, 'unitId': uid, 'track': track,
                        'cur_hits': f'{len(cur_present)}/{len(ans_tokens)}',
                        'best_hits': f'{best_hits}/{len(ans_tokens)}',
                        'cur_missing': cur_missing,
                        'q': aca.strip_html(q_raw)[:110],
                    })
                    results['by_tier'][tier]['api_misaligned'] += 1
                else:
                    results['split_across_steps'].append({
                        'deckId': fid, 'cardIdx': c_idx, 'noteId': nid,
                        'noteStepIndex': step_idx, 'stepTitle': cur_step['title'],
                        'tier': tier, 'unitId': uid, 'track': track,
                        'cur_hits': f'{len(cur_present)}/{len(ans_tokens)}',
                        'cur_missing': cur_missing,
                        'q': aca.strip_html(q_raw)[:110],
                    })
                    results['by_tier'][tier]['split_across_steps'] += 1
            else:
                if len(steps) > 1:
                    cur_anchored = has_strong_title_anchor(q_raw, cur_step['title'])
                    cur_sem = score_step_semantic(q_stems, a_stems, r_stems, cur_step)
                    cur_ans_ov = len((a_stems | r_stems) & cur_step['stems'])
                    best_idx = step_idx
                    best_sem = cur_sem
                    for s in steps:
                        sem = score_step_semantic(q_stems, a_stems, r_stems, s)
                        if sem > best_sem:
                            best_sem = sem
                            best_idx = s['idx']
                    best_ans_ov = len((a_stems | r_stems) & steps[best_idx]['stems'])

                    if (
                        best_idx != step_idx
                        and not cur_anchored
                        and cur_ans_ov <= 1
                        and best_ans_ov >= 3
                        and best_sem >= max(3.2, cur_sem * 2.2)
                    ):
                        results['semantic_misaligned'].append({
                            'deckId': fid, 'cardIdx': c_idx, 'noteId': nid,
                            'currentStep': step_idx, 'bestStep': best_idx,
                            'currentStepTitle': cur_step['title'],
                            'bestStepTitle': steps[best_idx]['title'],
                            'tier': tier, 'unitId': uid, 'track': track,
                            'cur_sem': round(cur_sem, 1), 'best_sem': round(best_sem, 1),
                            'q': aca.strip_html(q_raw)[:110],
                            'a': aca.strip_html(a_raw)[:110],
                        })
                        results['by_tier'][tier]['semantic_misaligned'] += 1
                        continue

                cur_sem_final = score_step_semantic(q_stems, a_stems, r_stems, cur_step)
                full_overlap = len((a_stems | r_stems) & n_entry['full_stems'])
                if len(a_stems) >= 3 and full_overlap == 0 and cur_sem_final < 2.0:
                    results['semantic_weak'].append({
                        'deckId': fid, 'cardIdx': c_idx, 'noteId': nid,
                        'noteStepIndex': step_idx, 'stepTitle': cur_step['title'],
                        'tier': tier, 'unitId': uid, 'track': track,
                        'cur_sem': round(cur_sem_final, 1),
                        'q': aca.strip_html(q_raw)[:110],
                        'a': aca.strip_html(a_raw)[:120],
                    })
                    results['by_tier'][tier]['semantic_weak'] += 1
                else:
                    results['exact_ok'] += 1
                    results['by_tier'][tier]['exact_ok'] += 1

    return results


def is_basic_glue_token(tok: str, track: str, skill_id: str) -> bool:
    if track == 'py':
        return tok in {
            '__init__', '__repr__', '__str__', 'ZeroDivisionError', 'AttributeError',
            'NotImplementedError', 'LookupError', 'ValueError', 'TypeError', 'KeyError',
            'RuntimeError', 'StopIteration', 'time', 'random', 'math',
        }
    return tok in BASIC_GLUE_TASK_TOKENS


def audit_tasks(
    notes_idx: dict[str, dict[str, Any]],
    skill_meta: dict[str, dict[str, Any]],
    tier_filter: str,
    note_filter: str | None,
) -> dict[str, Any]:
    results = {
        'total': 0,
        'oob': [],
        'exact_ok': 0,
        'misaligned_step': [],
        'split_across_steps': [],
        'link_gap': [],
        'applied_local_gap': [],
        'basic_glue_only': [],
        'by_tier': defaultdict(lambda: {
            'total': 0, 'exact_ok': 0, 'oob': 0, 'misaligned_step': 0,
            'split_across_steps': 0, 'link_gap': 0, 'applied_local_gap': 0,
            'basic_glue_only': 0,
        }),
        'by_track': defaultdict(lambda: {
            'total': 0, 'exact_ok': 0, 'misaligned_step': 0,
            'split_across_steps': 0, 'link_gap': 0, 'applied_local_gap': 0,
            'basic_glue_only': 0,
        }),
    }

    track_files = sorted(p for p in TASKS_DIR.glob('*.json') if p.name != 'manifest.json')
    for tf in track_files:
        track = tf.stem
        tasks = json.loads(tf.read_text(encoding='utf-8'))
        for t in tasks:
            sk_id = str(t.get('skillId') or '')
            sk_info = skill_meta.get(sk_id, {'unitId': '?', 'tier': 4, 'kIds': [], 'title': ''})
            tier = sk_info['tier']
            uid = sk_info['unitId']
            nid = str(t.get('noteId') or '')
            step_idx = t.get('noteStepIndex')

            if tier_filter != 'all' and str(tier) != tier_filter:
                continue
            if note_filter and nid != note_filter:
                continue

            results['total'] += 1
            results['by_tier'][tier]['total'] += 1
            results['by_track'][track]['total'] += 1

            n_entry = notes_idx.get(nid)
            if not n_entry or not isinstance(step_idx, int) or step_idx < 0 or step_idx >= len(n_entry['steps']):
                results['oob'].append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'noteId': nid, 'noteStepIndex': step_idx, 'title': t.get('title', ''),
                })
                results['by_tier'][tier]['oob'] += 1
                continue

            steps = n_entry['steps']
            cur_step = steps[step_idx]
            reqs = atvn.extract_task_requirements(t)
            req_tokens = [tok for tok, _, _ in reqs]

            title_stems = extract_semantic_stems(str(t.get('title') or ''))
            desc_stems = extract_semantic_stems(str(t.get('desc') or ''))

            def has_tok(tok: str, txt: str, low: str) -> bool:
                if tok == 'posonly /':
                    return ('позиционн' in low) or (' /,' in txt) or (' /)' in txt)
                return atvn.token_in_text(tok, txt, low)

            cur_present = [tok for tok in req_tokens if has_tok(tok, cur_step['plain'], cur_step['lower'])]
            cur_missing = [tok for tok in req_tokens if tok not in cur_present]
            applied_req = [tok for tok in req_tokens if not is_basic_glue_token(tok, track, sk_id)]
            cur_applied_present = [tok for tok in applied_req if tok in cur_present]
            cur_anchored = has_strong_title_anchor(str(t.get('title') or ''), cur_step['title'])

            if not cur_missing:
                if not req_tokens and len(steps) > 1 and not cur_anchored:
                    cur_sem = score_step_semantic(title_stems, desc_stems, set(), cur_step)
                    cur_ov = len((title_stems | desc_stems) & cur_step['stems'])
                    best_idx = step_idx
                    best_sem = cur_sem
                    for s in steps:
                        sem = score_step_semantic(title_stems, desc_stems, set(), s)
                        if sem > best_sem:
                            best_sem = sem
                            best_idx = s['idx']
                    best_ov = len((title_stems | desc_stems) & steps[best_idx]['stems'])
                    if best_idx != step_idx and cur_ov <= 1 and best_ov >= 3 and best_sem >= max(3.5, cur_sem * 2.3):
                        results['misaligned_step'].append({
                            'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                            'skillId': sk_id, 'noteId': nid,
                            'currentStep': step_idx, 'bestStep': best_idx,
                            'currentStepTitle': cur_step['title'],
                            'bestStepTitle': steps[best_idx]['title'],
                            'reason': f'semantic ({cur_sem:.1f} -> {best_sem:.1f})',
                            'title': t.get('title', ''),
                        })
                        results['by_tier'][tier]['misaligned_step'] += 1
                        results['by_track'][track]['misaligned_step'] += 1
                        continue
                results['exact_ok'] += 1
                results['by_tier'][tier]['exact_ok'] += 1
                results['by_track'][track]['exact_ok'] += 1
                continue

            in_note_missing = [tok for tok in cur_missing if has_tok(tok, n_entry['full_plain'], n_entry['full_lower'])]
            not_in_note = [tok for tok in cur_missing if tok not in in_note_missing]

            best_idx = step_idx
            best_applied_hits = len(cur_applied_present)
            best_hits = len(cur_present)
            best_sem = score_step_semantic(title_stems, desc_stems, set(), cur_step)
            for s in steps:
                app_hits = sum(1 for tok in applied_req if has_tok(tok, s['plain'], s['lower']))
                hits = sum(1 for tok in req_tokens if has_tok(tok, s['plain'], s['lower']))
                sem = score_step_semantic(title_stems, desc_stems, set(), s)
                if (app_hits, hits, sem) > (best_applied_hits, best_hits, best_sem):
                    best_applied_hits = app_hits
                    best_hits = hits
                    best_sem = sem
                    best_idx = s['idx']

            best_anchored = has_strong_title_anchor(str(t.get('title') or ''), steps[best_idx]['title'])
            allow_task_move = (not cur_anchored) or (len(cur_applied_present) == 0 and best_anchored)

            if best_idx != step_idx and best_applied_hits > len(cur_applied_present) and allow_task_move:
                results['misaligned_step'].append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'skillId': sk_id, 'noteId': nid,
                    'currentStep': step_idx, 'bestStep': best_idx,
                    'currentStepTitle': cur_step['title'],
                    'bestStepTitle': steps[best_idx]['title'],
                    'reason': f'applied_api {len(cur_applied_present)}/{len(applied_req)} -> {best_applied_hits}/{len(applied_req)}',
                    'cur_missing': cur_missing,
                    'not_in_note': not_in_note,
                    'title': t.get('title', ''),
                })
                results['by_tier'][tier]['misaligned_step'] += 1
                results['by_track'][track]['misaligned_step'] += 1
                continue

            # Если все прикладные токены уже есть в текущем шаге, а не хватает только glue-токенов
            cur_applied_missing = [tok for tok in applied_req if tok not in cur_applied_present]
            if not cur_applied_missing and applied_req:
                results['basic_glue_only'].append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'skillId': sk_id, 'noteId': nid, 'noteStepIndex': step_idx,
                    'glue_tokens': cur_missing,
                    'title': t.get('title', ''),
                })
                results['by_tier'][tier]['basic_glue_only'] += 1
                results['by_track'][track]['basic_glue_only'] += 1
                continue

            if not not_in_note:
                results['split_across_steps'].append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'skillId': sk_id, 'noteId': nid, 'noteStepIndex': step_idx,
                    'stepTitle': cur_step['title'],
                    'cur_missing': cur_missing, 'title': t.get('title', ''),
                })
                results['by_tier'][tier]['split_across_steps'] += 1
                results['by_track'][track]['split_across_steps'] += 1
                continue

            skill_kids = [k for k in sk_info.get('kIds', []) if k != nid and k in notes_idx]
            sk_txt = ' '.join(notes_idx[k]['full_plain'] for k in skill_kids)
            sk_low = sk_txt.lower()
            in_sibling = [tok for tok in not_in_note if has_tok(tok, sk_txt, sk_low)]
            still_missing = [tok for tok in not_in_note if tok not in in_sibling]

            applied_missing = [tok for tok in still_missing if not is_basic_glue_token(tok, track, sk_id)]
            applied_sibling = [tok for tok in in_sibling if not is_basic_glue_token(tok, track, sk_id)]

            if applied_missing:
                results['applied_local_gap'].append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'skillId': sk_id, 'noteId': nid, 'noteStepIndex': step_idx,
                    'stepTitle': cur_step['title'],
                    'applied_missing': applied_missing,
                    'glue_missing': [tok for tok in still_missing if tok not in applied_missing],
                    'sibling_missing': in_sibling,
                    'title': t.get('title', ''),
                })
                results['by_tier'][tier]['applied_local_gap'] += 1
                results['by_track'][track]['applied_local_gap'] += 1
            elif applied_sibling:
                alt_notes = [
                    k for k in skill_kids
                    if all(has_tok(tok, notes_idx[k]['full_plain'], notes_idx[k]['full_lower']) for tok in applied_sibling)
                ]
                results['link_gap'].append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'skillId': sk_id, 'noteId': nid, 'noteStepIndex': step_idx,
                    'stepTitle': cur_step['title'],
                    'sibling_tokens': applied_sibling,
                    'alt_notes': alt_notes,
                    'title': t.get('title', ''),
                })
                results['by_tier'][tier]['link_gap'] += 1
                results['by_track'][track]['link_gap'] += 1
            else:
                results['basic_glue_only'].append({
                    'id': t['id'], 'track': track, 'tier': tier, 'unitId': uid,
                    'skillId': sk_id, 'noteId': nid, 'noteStepIndex': step_idx,
                    'glue_tokens': not_in_note,
                    'title': t.get('title', ''),
                })
                results['by_tier'][tier]['basic_glue_only'] += 1
                results['by_track'][track]['basic_glue_only'] += 1

    return results


def main() -> int:
    if hasattr(sys.stdout, 'reconfigure'):
        sys.stdout.reconfigure(encoding='utf-8')
    else:
        sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

    parser = argparse.ArgumentParser(description='Аудитор прямых шпаргалок (noteId + noteStepIndex) карточек и задач')
    parser.add_argument('--tier', default='all', choices=['1', '2', '3', '4', 'all'], help='Фильтр эшелона')
    parser.add_argument('--only', default='all', choices=['cards', 'tasks', 'all'], help='Что проверять')
    parser.add_argument('--note', help='Детальный отчёт по конкретному noteId (например: К-001)')
    parser.add_argument('--json-out', help='Сохранить полный JSON-отчёт в файл')
    args = parser.parse_args()

    html_text = STANDARDS_HTML.read_text(encoding='utf-8')
    note_meta, deck_meta, skill_meta = build_course_index(html_text)
    notes_data = json.loads(NOTES_JSON.read_text(encoding='utf-8'))
    notes_idx = prepare_notes_index(notes_data)

    out_payload: dict[str, Any] = {}

    if args.only in ('cards', 'all'):
        cards_data = json.loads(CARDS_JSON.read_text(encoding='utf-8'))
        c_res = audit_cards(cards_data, notes_idx, note_meta, deck_meta, args.tier, args.note)
        tot = max(1, c_res['total'])
        print('=' * 84)
        print(f'АУДИТ ПРЯМЫХ ШПАРГАЛОК КАРТОЧЕК (noteId + noteStepIndex) | Карточек: {c_res["total"]}')
        print('=' * 84)
        print(f'  1. Битые noteId / OOB:                       {len(c_res["oob"]):4d}')
        print(f'  2. 100% точно в открываемом параграфе:       {c_res["exact_ok"]:4d} ({c_res["exact_ok"]/tot*100:5.1f}%)')
        print(f'  3. Сбитый noteStepIndex (API в др. шаге):    {len(c_res["api_misaligned"]):4d} ({len(c_res["api_misaligned"])/tot*100:5.1f}%)')
        print(f'  4. Сбитый noteStepIndex (смысл в др. шаге):  {len(c_res["semantic_misaligned"]):4d} ({len(c_res["semantic_misaligned"])/tot*100:5.1f}%)')
        print(f'  5. Размазано по 2+ шагам того же конспекта:  {len(c_res["split_across_steps"]):4d} ({len(c_res["split_across_steps"])/tot*100:5.1f}%)')
        print(f'  6. НЕТ API в целевом конспекте (GAP):        {len(c_res["missing_in_note"]):4d} ({len(c_res["missing_in_note"])/tot*100:5.1f}%) [конспектов: {len(c_res["missing_by_note"])}]')
        print(f'  7. Слабая смысловая связь (текст без API):   {len(c_res["semantic_weak"]):4d} ({len(c_res["semantic_weak"])/tot*100:5.1f}%)')

        print('\n--- КАРТОЧКИ ПО ЭШЕЛОНАМ ---')
        for tier in sorted(c_res['by_tier']):
            s = c_res['by_tier'][tier]
            t_c = max(1, s['total'])
            print(
                f'  Эшелон {tier}: всего {s["total"]:4d} | OK {s["exact_ok"]:4d} ({s["exact_ok"]/t_c*100:5.1f}%) '
                f'| API-сдвиг {s["api_misaligned"]:3d} | Смысл-сдвиг {s["semantic_misaligned"]:3d} '
                f'| Split {s["split_across_steps"]:2d} | GAP {s["missing_in_note"]:3d} | Слаб.смысл {s["semantic_weak"]:2d}'
            )

        sorted_notes = sorted(
            c_res['missing_by_note'].values(),
            key=lambda g: (g['tier'], -len(g['cards']), g['noteId']),
        )
        print(f'\n--- ТОП КОНСПЕКТОВ С ПРОБЕЛАМИ КАРТОЧЕК (показано до 30 из {len(sorted_notes)}) ---')
        for g in sorted_notes[:30]:
            toks = ', '.join(sorted(g['missing_tokens']))[:70]
            print(f'  [Э{g["tier"]}|U{g["unitId"]}|{g["track"]:7s}] {g["noteId"]} ({len(g["cards"]):2d} карт.): {g["title"][:36]:36s} -> {toks}')

        if args.note:
            print(f'\n--- ДЕТАЛИ ПО {args.note} (КАРТОЧКИ) ---')
            for cat_name in ('api_misaligned', 'semantic_misaligned', 'split_across_steps', 'missing_in_note', 'semantic_weak'):
                items = c_res[cat_name]
                if items:
                    print(f'  [{cat_name}] ({len(items)}):')
                    for it in items:
                        print(f'    {it}')

        out_payload['cards'] = {
            'total': c_res['total'],
            'exact_ok': c_res['exact_ok'],
            'oob': c_res['oob'],
            'api_misaligned': c_res['api_misaligned'],
            'semantic_misaligned': c_res['semantic_misaligned'],
            'split_across_steps': c_res['split_across_steps'],
            'missing_in_note': c_res['missing_in_note'],
            'semantic_weak': c_res['semantic_weak'],
            'by_tier': {str(k): v for k, v in sorted(c_res['by_tier'].items())},
            'missing_by_note': [
                {
                    'noteId': g['noteId'], 'title': g['title'], 'tier': g['tier'],
                    'unitId': g['unitId'], 'track': g['track'],
                    'cards': g['cards'], 'missing_tokens': sorted(g['missing_tokens']),
                }
                for g in sorted_notes
            ],
        }

    if args.only in ('tasks', 'all'):
        t_res = audit_tasks(notes_idx, skill_meta, args.tier, args.note)
        tot = max(1, t_res['total'])
        print('\n' + '=' * 84)
        print(f'АУДИТ ПРЯМЫХ ШПАРГАЛОК ЗАДАЧ ZEN IDE (noteId + noteStepIndex) | Задач: {t_res["total"]}')
        print('=' * 84)
        print(f'  1. Битые noteId / OOB:                       {len(t_res["oob"]):4d}')
        print(f'  2. 100% точно в открываемом параграфе:       {t_res["exact_ok"]:4d} ({t_res["exact_ok"]/tot*100:5.1f}%)')
        print(f'  3. Базовый клей Python (не прикладной GAP):  {len(t_res["basic_glue_only"]):4d} ({len(t_res["basic_glue_only"])/tot*100:5.1f}%)')
        print(f'  4. Сбитый noteStepIndex (есть лучший шаг):   {len(t_res["misaligned_step"]):4d} ({len(t_res["misaligned_step"])/tot*100:5.1f}%)')
        print(f'  5. Размазано по 2+ шагам того же конспекта:  {len(t_res["split_across_steps"]):4d} ({len(t_res["split_across_steps"])/tot*100:5.1f}%)')
        print(f'  6. Прикладной LINK_GAP (в соседн. консп.):   {len(t_res["link_gap"]):4d} ({len(t_res["link_gap"])/tot*100:5.1f}%)')
        print(f'  7. Прикладной LOCAL_GAP (нет в целевом):     {len(t_res["applied_local_gap"]):4d} ({len(t_res["applied_local_gap"])/tot*100:5.1f}%)')

        print('\n--- ЗАДАЧИ ПО ЭШЕЛОНАМ ---')
        for tier in sorted(t_res['by_tier']):
            s = t_res['by_tier'][tier]
            t_c = max(1, s['total'])
            print(
                f'  Эшелон {tier}: всего {s["total"]:3d} | OK {s["exact_ok"]:3d} ({s["exact_ok"]/t_c*100:5.1f}%) '
                f'| Клей {s["basic_glue_only"]:3d} | Сдвиг {s["misaligned_step"]:3d} '
                f'| Split {s["split_across_steps"]:2d} | LinkGap {s["link_gap"]:2d} | AppliedGap {s["applied_local_gap"]:3d}'
            )

        print('\n--- ЗАДАЧИ ПО ТРЕКАМ ---')
        for tr, s in sorted(t_res['by_track'].items()):
            print(
                f'  {tr:8s}: всего {s["total"]:3d} | OK {s["exact_ok"]:3d} | Клей {s["basic_glue_only"]:3d} '
                f'| Сдвиг {s["misaligned_step"]:2d} | Split {s["split_across_steps"]:2d} '
                f'| LinkGap {s["link_gap"]:2d} | AppliedGap {s["applied_local_gap"]:2d}'
            )

        if args.note:
            print(f'\n--- ДЕТАЛИ ПО {args.note} (ЗАДАЧИ) ---')
            for cat_name in ('misaligned_step', 'split_across_steps', 'link_gap', 'applied_local_gap'):
                items = t_res[cat_name]
                if items:
                    print(f'  [{cat_name}] ({len(items)}):')
                    for it in items:
                        print(f'    {it}')

        out_payload['tasks'] = {
            'total': t_res['total'],
            'exact_ok': t_res['exact_ok'],
            'oob': t_res['oob'],
            'misaligned_step': t_res['misaligned_step'],
            'split_across_steps': t_res['split_across_steps'],
            'link_gap': t_res['link_gap'],
            'applied_local_gap': t_res['applied_local_gap'],
            'basic_glue_only': t_res['basic_glue_only'],
            'by_tier': {str(k): v for k, v in sorted(t_res['by_tier'].items())},
            'by_track': dict(t_res['by_track']),
        }

    if args.json_out:
        Path(args.json_out).write_text(json.dumps(out_payload, ensure_ascii=False, indent=2), encoding='utf-8')
        print(f'\nПолный JSON-отчёт сохранён: {args.json_out}')

    return 0


if __name__ == '__main__':
    raise SystemExit(main())
