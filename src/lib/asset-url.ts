// Lovable CDN assets are served under /__l5e/assets-v1/ by this app's own host.
// Keep one resolver so every media reference goes through the same place.
export function assetUrl(url: string): string {
  return url;
}
