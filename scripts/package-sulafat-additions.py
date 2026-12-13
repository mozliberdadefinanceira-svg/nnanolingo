"""Package the lines added after the original Sulafat plans (Classes 4–7 "a", 17–24 "b").

Recorded and measured batches are packaged line by line; unrecorded batches are listed as pending;
lines whose measured boundaries are doubtful stay on the device voice (listed in the review file).
Never generates paid audio: it converts, uploads and indexes existing takes in SULAFAT_WORK.
"""
import json, os, subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
WORK = Path(os.environ.get("SULAFAT_WORK", "/tmp/sadd"))
batches = json.loads((ROOT / "docs/validation/sulafat-additions-batches.json").read_text())
review_path = ROOT / "docs/validation/sulafat-additions-review.json"
review = json.loads(review_path.read_text()) if review_path.exists() else {}
accepted = set(review.get("accepted", []))
catalog, flagged, jobs, done_groups = {}, [], {}, []
pending = []
for group in ["a"]:  # the owner authorised Classes 4–7 only; group "b" (17–24) stays unrecorded
    done_groups.append(group)
    for batch in [b for b in batches if b["group"] == group]:
        if not (WORK / f"{batch['id']}-aligned.json").exists():
            pending.append(batch["id"])  # not recorded yet: its lines keep the device voice
            continue
        bid = batch["id"]
        name = f"sulafat-additions-{bid}.mp3"
        pointer = ROOT / f"src/assets/audio/{name}.asset.json"
        if not pointer.exists():
            mp3 = WORK / name
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(WORK / f"{bid}.wav"), "-ac", "1", "-ar", "24000", "-b:a", "64k", str(mp3)], check=True)
            pointer.write_text(subprocess.check_output(["lovable-assets", "create", "--file", str(mp3), "--filename", name], text=True))
        url = json.loads(pointer.read_text())["url"]
        job = json.loads((WORK / f"{bid}.job.json").read_text())["job"]
        jobs[bid] = {"id": job["id"], "model": "google/gemini-3.8-flash-tts", "billedMilliCredits": job["job"].get("lovable_billed_milli_credits")}
        for row in json.loads((WORK / f"{bid}-aligned.json").read_text()):
            bad = row.get("ratio", 0) < 0.75 or row.get("end", 0) <= row.get("start", 0)
            if bad and row["id"] not in accepted:
                flagged.append({"id": row["id"], "batch": bid, "text": row["text"], "ratio": row.get("ratio", 0), "heard": " ".join(w["text"] for w in row.get("words", []))})
                continue
            for key in row["keys"]:
                catalog[key] = {"key": key, "url": url, "start": row["start"], "end": row["end"], "words": row["words"], "voice": "Sulafat", "rate": "+0%"}
(ROOT / "src/lib/voice-pack-sulafat-additions.json").write_text(json.dumps(list(catalog.values()), ensure_ascii=False, separators=(",", ":")))
(ROOT / "docs/validation/sulafat-additions-jobs.json").write_text(json.dumps(jobs, indent=1))
review_path.write_text(json.dumps({"note": "Falas sinalizadas pela medição (Whisper small) ficam com a voz do aparelho até serem regravadas; 'accepted' lista as aceites após revisão.", "packagedGroups": done_groups, "pendingBatches": pending, "accepted": sorted(accepted), "excluded": flagged}, ensure_ascii=False, indent=1))
print(f"Packaged {len(catalog)} keys, groups {done_groups}, {len(flagged)} lines left on the device voice, {sum(j['billedMilliCredits'] or 0 for j in jobs.values())} milli-credits.")
