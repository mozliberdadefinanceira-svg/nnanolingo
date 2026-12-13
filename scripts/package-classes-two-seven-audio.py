"""Package completely measured Sulafat batches into per-class catalogs, never partial packs."""
import json, os
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORK = Path(os.environ.get("SULAFAT_WORK", "/tmp/sulafat-c2-c7"))
plan = json.loads(Path("/tmp/sulafat-classes-two-seven-plan.json").read_text())
batches = json.loads((WORK / "batches.json").read_text())
review = json.loads((ROOT / "docs/validation/sulafat-classes-two-seven-review.json").read_text())
excluded = {row["id"] for row in review.get("excluded", [])}
accepted = set(review.get("accepted", []))
measured = {}
urls = []
for batch in batches:
    bid = batch["id"]
    pointer = ROOT / f"src/assets/audio/sulafat-classes-2-7-{bid}.mp3.asset.json"
    url = json.loads(pointer.read_text())["url"]
    urls.append(url)
    for row in json.loads((WORK / f"{bid}-aligned.json").read_text()):
        if row["id"] in excluded:
            continue
        if (row["id"] not in accepted and row.get("ratio", 0) < 0.75) or row.get("end", 0) <= row.get("start", 0):
            raise RuntimeError(f"Unresolved recording boundary: {row['id']} {row['text']}")
        measured[row["id"]] = {**row, "url": url}
existing = json.loads((ROOT / "src/lib/voice-pack-greetings.json").read_text())
# Shared app-wide lines (praise, guidance) keep their existing recorded voice in every class.
shared = set()
for name in ("voice-pack.json", "voice-pack-francisca.json"):
    data = json.loads((ROOT / "src/lib" / name).read_text())
    shared |= {row["key"] for row in data} if isinstance(data, list) else set(data)
catalog = {}
for entry in plan:
    if entry.get("existingUrl"):
        recording = next(row for row in existing if row["key"] == entry["existingKey"])
    else:
        recording = measured.get(entry["id"])
        if not recording:
            continue  # excluded after review: the browser voice keeps reading this line
    for key in entry["keys"]:
        if key in shared:
            continue
        catalog[key] = {"key": key, "url": recording["url"], "start": recording["start"], "end": recording["end"], "words": recording["words"], "voice": "Sulafat", "rate": "+0%"}
(ROOT / "src/lib/voice-pack-classes-2-7.json").write_text(json.dumps(list(catalog.values()), ensure_ascii=False, separators=(",", ":")))
print(f"Packaged {len(catalog)} keys from {len(measured)} measured lines in {len(batches)} batches; excluded {len(excluded)}.")
