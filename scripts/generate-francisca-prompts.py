"""Generate only pending instructions needing Francisca; retain approved takes verbatim.

The media CLI does not offer Microsoft's Francisca voice. Use the original
project's edge-tts provider for that exact voice, with real word boundaries.
Run from the project root; outputs stay in /tmp until generation completes.
"""
import asyncio
import json
import subprocess
from pathlib import Path

import edge_tts

ROOT = Path.cwd()
WORK = Path('/tmp/nanolingo-francisca')
VOICE = 'pt-BR-FranciscaNeural'


async def main():
    WORK.mkdir(parents=True, exist_ok=True)
    prompts = json.loads((ROOT / 'src/lib/pending-audio-prompts.json').read_text())
    pack = json.loads((ROOT / 'src/lib/voice-pack.json').read_text())
    rows = []
    for index, text in enumerate(prompts, 1):
        existing = [row for row in pack if json.loads(row['key']) == [[text, 'pt-BR']]]
        if existing and existing[0]['voice'] == VOICE:
            print(f'{index:02}: retaining approved Francisca take', flush=True)
            continue
        filename = f'orientacao-francisca-{index:02}.mp3'
        path = WORK / filename
        words = []
        with path.open('wb') as output:
            async for chunk in edge_tts.Communicate(text, VOICE, rate='+0%', boundary='WordBoundary').stream():
                if chunk['type'] == 'audio':
                    output.write(chunk['data'])
                elif chunk['type'] == 'WordBoundary':
                    words.append({'text': chunk['text'], 'start': chunk['offset'] / 1e7,
                                  'end': (chunk['offset'] + chunk['duration']) / 1e7})
        duration = float(subprocess.check_output([
            'ffprobe', '-v', 'error', '-show_entries', 'format=duration',
            '-of', 'default=noprint_wrappers=1:nokey=1', str(path)]))
        if not words or path.stat().st_size < 500 or words[-1]['end'] > duration:
            raise RuntimeError(f'Invalid recording: {filename}')
        rows.append({'text': text, 'file': filename, 'start': 0, 'end': duration,
                     'words': words, 'voice': VOICE, 'rate': '+0%'})
        (WORK / 'manifest.json').write_text(json.dumps(rows, ensure_ascii=False, indent=2))
        print(f'{index:02}: Francisca, {duration:.2f}s, {len(words)} measured words', flush=True)


asyncio.run(main())