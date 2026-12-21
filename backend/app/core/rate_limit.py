import math
import threading
import time
from collections.abc import Callable


class TokenBucketRateLimiter:
    """Лёгкий потокобезопасный in-memory rate limiter по алгоритму token bucket."""

    def __init__(
        self,
        clock: Callable[[], float] = time.monotonic,
        max_entries: int = 2048,
        stale_ttl_seconds: float = 3600.0,
    ) -> None:
        self._clock = clock
        self._max_entries = max_entries
        self._stale_ttl = stale_ttl_seconds
        self._lock = threading.Lock()
        self._buckets: dict[tuple[str, str], tuple[float, float]] = {}

    def _evict_stale(self, now: float) -> None:
        if len(self._buckets) < self._max_entries:
            return
        cutoff = now - self._stale_ttl
        stale_keys = [key for key, (_tokens, last_ts) in self._buckets.items() if last_ts < cutoff]
        for key in stale_keys:
            self._buckets.pop(key, None)
        if len(self._buckets) >= self._max_entries:
            # Удаляем самую старую половину записей при переполнении
            ordered = sorted(self._buckets.items(), key=lambda item: item[1][1])
            for key, _val in ordered[: len(ordered) // 2]:
                self._buckets.pop(key, None)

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
        key = (scope, client_id)

        with self._lock:
            self._evict_stale(now)
            prev = self._buckets.get(key)
            if prev is None:
                tokens = cap
            else:
                prev_tokens, last_ts = prev
                elapsed = max(0.0, now - last_ts)
                tokens = min(cap, prev_tokens + elapsed * rate)

            if tokens >= 1.0:
                self._buckets[key] = (tokens - 1.0, now)
                return True, 0

            self._buckets[key] = (tokens, now)
            wait_sec = (1.0 - tokens) / rate
            return False, max(1, math.ceil(wait_sec))

    def reset(self) -> None:
        """Сбрасывает все бакеты (используется в unit-тестах)."""
        with self._lock:
            self._buckets.clear()


rate_limiter = TokenBucketRateLimiter()
