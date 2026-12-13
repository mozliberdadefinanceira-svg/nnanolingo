"""Measure actual spoken word timestamps locally; incomplete lines remain flagged."""
import argparse, difflib, json, re, subprocess, unicodedata
from pathlib import Path
from faster_whisper import WhisperModel
import numpy as np
import os
def cands(raw):
 # Whisper writes spoken numbers as digits; compare them with their English and Portuguese words.
 base=norm(raw); out={base}
 m=re.fullmatch(r'(\d+)(º|ª|st|nd|rd|th|o|a)?',re.sub(r'[^0-9ºªa-z]','',raw.lower()))
 if m:
  from num2words import num2words
  n=int(m.group(1)); ordinal=bool(m.group(2))
  for lang in ('en','pt_BR','pt'):
   for to in (('ordinal','cardinal') if ordinal else ('cardinal','ordinal')):
    try:out.add(norm(num2words(n,lang=lang,to=to)))
    except Exception:pass
 return tuple(out)
W=Path(os.environ.get('SULAFAT_WORK','/tmp/sulafat-c2-c7'))
def norm(s):
 value=re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFD',s.lower()).encode('ascii','ignore').decode()).replace('okay','ok')
 return {'be':'b','ce':'c','de':'d','ge':'g','pe':'p','aga':'h','jota':'j','capa':'k'}.get(value,value)
def align(batch,model):
 bid=batch['id']; audio=W/f'{bid}.wav'; target=W/f'{bid}-aligned.json'
 if target.exists():return
 measured=W/f'{bid}-whisper.json'
 if measured.exists():words=json.loads(measured.read_text())
 else:
  pcm=subprocess.check_output(['ffmpeg','-v','error','-i',str(audio),'-ac','1','-ar','16000','-f','f32le','-'])
  segments,_=model.transcribe(np.frombuffer(pcm,dtype=np.float32),language=batch['language'],word_timestamps=True,beam_size=3,condition_on_previous_text=False,vad_filter=True)
  words=[{'text':word.word.strip(),'start':word.start,'end':word.end} for seg in segments for word in (seg.words or [])]
  measured.write_text(json.dumps(words,ensure_ascii=False))
 expected=[]; owners=[]
 for i,e in enumerate(batch['entries']):
  for token in e['text'].split():
   clean=norm(token)
   if clean:expected.append(clean); owners.append(i)
 heard=[cands(w['text']) for w in words]
 # Global edit alignment keeps repeated alphabet explanations in order; greedy anchors can skip whole lines.
 cost=np.zeros((len(expected)+1,len(heard)+1)); direction=np.zeros_like(cost,dtype=np.uint8)
 cost[:,0]=np.arange(len(expected)+1);cost[0,:]=np.arange(len(heard)+1)
 similarity={}
 for i,a in enumerate(expected,1):
  for j,b in enumerate(heard,1):
   pair=(a,b)
   if pair not in similarity:similarity[pair]=1 if a in b else max(difflib.SequenceMatcher(None,a,c).ratio() for c in b)
   score=similarity[pair]; options=(cost[i-1,j-1]+(0 if score==1 else .5 if score>=.45 else 1),cost[i-1,j]+1,cost[i,j-1]+1)
   step=min(range(3),key=lambda k:options[k]);cost[i,j]=options[step];direction[i,j]=step
 mapping={};matched=set();i=len(expected);j=len(heard)
 while i and j:
  step=direction[i,j]
  if step==0:
   mapping[i-1]=j-1
   if similarity[(expected[i-1],heard[j-1])]>=.45:matched.add(i-1)
   i-=1;j-=1
  elif step==1:i-=1
  else:j-=1
 duration=float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',str(audio)]))
 rows=[]
 for i,e in enumerate(batch['entries']):
  indices=[j for j,owner in enumerate(owners) if owner==i]; hits=[mapping[j] for j in indices if j in mapping]
  if not hits: rows.append({**e,'batch':bid,'ratio':0,'error':'No measured spoken words'});continue
  # Clip boundaries sit in the measured gaps between spoken lines; never infer from text length.
  first=min(hits); last=max(hits)
  start=max(0,(words[first-1]['end']+words[first]['start'])/2 if first>0 else 0)
  end=min(duration,(words[last]['end']+words[last+1]['start'])/2 if last+1<len(words) else duration)
  timing=[{'text':words[j]['text'],'start':round(words[j]['start']-start,4),'end':round(words[j]['end']-start,4)} for j in range(first,last+1)]
  rows.append({**e,'batch':bid,'start':round(start,4),'end':round(end,4),'words':timing,'ratio':round(sum(j in matched for j in indices)/len(indices),4)})
 target.write_text(json.dumps(rows,ensure_ascii=False,indent=2))
 flagged=[r for r in rows if r.get('ratio',0)<.75 or r.get('end',0)<=r.get('start',0)]
 print(f'{bid}: {duration:.1f}s; {len(rows)} lines; {len(flagged)} flagged',flush=True)
if __name__=='__main__':
 parser=argparse.ArgumentParser();parser.add_argument('ids',nargs='+');parser.add_argument('--reindex',action='store_true');args=parser.parse_args()
 model=WhisperModel('small',device='cpu',compute_type='int8',cpu_threads=2,download_root=str(W/'models'))
 for batch in json.loads((W/'batches.json').read_text()):
  if batch['id'] in args.ids:
   if args.reindex:(W/f"{batch['id']}-aligned.json").unlink(missing_ok=True)
   align(batch,model)
