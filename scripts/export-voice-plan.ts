import { classOneTopics, classOneBlocks, classOneOpeningParts, classOneTeacherBlock, CLASS_ONE_GENERIC } from '../src/lib/class-one-lessons';
import { ptOf } from '../src/lib/content';
import { RECORDED_AUDIO } from '../src/lib/recorded-audio';
import { audioKey } from '../src/lib/audio-key';
import { readFileSync } from 'node:fs';
const support = new Set<string>([CLASS_ONE_GENERIC.correct, CLASS_ONE_GENERIC.wrongPractice, CLASS_ONE_GENERIC.wrongQuiz, CLASS_ONE_GENERIC.passed]);
const entries = new Map<string, {key:string;text:string;lang:string;voice:string;rate:string;group:string}>();
const add = (part: {text:string;lang:string}, group:string, teacher=true) => {
 const key=audioKey([part]);
 if(entries.has(key)) return;
 const pt=part.lang.startsWith('pt');
 entries.set(key,{key,text:part.text,lang:part.lang,voice:teacher && !support.has(part.text)?'en-US-AvaMultilingualNeural':pt?'pt-BR-FranciscaNeural':'en-US-JennyNeural',rate:teacher&&pt&&!support.has(part.text)?'-22%':'+0%',group});
};
for(const topic of classOneTopics()) for(const locale of ['mz','br'] as const){
 const group=`ava-class1-${topic.id.replace('.','-')}-${locale}`;
 for(const returning of [false,true]) for(const part of classOneOpeningParts(topic.id,locale,returning)) add(part,group);
 for(const block of classOneBlocks(topic.id,locale)) for(const part of block.parts) add(part,group);
 for(const word of topic.words){
  for(const part of classOneTeacherBlock(topic.id,word,locale,true).parts) add(part,group);
  add({text:word.en,lang:'en-US'},group);
  add({text:ptOf(word,locale),lang:locale==='mz'?'pt-PT':'pt-BR'},group);
  add({text:word.note??`Repara: ${word.en} significa ${ptOf(word,locale)}.`,lang:locale==='mz'?'pt-PT':'pt-BR'},group);
 }
}
for(const lang of ['pt-PT','pt-BR']) for(const text of Object.values(CLASS_ONE_GENERIC)) add({text,lang},'ava-class1-prompts');
const legacy=JSON.parse(readFileSync('/tmp/nanolingo-audio/plan.json','utf8')) as {clips:{parts:{text:string;lang:string}[];sprite:string}[]};
let missing=0;
for(const clip of legacy.clips) for(const part of clip.parts){
 if(!RECORDED_AUDIO[audioKey([part])]&&!entries.has(audioKey([part]))){add(part,'learning-supplement',!clip.sprite.startsWith('shared'));missing++;}
}
const pending=JSON.parse(readFileSync('src/lib/pending-audio-prompts.json','utf8')) as string[];
for(const [index,text] of pending.entries()) for(const lang of ['pt-PT','pt-BR']) add({text,lang},'learning-supplement',index<10);
for(const lang of ['pt-PT','pt-BR']) {
 add({text:'Não consegui ouvir. Vamos tentar mais uma vez?',lang},'learning-final-instructions',false);
 add({text:'Ouve como pedir um café em inglês.',lang},'learning-final-instructions');
 add({text:'Significa: um café, por favor. Agora toca no microfone e repete em inglês. Se não puderes usar o microfone, toca em Usar teclado.',lang},'ava-mission-guidance');
}
await Bun.write('/tmp/ava-voice/plan.json',JSON.stringify([...entries.values()]));
console.log(`${entries.size} unique lines; ${missing} previously missing learning lines`);
