import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


PROJECT_ROOT = Path(__file__).resolve().parents[2]
SCRIPTS = PROJECT_ROOT / ".specify" / "scripts" / "python"


class JsonOutputTest(unittest.TestCase):
    def test_feature_workflow_with_windows_code_page(self):
        with tempfile.TemporaryDirectory() as temp:
            project = Path(temp) / "pi\u00f1ata"
            specify = project / ".specify"
            specify.mkdir(parents=True)
            shutil.copytree(PROJECT_ROOT / ".specify" / "templates", specify / "templates")
            shutil.copy2(PROJECT_ROOT / ".specify" / "init-options.json", specify)
            env = dict(os.environ, PYTHONIOENCODING="cp1252", PYTHONDONTWRITEBYTECODE="1")

            def run(script, *args):
                result = subprocess.run(
                    [sys.executable, str(SCRIPTS / script), *args],
                    cwd=project,
                    env=env,
                    stdout=subprocess.PIPE,
                    stderr=subprocess.PIPE,
                    check=True,
                )
                return json.loads(result.stdout.decode("ascii"))

            run("create_new_feature.py", "--json", "--short-name", "smoke-test", "Test")
            run("setup_plan.py", "--json")
            template = (specify / "templates" / "tasks-template.md").read_text(encoding="utf-8")
            self.assertEqual(run("setup_tasks.py", "--json")["TASKS_TEMPLATE_CONTENT"], template)
            self.assertEqual(run("resolve_template.py", "tasks-template", "--json")["TEMPLATE_CONTENT"], template)
            self.assertEqual(run("check_prerequisites.py", "--json", "--template", "tasks-template")["TEMPLATE_CONTENT"], template)


if __name__ == "__main__":
    unittest.main()
