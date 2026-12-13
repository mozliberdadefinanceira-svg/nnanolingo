"""Exact Microsoft voices with provider word boundaries; never overwrites legacy packs."""
import asyncio, hashlib, json, re, subprocess, os
from pathlib import Path
import edge_tts
WORK=Path(os.environ.get('VOICE_WORK', '/tmp/ava-voice')); SEG=WORK/'segments'; SEG.mkdir(exist_ok=True)
ROOT=Path(__file__).resolve().parents[1]
RATE=24000

def identity(text,voice,rate): return hashlib.sha256(f'{voice}\0{rate}\0{text}'.encode()).hexdigest()[:24]
async def generate(text,voice,rate,sem):
 sid=identity(text,voice,rate); mp3=SEG/f'{sid}.mp3'; meta=SEG/f'{sid}.json'
 if mp3.exists() and meta.exists(): return sid
 async with sem:
  for attempt in range(5):
   try:
    words=[]
    with mp3.open('wb') as out:
     async for chunk in edge_tts.Communicate(text,voice,rate=rate,boundary='WordBoundary').stream():
      if chunk['type']=='audio': out.write(chunk['data'])
      elif chunk['type']=='WordBoundary': words.append({'text':chunk['text'],'start':chunk['offset']/1e7,'end':(chunk['offset']+chunk['duration'])/1e7})
    if not words or mp3.stat().st_size<500: raise RuntimeError('No audio/timing')
    meta.write_text(json.dumps(words,ensure_ascii=False)); return sid
   except Exception:
    if attempt==4: raise
    await asyncio.sleep(2*(attempt+1))
async def main():
 entries=json.loads((WORK/'plan.json').read_text()); sem=asyncio.Semaphore(8)
 unique={}
 for e in entries:
  e['sentences']=re.split(r'(?<=[.!?])\s+',e['text'].strip())
  for text in e['sentences']: unique[identity(text,e['voice'],e['rate'])]=(text,e['voice'],e['rate'])
 count=0
 async def job(data):
  nonlocal count
  await generate(*data,sem); count+=1
  if count%25==0: print(f'Generated {count}/{len(unique)} sentences',flush=True)
 await asyncio.gather(*(job(data) for data in unique.values()))
 print('Generation complete; assembling',flush=True)
 groups={}; manifest=[]
 for e in entries: groups.setdefault(e['group'],[]).append(e)
 for group,items in groups.items():
  raw=bytearray(); silence=lambda sec: bytes(round(sec*RATE)*2)
  for e in items:
   start=len(raw)/2/RATE; raw.extend(silence(.35)); words=[]
   for i,text in enumerate(e['sentences']):
    if i: raw.extend(silence(.9 if e['lang'].startswith('pt') else .25))
    sid=identity(text,e['voice'],e['rate']); offset=len(raw)/2/RATE-start
    pcm=subprocess.check_output(['ffmpeg','-v','error','-i',str(SEG/f'{sid}.mp3'),'-ac','1','-ar',str(RATE),'-f','s16le','-'])
    timings=json.loads((SEG/f'{sid}.json').read_text())
    # Preserve every spoken word, trimming only provider trailing silence.
    end=min(len(pcm),round((timings[-1]['end']+.16)*RATE)*2)
    raw.extend(pcm[:end])
    words.extend({**w,'start':round(w['start']+offset,4),'end':round(w['end']+offset,4)} for w in timings)
   end=len(raw)/2/RATE; raw.extend(silence(.25))
   manifest.append({'key':e['key'],'group':group,'start':round(start,5),'end':round(end,5),'words':words,'voice':e['voice'],'rate':e['rate']})
  path=WORK/f'{group}.raw'; path.write_bytes(raw)
  subprocess.run(['ffmpeg','-v','error','-y','-f','s16le','-ar',str(RATE),'-ac','1','-i',str(path),'-codec:a','libmp3lame','-b:a','48k',str(WORK/f'{group}.mp3')],check=True)
  path.unlink(); print(f'{group}: {len(items)} lines, {len(raw)/2/RATE:.1f}s',flush=True)
 (WORK/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,separators=(',',':')))
 print(f'Completed {len(manifest)} clips',flush=True)
asyncio.run(main())
