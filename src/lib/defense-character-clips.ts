import { assetUrl } from "./asset-url";
import clip0 from "@/assets/audio/defense/joao-1.mp3.asset.json";
import clip1 from "@/assets/audio/defense/maria-1.mp3.asset.json";
import clip2 from "@/assets/audio/defense/joao-2.mp3.asset.json";
import clip3 from "@/assets/audio/defense/maria-2.mp3.asset.json";
import clip4 from "@/assets/audio/defense/joao-3.mp3.asset.json";
export const DEFENSE_CHARACTER_CLIPS = [
  { url: assetUrl(clip0.url), duration: 2.44 },
  { url: assetUrl(clip1.url), duration: 3.2 },
  { url: assetUrl(clip2.url), duration: 3.2 },
  { url: assetUrl(clip3.url), duration: 5.12 },
  { url: assetUrl(clip4.url), duration: 6.44 },
];
