"""Restore completed CDN recordings and measured boundaries; never generates paid audio."""
import argparse
import json
import shutil
import subprocess
import sys
from pathlib import Path
from urllib.request import urlopen

ROOT = Path(__file__).resolve().parents[1]
parser = argparse.ArgumentParser()
parser.add_argument("--origin", default="http://localhost:8080")
parser.add_argument("--work", type=Path, default=Path("/tmp/sulafat-c2-c7"))
args = parser.parse_args()
args.work.mkdir(parents=True, exist_ok=True)
approved = ROOT / "docs/validation/sulafat-classes-two-seven-plan.json"
plan = Path("/tmp/sulafat-classes-two-seven-plan.json")
if not plan.exists():
    shutil.copyfile(approved, plan)
elif json.loads(plan.read_text()) != json.loads(approved.read_text()):
    raise RuntimeError("Existing plan differs from the approved recording plan; do not overwrite it.")
subprocess.run([sys.executable, str(ROOT / "scripts/prepare-classes-two-seven-audio.py"), "--plan", str(plan), "--work", str(args.work)], check=True)
measurements = ROOT / "docs/validation/sulafat-classes-two-seven-measurements.json"
saved = json.loads(measurements.read_text()) if measurements.exists() else {}
for pointer in sorted((ROOT / "src/assets/audio").glob("sulafat-classes-2-7-*.mp3.asset.json")):
    bid = pointer.name.removeprefix("sulafat-classes-2-7-").removesuffix(".mp3.asset.json")
    if not bid.isdigit():
        continue
    asset = json.loads(pointer.read_text())
    if not asset["url"].startswith("/__l5e/assets-v1/"):
        raise RuntimeError("Only this project's own CDN pointers may be restored.")
    mp3 = args.work / f"sulafat-classes-2-7-{bid}.mp3"
    if not mp3.exists():
        with urlopen(args.origin.rstrip("/") + asset["url"], timeout=120) as response:
            mp3.write_bytes(response.read())
    wav = args.work / f"{bid}.wav"
    if not wav.exists():
        subprocess.run(["ffmpeg", "-v", "error", "-i", str(mp3), str(wav)], check=True)
    batch = saved.get(bid)
    if batch:
        for name in ["whisper", "aligned"]:
            target = args.work / f"{bid}-{name}.json"
            if not target.exists():
                target.write_text(json.dumps(batch[name], ensure_ascii=False))
    print(f"Restored existing batch {bid}; no paid generation.")