"""A restored trace must survive subsequent edits in the original store."""

import sqlite3
from contextlib import closing
from pathlib import Path

from tests.support import failed_order_run

from undoom.store.sqlite import SqliteStore


def test_snapshot_is_independent_after_reopening(tmp_path: Path) -> None:
    source = tmp_path / "source.sqlite"
    snapshot = tmp_path / "restored.sqlite"
    store = SqliteStore(source)
    run = failed_order_run()
    store.save_run(run)
    with closing(sqlite3.connect(source)) as live, closing(sqlite3.connect(snapshot)) as dest:
        live.backup(dest)
        assert dest.execute("PRAGMA integrity_check").fetchone() == ("ok",)
    original = run.failure_reason
    run.failure_reason = "changed after backup"
    store.save_run(run)
    restored = SqliteStore(snapshot)
    found = restored.get_run(run.id)
    assert found is not None
    assert found.failure_reason == original
    assert found.steps == run.steps
    assert found.unexpected_tools == ["refund_order"]
    assert len(restored.list_runs()) == 1
    assert SqliteStore(source).get_run(run.id) == run
