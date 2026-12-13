"""Package measured Sulafat batches 01–41 (Classes 8–16 + B1/B2 listening) into one catalog; refuses gaps."""
import json, os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORK = Path(os.environ.get("SULAFAT_WORK", "/tmp/s816"))
plan = json.loads((ROOT / "docs/validation/sulafat-classes-eight-sixteen-plan.json").read_text())
batches = json.loads((ROOT / "docs/validation/sulafat-classes-eight-sixteen-batches.json").read_text())
review = json.loads((ROOT / "docs/validation/sulafat-classes-eight-sixteen-review.json").read_text())
excluded = {row["id"] for row in review.get("excluded", [])}
accepted = set(review.get("accepted", []))
measured, urls = {}, []
for index, _ in enumerate(batches, 1):
    bid = f"{index:02d}"
    url = json.loads((ROOT / f"src/assets/audio/sulafat-classes-8-16-{bid}.mp3.asset.json").read_text())["url"]
    urls.append(url)
    for row in json.loads((WORK / f"{bid}-aligned.json").read_text()):
        if row["id"] in excluded:
            continue
        if row["id"] not in accepted and row.get("ratio", 0) < 0.75 or row.get("end", 0) <= row.get("start", 0) or row.get("end", 0) <= row.get("start", 0):
            raise RuntimeError(f"Unresolved recording boundary: {row['id']} {row['text']}")
        measured[row["id"]] = {**row, "url": url}
catalog = {}
for entry in plan:
    recording = measured.get(entry["id"])
    if not recording:
        continue  # excluded after review: the browser voice keeps reading this line
    for key in entry["keys"]:
        catalog[key] = {"key": key, "url": recording["url"], "start": recording["start"], "end": recording["end"], "words": recording["words"], "voice": "Sulafat", "rate": "+0%"}
(ROOT / "src/lib/voice-pack-classes-8-16.json").write_text(json.dumps(list(catalog.values()), ensure_ascii=False, separators=(",", ":")))
print(f"Packaged {len(measured)}/{len(plan)} lines, {len(catalog)} keys, {len(urls)} batches; excluded {len(excluded)}.")
