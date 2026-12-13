
from pathlib import Path
import re
import subprocess
import textwrap

ROOT = Path(__file__).resolve().parent.parent

LEGACY = ROOT / "src/legacy.js"
DATA = ROOT / "src/data/schedule.js"
STORAGE = ROOT / "src/core/storage.js"

source = LEGACY.read_text(encoding="utf-8")

for path in (DATA, STORAGE):
    if path.exists():
        raise SystemExit(f"ERROR: {path.name} already exists")

storage_match = re.search(
    r"^[ \t]*const storage = \(\(\) => \{.*?"
    r"^[ \t]*\}\)\(\);",
    source,
    re.MULTILINE | re.DOTALL,
)

data_match = re.search(
    r"^[ \t]*const S = \{.*?"
    r"^[ \t]*const E = RAW\.split.*?"
    r"^[ \t]*\}\);",
    source,
    re.MULTILINE | re.DOTALL,
)

if not storage_match or not data_match:
    raise SystemExit("ERROR: Expected source blocks not found")

storage_code = textwrap.dedent(
    storage_match.group(0)
).strip()

# Do not dedent the data block:
# RAW contains multiline schedule data.
data_code = data_match.group(0).strip()

storage_module = (
    "// Student Space — Storage Engine\n\n"
    + storage_code
    + "\n\nexport { storage };\n"
)

data_module = (
    "// Student Space — Academic Data Layer\n\n"
    + data_code
    + "\n\nexport { S, T, K, DN, DS, RAW, E };\n"
)

legacy = source

for match in sorted(
    [storage_match, data_match],
    key=lambda m: m.start(),
    reverse=True,
):
    legacy = (
        legacy[:match.start()]
        + legacy[match.end():]
    )

legacy = (
    'import { storage } from "./core/storage.js";\n'
    'import { S, T, K, DN, DS, E } '
    'from "./data/schedule.js";\n\n'
    + legacy.strip()
    + "\n"
)

# Validate every module before writing.
for name, code in (
    ("storage.js", storage_module),
    ("schedule.js", data_module),
    ("legacy.js", legacy),
):
    subprocess.run(
        ["node", "--input-type=module", "--check"],
        input=code,
        text=True,
        check=True,
    )
    print(f"[ OK ] Syntax: {name}")

DATA.parent.mkdir(parents=True, exist_ok=True)
STORAGE.parent.mkdir(parents=True, exist_ok=True)

DATA.write_text(data_module, encoding="utf-8")
STORAGE.write_text(storage_module, encoding="utf-8")
LEGACY.write_text(legacy, encoding="utf-8")

print("\nSTUDENT SPACE — CORE FOUNDATION\n")

for path in (DATA, STORAGE, LEGACY):
    lines = len(path.read_text(
        encoding="utf-8"
    ).splitlines())

    print(f"[ OK ] {path.relative_to(ROOT)} | {lines} lines")

print("\nMigration completed.")
