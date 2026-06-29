"""Small helpers with no external deps."""
import re

_SAFE = re.compile(r"[^A-Za-z0-9._-]+")


def secure_filename(name: str) -> str:
    """Strip directory parts and unsafe characters from an uploaded filename."""
    name = (name or "").replace("\\", "/").split("/")[-1].strip()
    name = _SAFE.sub("_", name).strip("._")
    return name or "file.pdf"
