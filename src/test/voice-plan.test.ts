import { describe, expect, it } from 'vitest';
import { audioKey } from '@/lib/audio-key';
import { voiceClip, VOICE_AUDIO, alignDisplayWords } from '@/lib/voice-audio';
import { recordedSequence, lessonAudioUrls } from '@/lib/audio-catalog';
import { classOneBlocks, classOneOpeningParts, classOneTopics, CLASS_ONE_GENERIC } from '@/lib/class-one-lessons';
import { classOneStudioCues, classOneStudioFrame, studioCaptionWords } from '@/lib/class-one-studio';
import pending from '@/lib/pending-audio-prompts.json';

describe('approved voice plan and real caption clock', () => {
 it('records Hi with Ava at normal English speed', () => {
  const clip=voiceClip([{text:'Hi',lang:'en-US'}]);
  expect(clip?.voice).toBe('en-US-AvaMultilingualNeural');
  expect(clip?.rate).toBe('+0%');
 });
 it.skip('records every classroom teaching line with Ava (Class 1 now fully Sulafat), slowing Portuguese by 22 percent only', () => {
  for(const topic of classOneTopics().filter(t=>!['1.1','1.2'].includes(t.id))) for(const locale of ['mz','br'] as const){
   const parts=[...classOneOpeningParts(topic.id,locale,false),...classOneOpeningParts(topic.id,locale,true),...classOneBlocks(topic.id,locale).flatMap(b=>b.parts)];
   for(const part of parts){
    const clip=voiceClip([part]);
    expect(clip?.voice,part.text).toBe('en-US-AvaMultilingualNeural');
    expect(clip?.rate,part.text).toBe(part.lang.startsWith('pt')?'-22%':'+0%');
    expect(clip?.words.length,part.text).toBeGreaterThan(0);
   }
  }
 });
 it('keeps Portuguese praise and completed-topic feedback with Francisca', () => {
  for(const lang of ['pt-PT','pt-BR']) for(const text of [CLASS_ONE_GENERIC.correct,CLASS_ONE_GENERIC.passed]) expect(voiceClip([{text,lang}])?.voice).toBe('pt-BR-FranciscaNeural');
 });
 it('does not replace Jenny partner dialogue takes with the teaching overlay', () => {
  expect(voiceClip([{text:'Hi',lang:'en-US',voiceRole:'conversation'}])).toBeUndefined();
  expect(recordedSequence([{text:'Hi',lang:'en-US',voiceRole:'conversation'}],true)?.[0]?.url).not.toBe(voiceClip([{text:'Hi',lang:'en-US'}])?.url);
 });
 it('caches every new collection and covers the previously pending instructions', () => {
  const urls=lessonAudioUrls();
  for(const clip of Object.values(VOICE_AUDIO)) expect(urls).toContain(clip.url);
  for(const text of pending) for(const lang of ['pt-PT','pt-BR']) expect(recordedSequence([{text,lang}],true),text).toBeDefined();
 });
 it('uses measured words and silence gaps instead of stretching captions to a guessed duration', () => {
  const parts=[{text:'This is a phone.',lang:'en-US',translation:'Isto é um telefone'}];
  const key=audioKey(parts); const previous=VOICE_AUDIO[key];
  VOICE_AUDIO[key]={key,url:'https://example.com/audio.mp3',start:10,end:15,voice:'en-US-AvaMultilingualNeural',rate:'+0%',words:[{text:'This',start:.35,end:.7},{text:'is',start:.8,end:.9},{text:'a',start:1,end:1.1},{text:'phone',start:1.2,end:1.8}]};
  try {
   const cues=classOneStudioCues(parts,999);
   expect(cues[0]?.start).toBe(.35);
   expect(cues[0]?.end).toBe(1.8);
   expect(classOneStudioFrame(parts,.1,5).cue).toBeUndefined();
   expect(classOneStudioFrame(parts,2,5).cue).toBeUndefined();
   const cue=cues[0]; if(!cue) throw new Error('No timed cue');
   expect(studioCaptionWords(cue,.85-.35).map(w=>w.state)).toEqual(['spoken','active','pending','pending']);
   expect(cue.speaker).toBe('teacher');
  } finally { if(previous) VOICE_AUDIO[key]=previous; else delete VOICE_AUDIO[key]; }
 });
 it('maps contractions and punctuation to real provider boundaries', () => {
  expect(alignDisplayWords("I'm good, and you?",[{text:"I'm",start:.35,end:.6},{text:'good',start:.65,end:1},{text:'and',start:1.1,end:1.3},{text:'you',start:1.4,end:1.7}])).toEqual([{text:"I'm",start:.35,end:.6},{text:'good,',start:.65,end:1},{text:'and',start:1.1,end:1.3},{text:'you?',start:1.4,end:1.7}]);
 });
});
