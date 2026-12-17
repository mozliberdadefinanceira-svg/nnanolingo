"""Package only the verified Sulafat delta for Classes 2–7; never generates audio or replaces old takes."""
import json, os, subprocess, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORK = Path(os.environ.get("FOUNDATION_WORK", "/tmp/foundation-audio"))
plan = json.loads((ROOT / "docs/validation/foundation-sulafat-generation-plan.json").read_text())
planned = {row["id"]: row for row in plan}
review_path = ROOT / "docs/validation/foundation-sulafat-review.json"
review = json.loads(review_path.read_text()) if review_path.exists() else {}
accepted = set(review.get("accepted", []))
manifest = json.loads((WORK / "plan.json").read_text())
repair_groups = json.loads((WORK / "repairs.json").read_text()) if (WORK / "repairs.json").exists() else []
overrides = {}
for group in repair_groups:
    for row in json.loads((WORK / f"{group['id']}-aligned.json").read_text()):
        if row.get("ratio", 0) >= 0.75 and row.get("end", 0) > row.get("start", 0):
            overrides[row["id"]] = {"group": group, "row": row}
catalog, flagged = {}, []
for group in manifest:
    aligned_path = WORK / f"{group['id']}-aligned.json"
    if not aligned_path.exists():
        raise SystemExit(f"Missing measured audio: {group['id']}")
    for row in json.loads(aligned_path.read_text()):
        bad = row.get("ratio", 0) < 0.75 or row.get("end", 0) <= row.get("start", 0)
        if bad and row["id"] not in accepted and row["id"] not in overrides:
            flagged.append({"id": row["id"], "batch": group["id"], "text": row["text"], "ratio": row.get("ratio"), "heard": " ".join(word["text"] for word in row.get("words", []))})
            continue
        for key in planned[row["id"]]["keys"]:
            catalog[key] = {"key": key, "url": f"FOUNDATION_URL_{group['id']}", "start": row["start"], "end": row["end"], "words": row["words"], "voice": "Sulafat", "rate": "+0%"}
for line_id, override in overrides.items():
    group, row = override["group"], override["row"]
    for key in planned[line_id]["keys"]:
        catalog[key] = {"key": key, "url": f"FOUNDATION_URL_{group['id']}", "start": row["start"], "end": row["end"], "words": row["words"], "voice": "Sulafat", "rate": "+0%"}
review_path.write_text(json.dumps({"accepted": sorted(accepted), "excludedPendingReview": flagged}, ensure_ascii=False, indent=2))
if flagged:
    print(json.dumps({"notPackaged": True, "flagged": flagged}, ensure_ascii=False, indent=2))
    sys.exit(2)
if set(catalog) != {key for row in planned.values() for key in row["keys"]}:
    raise SystemExit("Measured lines do not cover exactly the planned keys; no catalog was written")
urls = {}
for group in [*manifest, *repair_groups]:
    name = f"foundation-sulafat-{group['id']}.mp3"
    pointer = ROOT / f"src/assets/audio/{name}.asset.json"
    if not pointer.exists():
        mp3 = WORK / name
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(WORK / f"{group['id']}.wav"), "-ac", "1", "-ar", "24000", "-b:a", "64k", str(mp3)], check=True)
        pointer.write_text(subprocess.check_output(["lovable-assets", "create", "--file", str(mp3), "--filename", name], text=True))
    urls[group["id"]] = json.loads(pointer.read_text())["url"]
rows = []
for key, row in catalog.items():
    group = next(group["id"] for group in [*manifest, *repair_groups] if row["url"] == f"FOUNDATION_URL_{group['id']}")
    rows.append({**row, "url": urls[group]})
(ROOT / "src/lib/voice-pack-foundation.json").write_text(json.dumps(rows, ensure_ascii=False, separators=(",", ":")))
print(f"Packaged {len(planned)} new spoken lines / {len(rows)} exact locale keys; all earlier Sulafat takes preserved.")
