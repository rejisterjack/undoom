"""Start the real local API with disposable synthetic data for the browser test."""

import os
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

from undoom.cli import main

sys.path.insert(0, str(Path(__file__).resolve().parents[3]))


def serve() -> None:
    from examples.order_lookup.demo import run_story

    with TemporaryDirectory(prefix="undoom-ui-") as workspace:
        root = Path(workspace)
        os.environ["UNDOOM_STORE"] = str(root / ".undoom" / "traces.sqlite")
        os.environ["UNDOOM_MODEL_PROVIDER"] = "examples.order_lookup.fake:provider"
        os.chdir(root)
        run_story(root)
        sys.argv = ["undoom", "serve", "--host", "127.0.0.1", "--port", "18306"]
        main()


if __name__ == "__main__":
    serve()
