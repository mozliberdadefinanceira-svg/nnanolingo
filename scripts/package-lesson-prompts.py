"""Package pre-rendered tutor prompts into one seekable sprite (CLI generated WAV inputs)."""
import json, subprocess
from pathlib import Path
work=Path('/tmp/nanolingo-update')
lines=[
 ('lesson-opening','Por favor, presta atenção às palavras em inglês e às palavras em português.'),
 ('exercise-transition','Parabéns! Aprendeste as palavras desta aula. Agora vamos aos exercícios.'),
 ('flag-rule','Regra do jogo: olha para a bandeira ao lado do microfone. Bandeira dos Estados Unidos: falas em inglês. Bandeira do teu país: falas em português.'),
 ('manual-exercise','Eu mostro e digo uma palavra. Quando estiveres pronto, toca no microfone e fala.'),
 ('automatic-exercise','Eu mostro e digo uma palavra, e o microfone abre logo a seguir.'),
 ('correct-feedback','Correto!'),('retry-feedback','Vê a correção e tenta de novo.'),
 ('microphone-ready','Toca no microfone quando estiveres pronto.')]
clips=[]; cursor=0; concat=[]
for name,text in lines:
 source=work/f'{name}.wav'
 duration=float(subprocess.check_output(['ffprobe','-v','quiet','-show_entries','format=duration','-of','csv=p=0',str(source)]))
 clips.append({'text':text,'start':round(cursor,5),'end':round(cursor+duration,5)})
 padded=work/f'{name}-padded.wav'
 subprocess.run(['ffmpeg','-v','error','-y','-i',str(source),'-af','apad=pad_dur=0.25','-ar','24000','-ac','1',str(padded)],check=True)
 concat.append(f"file '{padded}'")
 cursor+=duration+0.25
(work/'concat.txt').write_text('\n'.join(concat))
subprocess.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',str(work/'concat.txt'),'-codec:a','libmp3lame','-b:a','64k',str(work/'lesson-prompts.mp3')],check=True)
Path('src/lib/lesson-prompts.json').write_text(json.dumps(clips,ensure_ascii=False,indent=2)+'\n')
print(f'Packaged {len(clips)} prompts, {cursor:.2f}s')
