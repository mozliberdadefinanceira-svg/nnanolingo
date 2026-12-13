import { createHash } from "node:crypto";

/** Production IDs must be identical in Lovable and a GitHub checkout at another root. */
export function portableFunctionId({ filename, functionName }: { filename: string; functionName: string }): string {
  const file = filename.replace(/\\/g, "/");
  const marker = file.lastIndexOf("/src/");
  const relative = marker >= 0 ? file.slice(marker + 1) : file.replace(/^\.\//, "");
  return createHash("sha256").update(`nanolingo-v1:${relative}:${functionName}`).digest("hex");
}
