"""Build browser-safe Portuguese approximations from CMUdict (BSD licensed phoneme dictionary)."""
import cmudict,json,re
from pathlib import Path
phones={'AA':'á','AE':'é','AH':'â','AO':'ó','AW':'áu','AY':'ái','B':'b','CH':'tch','D':'d','DH':'d','EH':'é','ER':'âr','EY':'êi','F':'f','G':'g','HH':'h','IH':'i','IY':'í','JH':'dj','K':'k','L':'l','M':'m','N':'n','NG':'ng','OW':'ôu','OY':'ói','P':'p','R':'r','S':'s','SH':'ch','T':'t','TH':'th','UH':'u','UW':'ú','V':'v','W':'u','Y':'i','Z':'z','ZH':'j'}
vowels={'AA','AE','AH','AO','AW','AY','EH','ER','EY','IH','IY','OW','OY','UH','UW'}
lex=cmudict.dict(); result={}; missing=[]
texts=json.loads(Path('/tmp/nanolingo-update/vocabulary.json').read_text())
for w in sorted({w.lower().replace('’',"'") for t in texts for w in re.findall(r"[A-Za-z]+(?:['’][A-Za-z]+)*",t)}):
 entries=lex.get(w)
 if not entries: missing.append(w); continue
 ps=entries[0]; groups=[]; current=[]
 for p in ps:
  core=re.sub(r'\d','',p)
  if core in vowels and any(re.sub(r'\d','',x) in vowels for x in current):
   onset=[]
   if current and re.sub(r'\d','',current[-1]) not in vowels: onset=[current.pop()]
   groups.append(current); current=onset
  current.append(p)
 if current: groups.append(current)
 def phoneme(p):
  core=re.sub(r'\d','',p); s=phones[core]
  if p.endswith('0'): s=s.replace('á','a').replace('é','e').replace('í','i').replace('ó','o').replace('ú','u')
  return s
 result[w]='-'.join(''.join(phoneme(p) for p in g) for g in groups)
Path('src/lib/pronunciation-dictionary.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print('Dictionary guides:',len(result),'Fallback words:',missing)
