"""Build the official distributable ZIP from public repository files only."""
from hashlib import sha256
from pathlib import Path
import subprocess
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "output" / "release"
VERSION = "8.1.2"
FIXTURE = "fixtures/demo_founder_500.mbox"
FIXTURE_SHA256 = "a780fa8271636dd39b17159de18ed24e5c06a7215f8b2c477d3275f278644642"
REQUIRED = {
    "SKILL.md", "LICENSE", "START-HERE.md", "TRY-DEMO.cmd", FIXTURE,
    "templates/studio/appearance.css", "templates/studio/appearance.js",
    "templates/studio/mobile.css", "scripts/autopsy.py",
}


def main() -> None:
    public = subprocess.check_output(
        ["git", "ls-files", "-z", "--", "agents", "scripts", "templates"],
        cwd=ROOT,
    ).decode("utf-8").split("\0")
    paths = sorted({p for p in public if p} | REQUIRED)
    if sha256((ROOT / FIXTURE).read_bytes()).hexdigest() != FIXTURE_SHA256:
        raise ValueError("Unexpected data: package only the original synthetic fixture")
    OUT.mkdir(parents=True, exist_ok=True)
    target = OUT / f"inbox-autopsy-v{VERSION}.zip"
    with ZipFile(target, "w") as archive:
        for path in paths:
            src = ROOT / path
            if (not src.is_file() or src.is_symlink() or not src.resolve().is_relative_to(ROOT)):
                raise ValueError(f"Unexpected package source: {path}")
            entry = ZipInfo(f"inbox-autopsy/{path}", date_time=(2026, 1, 1, 0, 0, 0))
            data = src.read_bytes()
            if path == "TRY-DEMO.cmd":
                data = data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
            archive.writestr(entry, data, compress_type=ZIP_DEFLATED, compresslevel=8)
    digest = sha256(target.read_bytes()).hexdigest()
    checksum = target.with_suffix(".zip.sha256")
    checksum.write_text(f"{digest}  {target.name}\n", encoding="ascii", newline="\n")
    print(f"{target.name}: {len(paths)} files, {target.stat().st_size} bytes, SHA-256 {digest}")


if __name__ == "__main__":
    main()

