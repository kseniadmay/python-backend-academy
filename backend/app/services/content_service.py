import logging
from typing import Any

from backend.app.core.config import read_json_file, settings

logger = logging.getLogger('academy.content')


class ContentService:
    def __init__(self) -> None:
        self.content_dir = settings.DATA_DIR / 'content'
        self._manifest: dict[str, Any] | None = None
        self._notes: dict[str, Any] | None = None
        self._cards: dict[str, Any] | None = None
        self._tasks: list[dict[str, Any]] | None = None

    def _load_json(self, file_name: str, default: Any = None) -> Any:
        return read_json_file(self.content_dir / file_name, default=default, logger=logger)

    def get_manifest(self) -> dict[str, Any]:
        if self._manifest is None:
            data = self._load_json('manifest.json')
            self._manifest = data or {
                'version': '1.0.0',
                'totalTasks': 401,
                'totalNotes': 238,
                'totalDecks': 287,
                'modules': []
            }
        return self._manifest

    def get_notes(self) -> dict[str, Any]:
        if self._notes is None:
            self._notes = self._load_json('notes.json', default={}) or {}
        return self._notes

    def get_note(self, note_id: str) -> dict[str, Any] | None:
        return self.get_notes().get(note_id)

    def get_cards(self) -> dict[str, Any]:
        if self._cards is None:
            self._cards = self._load_json('cards.json', default={}) or {}
        return self._cards

    def get_deck(self, deck_id: str) -> dict[str, Any] | None:
        return self.get_cards().get(deck_id)

    def get_tasks(
        self,
        level: int | None = None,
        topic: str | None = None
    ) -> list[dict[str, Any]]:
        if self._tasks is None:
            self._tasks = self._load_json('tasks.json', default=[]) or []

        results = self._tasks
        if level is not None:
            results = [t for t in results if t.get('level') == level]
        if topic:
            topic_lower = topic.lower()
            results = [t for t in results if topic_lower in t.get('topic', '').lower()]
        return results

    def get_task(self, task_id: int) -> dict[str, Any] | None:
        for t in self.get_tasks():
            if t.get('id') == task_id:
                return t
        return None

    def search(self, query: str, limit: int = 20) -> list[dict[str, Any]]:
        q = query.strip().lower()
        if not q:
            return []

        results = []
        for cid, note in self.get_notes().items():
            if q in note.get('title', '').lower():
                results.append({
                    'type': 'note',
                    'id': cid,
                    'title': note.get('title'),
                    'snippet': f'Конспект {cid}'
                })
                if len(results) >= limit:
                    return results

        for t in self.get_tasks():
            if q in t.get('title', '').lower() or q in t.get('desc', '').lower():
                results.append({
                    'type': 'task',
                    'id': t.get('id'),
                    'title': t.get('title'),
                    'snippet': f"Задача #{t.get('id')} ({t.get('tier')})"
                })
                if len(results) >= limit:
                    return results

        return results


content_service = ContentService()
