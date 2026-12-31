import math
import threading
import time
from collections import OrderedDict
from collections.abc import Callable


class TokenBucketRateLimiter:
    """Лёгкий потокобезопасный in-memory rate limiter по алгоритму token bucket (LRU per-scope)."""

    def __init__(
        self,
        clock: Callable[[], float] = time.monotonic,
        max_entries: int = 2048,
        stale_ttl_seconds: float = 3600.0,
    ) -> None:
        self._clock = clock
        self._max_entries = max(16, max_entries)
        self._stale_ttl = stale_ttl_seconds
        self._lock = threading.Lock()
        self._buckets: dict[str, OrderedDict[str, tuple[float, float]]] = {}

    def _evict_scope(self, scope_map: OrderedDict[str, tuple[float, float]], now: float) -> None:
        if len(scope_map) < self._max_entries:
            return
        cutoff = now - self._stale_ttl
        while scope_map:
            _oldest_key, (_tokens, last_ts) = next(iter(scope_map.items()))
            if last_ts < cutoff or len(scope_map) >= self._max_entries:
                scope_map.popitem(last=False)
            else:
                break

    def consume(
        self,
        scope: str,
        client_id: str,
        capacity: int,
        refill_per_sec: float,
    ) -> tuple[bool, int]:
        """Списывает 1 токен. Возвращает (allowed, retry_after_seconds)."""
        cap = max(1.0, float(capacity))
        rate = max(0.001, float(refill_per_sec))
        now = self._clock()

        with self._lock:
            scope_map = self._buckets.get(scope)
            if scope_map is None:
                scope_map = OrderedDict()
                self._buckets[scope] = scope_map
            prev = scope_map.get(client_id)
            if prev is None:
                self._evict_scope(scope_map, now)
                tokens = cap
            else:
                prev_tokens, last_ts = prev
                elapsed = max(0.0, now - last_ts)
                tokens = min(cap, prev_tokens + elapsed * rate)
                scope_map.move_to_end(client_id)

            if tokens >= 1.0:
                scope_map[client_id] = (tokens - 1.0, now)
                return True, 0

            scope_map[client_id] = (tokens, now)
            wait_sec = (1.0 - tokens) / rate
            return False, max(1, math.ceil(wait_sec))

    def reset(self) -> None:
        """Сбрасывает все бакеты (используется в unit-тестах)."""
        with self._lock:
            self._buckets.clear()


rate_limiter = TokenBucketRateLimiter()
