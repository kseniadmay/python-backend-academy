import json
from pathlib import Path
from typing import Any

import pytest

from backend.app.services.sync_merge import merge_academy_states

_FIXTURE_PATH = Path(__file__).resolve().parents[2] / 'tests' / 'fixtures' / 'sync_golden_cases.json'
_CASES = json.loads(_FIXTURE_PATH.read_text(encoding='utf-8'))['cases']


@pytest.mark.parametrize('tc', _CASES, ids=[c['name'] for c in _CASES])
def test_sync_golden_case(tc: dict[str, Any]) -> None:
    merged = merge_academy_states(tc['base'], tc['incoming'])
    exp = tc['expected']
    if exp.get('noReplacementChar'):
        assert '\ufffd' not in json.dumps(merged, ensure_ascii=False)
    for scalar in (
        'xp',
        'streak',
        'bestStreak',
        'resetEpoch',
        'theme',
        'selectedEchelon',
        'pathViewMode',
        'dayCutoffHour',
        'lastRoute',
        'utShowExplanations',
        'srsSolvedResetAt',
        'stage1Unit11CardsSeeded',
        'stage1Unit11TasksSeeded',
        'hrPitchDraft',
    ):
        if scalar in exp:
            assert merged[scalar] == exp[scalar]
    for map_key in ('hrReadNotes', 'hrNoteChunkPos', 'hrTermRatings', 'hrQDrafts'):
        if map_key in exp:
            assert merged[map_key] == exp[map_key]
    for dead_key in exp.get('removedKeys', []):
        assert dead_key not in merged
    for list_key in ('readNotes', 'reviewedDecks', 'completedTasks'):
        if list_key in exp:
            assert merged[list_key] == exp[list_key]
    for item in exp.get('readNotesContains', []):
        assert item in merged['readNotes']
    for item in exp.get('reviewedDecksContains', []):
        assert item in merged['reviewedDecks']
    for item in exp.get('completedTasksContains', []):
        assert item in merged['completedTasks']
    for k, v in exp.get('skillMastery', {}).items():
        assert merged['skillMastery'][k] == v
    for k, v in exp.get('dailyXpByDate', {}).items():
        assert merged['dailyXpByDate'][k] == v
    for k, v in exp.get('cardSrsIntervals', {}).items():
        assert merged['cardSrs'][k]['interval'] == v
    for k, v in exp.get('noteSrsSteps', {}).items():
        assert merged['noteSrs'][k]['step'] == v
    if 'bugReportsCount' in exp:
        assert len(merged['bugReports']) == exp['bugReportsCount']
