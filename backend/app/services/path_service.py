from typing import Any, Dict, List, Optional

from backend.app.schemas.path import (
    ChapterMeta,
    EchelonProgression,
    PathOverviewResponse,
    PathUnitNode,
)
from backend.app.services.content_service import content_service
from backend.app.services.sync_service import sync_service

MODULE_META: Dict[int, Dict[str, str]] = {
    0: {'title': 'Карьера и HR', 'short_title': 'Карьера и HR', 'track': 'hr'},
    1: {'title': 'Python Core', 'short_title': 'Python Core', 'track': 'python'},
    2: {'title': 'Web и HTTP', 'short_title': 'Web и HTTP', 'track': 'web'},
    3: {'title': 'Backend и API', 'short_title': 'Backend', 'track': 'backend'},
    4: {'title': 'Алгоритмы и структуры данных', 'short_title': 'Алгоритмы', 'track': 'algorithms'},
    5: {'title': 'Базы данных и SQL', 'short_title': 'Базы данных', 'track': 'databases'},
    6: {'title': 'Архитектура и System Design', 'short_title': 'Архитектура', 'track': 'architecture'},
    7: {'title': 'Инфраструктура и DevOps', 'short_title': 'Инфраструктура', 'track': 'infra'},
}

UNIT_TITLES: Dict[str, str] = {
    '0.1': 'Резюме, GitHub и отклики',
    '0.2': 'Самопрезентация и рассказ о проектах',
    '0.3': 'Поведенческие вопросы STAR и мотивация',
    '0.4': 'Техвопросы HR по чек-листу, ожидания и торг по офферу',
    '1.1': 'Базовый синтаксис',
    '1.2': 'Функции',
    '1.3': 'Итераторы и генераторы',
    '1.4': 'ООП базовое',
    '1.5': 'ООП продвинутое',
    '1.6': 'Типизация',
    '1.7': 'Память и исключения',
    '1.8': 'Конкурентность',
    '1.9': 'Инструменты',
    '2.1': 'Сетевой фундамент',
    '2.2': 'HTTP-протокол и Real-Time',
    '2.3': 'REST API и веб-контракты',
    '2.4': 'Веб-безопасность',
    '3.1': 'Фреймворк FastAPI и Pydantic v2',
    '3.2': 'Фреймворк Django и ORM',
    '3.3': 'Фреймворк Django REST Framework (DRF)',
    '3.4': 'Микрофреймворк Flask',
    '3.5': 'Аутентификация, авторизация и криптозащита',
    '3.6': 'Слоистая архитектура, транзакции и кэширование',
    '3.7': 'Отказоустойчивые интеграции, очереди и Rate Limiting',
    '3.8': 'Файлы и S3, 12-Factor, Observability и тестирование API',
    '4.1': 'Сложность алгоритмов',
    '4.2': 'Массивы и строки',
    '4.3': 'Списки, стек и очередь',
    '4.4': 'Деревья, куча и хэш',
    '4.5': 'Графы',
    '4.6': 'Поиск, сортировки и DP',
    '5.1': 'SQL основы',
    '5.2': 'SQL продвинутый',
    '5.3': 'Проектирование БД',
    '5.4': 'Транзакции',
    '5.5': 'ORM и миграции',
    '5.6': 'NoSQL и кэш',
    '6.1': 'Принципы проектирования',
    '6.2': 'Слои приложения',
    '6.3': 'Порождающие паттерны',
    '6.4': 'Поведенческие паттерны',
    '6.5': 'Структурные паттерны',
    '6.6': 'Архитектура и System Design',
    '7.1': 'Git',
    '7.2': 'Docker основы',
    '7.3': 'Docker продвинутый',
    '7.4': 'CI/CD',
    '7.5': 'Linux и Unix',
    '7.6': 'Очереди и мониторинг',
}

ECHELONS_CONFIG: List[Dict[str, Any]] = [
    {
        'id': 1,
        'key': 'start',
        'title': 'Эшелон 1 · Старт',
        'subtitle': 'Первый сервис, GitHub и отклики: Python база, Git, SQL основы, HTTP/REST, FastAPI, ORM и Docker',
        'units': ['1.1', '1.2', '1.4', '1.7', '7.1', '5.1', '2.2', '2.3', '3.1', '5.5', '7.2', '0.1', '0.2'],
    },
    {
        'id': 2,
        'key': 'junior',
        'title': 'Эшелон 2 · Junior',
        'subtitle': 'Боевой бэкенд, БД и первые офферы: async, pytest, SQL/транзакции, Redis, Auth/JWT, алгоритмы и STAR',
        'units': ['1.3', '1.8', '1.9', '5.2', '5.4', '5.6', '3.5', '3.6', '4.1', '4.2', '0.3', '0.4'],
    },
    {
        'id': 3,
        'key': 'junior_plus',
        'title': 'Эшелон 3 · Junior+',
        'subtitle': 'Продакшен, сети, CI/CD и глубина: продвинутый Python, OWASP, SOLID, S3, Linux, Docker и деревья',
        'units': ['1.5', '1.6', '5.3', '2.1', '2.4', '6.1', '3.8', '7.5', '7.3', '7.4', '4.3', '4.4'],
    },
    {
        'id': 4,
        'key': 'middle_bigtech',
        'title': 'Эшелон 4 · Middle и BigTech',
        'subtitle': 'System Design, графы/DP и второй стек: брокеры, Clean/DDD, паттерны GoF, Django/DRF и Flask',
        'units': ['3.7', '7.6', '6.2', '6.3', '6.4', '6.5', '6.6', '4.5', '4.6', '3.2', '3.3', '3.4'],
    },
]


