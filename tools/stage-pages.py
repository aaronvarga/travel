"""Stage the public files from a checkout for a GitHub Pages deployment."""
import re
import shutil
import subprocess
import sys
from pathlib import Path

PUBLIC_DIRS = ("locations/", "assets/css/", "assets/js/", "assets/icons/", "assets/data/", "docs/research/")
IMAGE_PATH = re.compile(
    r"""(?<=[\s"'(=:])(?:\.{1,2}/|/)*(?:https://aaronvarga\.github\.io/travel/)?"""
    r"""(assets/(?:generated/images|img)/[^\s"'<>),\\?#]+)"""
)
AVIF_SOURCE = re.compile(r'<source\b[^>]*\btype="image/avif"[^>]*>', re.IGNORECASE)
# Keep 10 MB below the published site's 1 GB limit.
MAX_PACKAGE_BYTES = 990_000_000


def stage(destination):
    tracked = set(subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0"))
    public = {
        name for name in tracked if name.startswith(PUBLIC_DIRS)
        or ("/" not in name and (name.endswith(".html") or name in ("sw.js", "manifest.webmanifest")))
        or re.fullmatch(r"assets/[^/]+\.(?:json|png|jpg|webp|svg)", name)
    }
    images = set()
    size = 0
    for name in sorted(public):
        source = Path(name)
        output = destination / name
        output.parent.mkdir(parents=True, exist_ok=True)
        if source.suffix in (".html", ".js", ".css", ".json", ".webmanifest"):
            content = source.read_text(encoding="utf-8")
            if source.suffix == ".html":
                # The WebP source and JPEG fallback still supply both responsive sizes.
                content = AVIF_SOURCE.sub("", content)
            images.update(IMAGE_PATH.findall(content))
            output.write_text(content, encoding="utf-8")
        else:
            shutil.copyfile(source, output)
        size += output.stat().st_size
    missing = images - tracked
    if missing:
        raise SystemExit("Public pages reference missing images:\n" + "\n".join(sorted(missing)))
    for name in sorted(images):
        output = destination / name
        output.parent.mkdir(parents=True, exist_ok=True)
        shutil.copyfile(name, output)
        size += output.stat().st_size
    if size >= MAX_PACKAGE_BYTES:
        raise SystemExit(f"Pages package is {size:,} bytes, above the {MAX_PACKAGE_BYTES:,}-byte staging limit")
    print(f"Staged {len(public):,} public files and {len(images):,} images ({size:,} bytes)")


if __name__ == "__main__":
    stage(Path(sys.argv[1]))
