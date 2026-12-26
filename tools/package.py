"""Package an installable Komari theme, with the manifest at the ZIP root."""
import json
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parents[1]
theme = root / "theme"
meta = json.loads((theme / "komari-theme.json").read_text())
output = root / (meta["short"] + ".zip")
with ZipFile(output, "w", ZIP_DEFLATED, compresslevel=9) as archive:
    for path in sorted(theme.rglob("*")):
        if path.is_file():
            archive.write(path, path.relative_to(theme))
with ZipFile(output) as archive:
    for name in ("komari-theme.json", "dist/index.html", meta["preview"]):
        archive.getinfo(name)
    if archive.testzip() is not None:
        raise ValueError("ZIP checksum failure")
if output.stat().st_size > 100 * 1024**2:
    raise ValueError("Package exceeds the theme market download limit")
print(output.name, meta["version"], output.stat().st_size)
