"""Append verified pending Classes 4–7 takes without rebuilding or replacing prior clips.

Consumes local measurements and job records in SULAFAT_WORK; never generates audio.
The original additions plan/batches are immutable inputs, including the unapproved group b.
"""
import json
import os
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORK = Path(os.environ.get("SULAFAT_WORK", "/tmp/sulafat-finish"))
PACK = ROOT / "src/lib/voice-pack-sulafat-additions.json"
rows = json.loads(PACK.read_text())
catalog = {row["key"]: row for row in rows}
review_path = ROOT / "docs/validation/sulafat-additions-review.json"
review = json.loads(review_path.read_text())
jobs_path = ROOT / "docs/validation/sulafat-additions-jobs.json"
jobs = json.loads(jobs_path.read_text())
verified = set()
completed = set()
measurements = []
for batch in json.loads((WORK / "batches.json").read_text()):
    bid = batch["id"]
    assert batch["group"] == "a", "Classes 17–24 are not authorised"
    measured = WORK / f"{bid}-aligned.json"
    if not measured.exists():
        continue
    takes = json.loads(measured.read_text())
    assert len(takes) == len(batch["entries"])
    good = [row for row in takes if row.get("ratio", 0) >= .75
            and row.get("end", 0) > row.get("start", 0)]
    measurements.extend(takes)
    if not good:
        continue
    name = f"sulafat-additions-{bid}.mp3"
    pointer = ROOT / f"src/assets/audio/{name}.asset.json"
    if not pointer.exists():
        mp3 = WORK / name
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(WORK / f"{bid}.wav"),
                        "-ac", "1", "-ar", "24000", "-b:a", "64k", str(mp3)], check=True)
        pointer.write_text(subprocess.check_output(
            ["lovable-assets", "create", "--file", str(mp3), "--filename", name], text=True))
    url = json.loads(pointer.read_text())["url"]
    jobs[bid] = json.loads((WORK / f"{bid}.job.json").read_text())
    for row in good:
        verified.add(row["id"])
        for key in row["keys"]:
            catalog.setdefault(key, {"key": key, "url": url, "start": row["start"],
                                    "end": row["end"], "words": row["words"],
                                    "voice": "Sulafat", "rate": "+0%"})
    if len(good) == len(takes):
        completed.add(bid)
PACK.write_text(json.dumps(list(catalog.values()), ensure_ascii=False, separators=(",", ":")))
review["excluded"] = [row for row in review["excluded"] if row["id"] not in verified]
review["pendingBatches"] = [bid for bid in review["pendingBatches"] if bid not in completed]
review["retakenIds"] = sorted(set(review.get("retakenIds", [])) | verified)
review_path.write_text(json.dumps(review, ensure_ascii=False, indent=1))
jobs_path.write_text(json.dumps(jobs, indent=1))
(ROOT / "docs/validation/sulafat-additions-finish-measurements.json").write_text(
    json.dumps(measurements, ensure_ascii=False, indent=1))
print(f"Preserved {len(rows)} earlier keys; catalog now {len(catalog)} keys; "
      f"{len(verified)} verified lines; remaining batches {review['pendingBatches']}; "
      f"{len(review['excluded'])} earlier exclusions remaining.")