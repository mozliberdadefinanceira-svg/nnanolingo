import { readFileSync, writeFileSync } from "node:fs";
import { recordedClip, lessonAudioUrls } from "../src/lib/audio-catalog";
import { voiceClip, setVoiceScope, loadCurriculumVoices } from "../src/lib/voice-audio";
// The Sulafat catalogs load on demand in the app; scripts need them before any lookup.
await loadCurriculumVoices();
import pack from "../src/lib/voice-pack-classes-2-7.json";
setVoiceScope(null);
const plan = JSON.parse(readFileSync(process.argv[2] ?? "docs/validation/sulafat-classes-two-seven-plan.json", "utf8")) as { text: string; keys: string[]; topics: string[] }[];
const missing = plan.filter(row => row.keys.some(key => !recordedClip((JSON.parse(key) as [string,string][]).map(([text,lang]) => ({text,lang})),true)));
const sulafat = plan.filter(row => row.keys.every(key => voiceClip((JSON.parse(key) as [string,string][]).map(([text,lang]) => ({text,lang})))?.voice === "Sulafat"));
const downloads = new Set(lessonAudioUrls());
const report = { plannedLines: plan.length, sulafatLines: sulafat.length, missingRecordings: missing.length, missing: missing.map(row => ({text:row.text,topics:row.topics})), packKeys:pack.length, packUrls:new Set(pack.map(row=>row.url)).size, missingDownloadUrls:[...new Set(pack.map(row=>row.url))].filter(url=>!downloads.has(url)) };
writeFileSync(process.argv[3] ?? "/tmp/classes-two-seven-coverage.json",JSON.stringify(report,null,2));
console.log(JSON.stringify({...report,missing:undefined}));
