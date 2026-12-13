"""Writes src/lib/audio-sizes.json (bytes per recording URL) from the asset pointers.
Run after adding or replacing a recording: offline preparation shows progress in bytes."""
import glob, json, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
sizes = {}
for pointer in sorted(glob.glob(str(root / "src/assets/**/*.asset.json"), recursive=True)):
    data = json.load(open(pointer))
    if data["url"].endswith(".mp3"):
        sizes[data["url"]] = data["size"]
(root / "src/lib/audio-sizes.json").write_text(json.dumps(sizes, separators=(",", ":")) + "\n")
print(len(sizes), "recordings", round(sum(sizes.values()) / 1e6), "MB")
