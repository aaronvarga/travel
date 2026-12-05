"""Stage the public files from a checkout for a GitHub Pages deployment."""
from collections import Counter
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
JPEG_FALLBACK = re.compile(
    r'(<img\b[^>]*?\ssrc="(?:\.{1,2}/|/)*)(assets/generated/images/[^"]+)-(\d+)\.jpg(?=")'
)
JPEG_PHOTO_LINK = re.compile(
    r'(<a\b[^>]*?\shref="(?:\.{1,2}/|/)*)(assets/generated/images/[^"]+)-(\d+)\.jpg(?=")'
)
# Keep 10 MB below the published site's 1 GB limit.
MAX_PACKAGE_BYTES = 990_000_000


def stage(destination):
    tracked = set(subprocess.check_output(["git", "ls-files", "-z"]).decode().split("\0"))
    public = {
        name for name in tracked if name.startswith(PUBLIC_DIRS)
        or ("/" not in name and (name.endswith(".html") or name in ("sw.js", "manifest.webmanifest")))
        or re.fullmatch(r"assets/[^/]+\.(?:json|png|jpg|webp|svg)", name)
    }
    text_files = {}
    for name in sorted(public):
        source = Path(name)
        if source.suffix in (".html", ".js", ".css", ".json", ".webmanifest"):
            content = source.read_text(encoding="utf-8")
            if source.suffix == ".html":
                # Keep the responsive WebP sizes and the JPEG fallback.
                content = AVIF_SOURCE.sub("", content)
            text_files[name] = content

    references = Counter(image for content in text_files.values() for image in IMAGE_PATH.findall(content))
    # Link to the matching full-size WebP already supplied by the responsive image.
    def select_photo_link(match):
        webp = f"{match[2]}-{match[3]}.webp"
        return f"{match[1]}{webp}" if webp in tracked and references[webp] else match[0]

    for name, content in text_files.items():
        if name.endswith(".html"):
            text_files[name] = JPEG_PHOTO_LINK.sub(select_photo_link, content)

    references = Counter(image for content in text_files.values() for image in IMAGE_PATH.findall(content))
    fallbacks = Counter(
        (match[2], match[3])
        for name, content in text_files.items() if name.endswith(".html")
        for match in JPEG_FALLBACK.finditer(content)
    )
    # Use the small JPEG when its larger counterpart only serves as an img fallback.
    # Responsive images and full-size photo links retain their original dimensions.
    smaller = {
        (stem, width) for (stem, width), count in fallbacks.items()
        if int(width) > 640 and f"{stem}-640.jpg" in tracked
        and references[f"{stem}-{width}.jpg"] == count
    }

    def select_fallback(match):
        return f"{match[1]}{match[2]}-640.jpg" if (match[2], match[3]) in smaller else match[0]

    images = set()
    size = 0
    for name in sorted(public):
        output = destination / name
        output.parent.mkdir(parents=True, exist_ok=True)
        if name in text_files:
            content = text_files[name]
            if name.endswith(".html"):
                content = JPEG_FALLBACK.sub(select_fallback, content)
            images.update(IMAGE_PATH.findall(content))
            output.write_text(content, encoding="utf-8")
        else:
            shutil.copyfile(name, output)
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
