"""Prepare resumable Sulafat batch inputs; no generation or spending occurs here."""
import argparse
import json
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument("--plan", type=Path, default=Path("/tmp/sulafat-classes-two-seven-plan.json"))
parser.add_argument("--work", type=Path, default=Path("/tmp/sulafat-c2-c7"))
args = parser.parse_args()
args.work.mkdir(parents=True, exist_ok=True)
plan = json.loads(args.plan.read_text())
batches = []
for language in ["pt", "en"]:
    chunk = []
    words = 0
    for row in [row for row in plan if not row.get("existingUrl") and row["lang"].startswith(language)]:
        count = len(row["text"].split())
        if chunk and words + count > 550:
            batches.append({"language": language, "entries": chunk})
            chunk = []
            words = 0
        chunk.append(row)
        words += count
    if chunk:
        batches.append({"language": language, "entries": chunk})
for index, batch in enumerate(batches, 1):
    batch["id"] = f"{index:02d}"
    target = args.work / f"{index:02d}.txt"
    text = "\n<short pause>\n".join(row["text"] for row in batch["entries"])
    if target.exists() and target.read_text() != text:
        raise RuntimeError(f"Refusing to change an existing batch: {target}")
    target.write_text(text)
(args.work / "batches.json").write_text(json.dumps(batches, ensure_ascii=False, indent=2))
print(f"Prepared {len(batches)} batches in {args.work}; generate each separately with the media CLI.")