class PathService:
    """
    Сервис расчёта и управления прогрессией интерактивной Тропы обучения (4 волны, 49 юнитов).
    """

    def _get_mastered_unit_ids(self) -> List[str]:
        sync_record = sync_service.read_sync_record()
        user_state = (sync_record.get('bundle', {}).get('academyState', {})) if sync_record else {}
        mastered = user_state.get('mastered', [])
        passed_tests = user_state.get('passedUnitTests', [])
        combined: List[str] = []
        if isinstance(mastered, list):
            combined.extend(str(m) for m in mastered)
        if isinstance(passed_tests, list):
            combined.extend(str(u) for u in passed_tests)
        return combined

    def get_echelon_progression(self, echelon_id: int) -> EchelonProgression:
        config = next((e for e in ECHELONS_CONFIG if e['id'] == echelon_id), ECHELONS_CONFIG[0])
        mastered_ids = set(self._get_mastered_unit_ids())

        chapters_meta: List[ChapterMeta] = []
        nodes: List[PathUnitNode] = []
        unit_counter = 1
        active_found = False
        active_unit_id: Optional[str] = None

        segments: List[Dict[str, Any]] = []
        for uid in config['units']:
            mod_num = int(uid.split('.')[0])
            if not segments or segments[-1]['num'] != mod_num:
                meta = MODULE_META[mod_num]
                segments.append({
                    'num': mod_num,
                    'title': meta['title'],
                    'short_title': meta['short_title'],
                    'track': meta['track'],
                    'units': [],
                })
            segments[-1]['units'].append(uid)

        for seg in segments:
            ch_num = seg['num']
            seg_units = seg['units']
            chapters_meta.append(
                ChapterMeta(
                    num=ch_num,
                    title=seg['title'],
                    short_title=seg['short_title'],
                    track=seg['track'],
                    unit_count=len(seg_units),
                )
            )

            for u_idx, uid in enumerate(seg_units):
                is_mastered = (
                    uid in mastered_ids
                    or f'unit_{uid}' in mastered_ids
                    or f'unit_{unit_counter}' in mastered_ids
                )

                if is_mastered:
                    status = 'mastered'
                elif not active_found:
                    status = 'active'
                    active_found = True
                    active_unit_id = uid
                else:
                    status = 'locked'

                is_gate = (u_idx == len(seg_units) - 1)
                title = UNIT_TITLES.get(uid, f'{seg["short_title"]} · Урок {u_idx + 1}')

                nodes.append(
                    PathUnitNode(
                        id=uid,
                        title=title,
                        unit_num=unit_counter,
                        chapter_num=ch_num,
                        echelon=echelon_id,
                        status=status,
                        is_gate=is_gate,
                        notes_count=2 if ch_num == 0 else 4,
                        cards_count=24 if ch_num == 0 else 20,
                        tasks_count=0 if ch_num == 0 else 4,
                    )
                )
                unit_counter += 1

        total_units = len(nodes)
        mastered_count = sum(1 for n in nodes if n.status == 'mastered')
        pct = round(mastered_count / total_units * 100) if total_units > 0 else 0

        if not active_unit_id and nodes:
            active_unit_id = nodes[0].id

        return EchelonProgression(
            echelon_id=echelon_id,
            title=config['title'],
            subtitle=config['subtitle'],
            total_units=total_units,
            mastered_units=mastered_count,
            progress_pct=pct,
            active_unit_id=active_unit_id,
            chapters=chapters_meta,
            nodes=nodes,
        )

    def get_overview(self) -> PathOverviewResponse:
        echelons = [self.get_echelon_progression(e['id']) for e in ECHELONS_CONFIG]
        total_units = sum(e.total_units for e in echelons)
        total_mastered = sum(e.mastered_units for e in echelons)
        overall_pct = round(total_mastered / total_units * 100) if total_units > 0 else 0

        # Определение текущего активного эшелона (первый, в котором прогресс < 100%)
        active_ech = 1
        for e in echelons:
            if e.progress_pct < 100:
                active_ech = e.echelon_id
                break

        return PathOverviewResponse(
            ok=True,
            total_units=total_units,
            total_mastered=total_mastered,
            overall_progress_pct=overall_pct,
            active_echelon_id=active_ech,
            echelons=echelons,
        )


path_service = PathService()
