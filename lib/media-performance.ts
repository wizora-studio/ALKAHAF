import type { MediaAssetRecord } from "@/lib/cms-types";

type Photo = Pick<MediaAssetRecord, "public_url" | "width" | "height" | "size_bytes" | "variants" | "updated_at">;
export const mobileBudget = 250 * 1024;
export const largeBudget = 550 * 1024;

export function isManagedPhoto(url: string) {
  return url.startsWith("/api/media/asset/") || /^https:\/\/[^/]+\/storage\/v1\/object\/public\/cms-media\//.test(url);
}

export function imageProfile(asset: Photo) {
  const { width, height, size_bytes: bytes, public_url: src } = asset;
  const variants = Object.values(asset.variants || {})
    .filter(v => v.width > 0 && v.width < width && isManagedPhoto(v.url))
    .sort((a,b) => a.width - b.width);
  const stamp = encodeURIComponent(asset.updated_at);
  const full = { width, url: src, size_bytes: bytes };
  const choices = [...variants, full];
  const mobile = choices.find(v => v.width >= 800) ?? full;
  const versioned = (url: string) => url + (url.includes("?") ? "&" : "?") + "v=" + stamp;
  return {
    width, height, bytes, mobileBytes: mobile.size_bytes,
    thumbnail: versioned(choices[0].url),
    srcSet: width ? choices.map(v => versioned(v.url) + " " + v.width + "w").join(", ") : "",
  };
}

export type ImageProfile = ReturnType<typeof imageProfile>;

export function imageWarning(photo: ImageProfile) {
  if (!photo.width || !photo.height) return "Image dimensions unavailable. Re-upload to optimize.";
  if (photo.mobileBytes > mobileBudget) return "Heavy mobile image. Try a tighter crop or a simpler background.";
  if (photo.bytes > largeBudget) return "Large desktop image. Check the page speed before publishing.";
  return "";
}
