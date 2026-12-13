"""Upload completed collections and retain their project asset pointers and measured word times."""
import json, subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
WORK=Path('/tmp/ava-voice')
rows=json.loads((WORK/'manifest.json').read_text())
for group in sorted({r['group'] for r in rows}):
 pointer=ROOT/'src/assets/audio'/f'{group}.mp3.asset.json'
 if not pointer.exists():
  with pointer.open('w') as out: subprocess.run(['lovable-assets','create','--file',str(WORK/f'{group}.mp3'),'--filename',f'{group}.mp3'],stdout=out,check=True)
 url=json.loads(pointer.read_text())['url']
 for row in rows:
  if row['group']==group: row['url']=url
 print('Uploaded',group,flush=True)
for row in rows: row.pop('group',None)
extras=json.loads((ROOT/'src/lib/voice-pack.json').read_text())
merged={r['key']:r for r in rows}
for row in extras: merged.setdefault(row['key'],row)
(ROOT/'src/lib/voice-pack.json').write_text(json.dumps(list(merged.values()),ensure_ascii=False,separators=(',',':')))
print('Packaged',len(merged),'lines')
