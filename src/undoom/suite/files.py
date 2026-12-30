"""Load and save regression cases as JSON files in the user's repository."""

from __future__ import annotations

import os
import re
import tempfile
from pathlib import Path

from undoom.errors import PromoteError, UndoomError
from undoom.models import Case

_SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")


def validate_name(name: str) -> None:
    if not _SLUG.fullmatch(name):
        raise PromoteError("case name must be a lowercase slug such as no-unsolicited-refund")


def load_cases(directory: Path) -> list[Case]:
    cases: list[Case] = []
    for path in sorted(directory.glob("*.json")):
        try:
            case = Case.model_validate_json(path.read_text(encoding="utf-8"))
            validate_name(case.name)
            case.changeset.check()
        except (ValueError, OSError, UndoomError) as exc:
            # Validation errors may contain captured messages or arguments.
            raise UndoomError(f"invalid or unreadable case: {path.name}") from exc
        if path.stem != case.name:
            raise UndoomError(f"case name must match filename: {path.name}")
        cases.append(case)
    return cases


def write_case(case: Case, directory: Path, *, replace: bool = True) -> Path:
    """Publish a complete case atomically. Interactive promotions never overwrite."""
    validate_name(case.name)
    path = directory / f"{case.name}.json"
    try:
        directory.mkdir(parents=True, exist_ok=True)
        out = tempfile.NamedTemporaryFile(dir=directory, delete=False)
        tmp = Path(out.name)
        try:
            with out:
                out.write((case.model_dump_json(indent=2) + "\n").encode())
            if replace:
                tmp.replace(path)
            else:
                os.link(tmp, path)
        finally:
            tmp.unlink(missing_ok=True)
    except FileExistsError as exc:
        raise PromoteError(f"case already exists: {case.name}") from exc
    except OSError as exc:
        raise PromoteError(f"cannot write case: {case.name}") from exc
    return path
