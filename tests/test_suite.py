import pytest
from tests.support import failed_order_run

from examples.order_lookup.fake import provider
from examples.order_lookup.prompts import BUGGY, FIXED
from undoom.errors import PromoteError
from undoom.models import Verdict
from undoom.replay.changeset import build_changeset
from undoom.replay.engine import replay_run
from undoom.suite.files import load_cases, write_case
from undoom.suite.promote import promote_replay
from undoom.suite.report import render_json, render_junit, render_text
from undoom.suite.runner import run_suite


def test_promote_and_suite(tmp_path) -> None:
    source = failed_order_run()
    replay = replay_run(source, build_changeset(prompt_text=FIXED), provider=provider())
    assert replay.verdict == Verdict.fixed
    case = promote_replay(replay, source, name="no-unsolicited-refund", expect_tools=True)
    path = write_case(case, tmp_path)
    assert path.name == "no-unsolicited-refund.json"
    loaded = load_cases(tmp_path)
    assert loaded[0].expectation.absent_tools == ["refund_order"]
    assert loaded[0].expectation.required_tool_sequence == ["lookup_order"]
    report = run_suite(tmp_path, provider=provider())
    assert report.failed == 0
    assert "PASS no-unsolicited-refund" in render_text(report)
    assert '"passed": 1' in render_json(report)
    junit = render_junit(report)
    assert "<testcase" in junit
    assert "no-unsolicited-refund" in junit

    loaded[0].changeset.prompt_text = BUGGY
    write_case(loaded[0], tmp_path)
    failed = run_suite(tmp_path, provider=provider())
    assert failed.failed == 1
    assert "refund_order" in failed.cases[0].message
    assert "<failure" in render_junit(failed)


def test_promote_refuses_a_failure() -> None:
    source = failed_order_run()
    replay = replay_run(source, build_changeset(prompt_text=BUGGY), provider=provider())
    assert replay.verdict == Verdict.still_failing
    with pytest.raises(PromoteError):
        promote_replay(replay, source, name="still-bad")


def test_malformed_suite_fails_without_exposing_payload(tmp_path) -> None:
    (tmp_path / "broken.json").write_text('{"messages":"secret-content"}')
    report = run_suite(tmp_path, provider=provider())
    assert report.failed == 1
    assert "broken.json" in render_text(report)
    assert "secret-content" not in render_json(report)


def test_junit_control_characters(tmp_path) -> None:
    from xml.etree.ElementTree import fromstring

    report = run_suite(tmp_path, provider=provider(), case_name="a\x00b")
    assert fromstring(render_junit(report)).get("errors") == "1"


def test_no_clobber_on_duplicate(tmp_path) -> None:
    source = failed_order_run()
    replay = replay_run(source, build_changeset(prompt_text=FIXED), provider=provider())
    case = promote_replay(replay, source, name="existing")
    path = write_case(case, tmp_path, replace=False)
    before = path.read_bytes()
    case.changeset.prompt_text = BUGGY
    with pytest.raises(PromoteError, match="already exists"):
        write_case(case, tmp_path, replace=False)
    assert path.read_bytes() == before
    assert list(tmp_path.iterdir()) == [path]


def failing_lookup(order_id: str) -> None:
    raise ValueError(order_id)


def test_new_tool_failure_blocks_replay_and_suite(tmp_path) -> None:
    from tests.support import Scripted

    from undoom.models import ModelResponse, ToolCall

    def script():
        return Scripted(
            [
                ModelResponse(
                    text=None,
                    tool_calls=[
                        ToolCall(id="one", name="lookup_order", arguments={"order_id": "1042"})
                    ],
                ),
                ModelResponse(text="done", tool_calls=[]),
            ]
        )

    source = failed_order_run()
    change = build_changeset(
        tool_name="lookup_order", tool_entrypoint="tests.test_suite:failing_lookup"
    )
    bad = replay_run(source, change, provider=script())
    assert bad.verdict == Verdict.error
    good = replay_run(source, build_changeset(prompt_text=FIXED), provider=provider())
    case = promote_replay(good, source, name="lookup")
    case.changeset = change
    write_case(case, tmp_path)
    assert run_suite(tmp_path, provider=script()).failed == 1


def test_reordered_tools_require_an_explicit_sequence(tmp_path) -> None:
    source = failed_order_run()
    source.unexpected_tools = []
    replay = replay_run(source, build_changeset(prompt_text=FIXED), provider=provider())
    # Keep all source tool names, but change their order. No absent-tool assertion is possible.
    from undoom.models import ToolStep

    refund = next(t for t in source.steps if isinstance(t, ToolStep) and t.name == "refund_order")
    replay.run.steps.insert(1, refund)
    with pytest.raises(PromoteError, match="expect-tools"):
        promote_replay(replay, source, name="order")
    case = promote_replay(replay, source, name="order", expect_tools=True)
    assert case.expectation.required_tool_sequence == ["refund_order", "lookup_order"]
    case.expectation.required_tool_sequence = None
    write_case(case, tmp_path)
    assert run_suite(tmp_path, provider=provider()).failed == 1
