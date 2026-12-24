import { SAMPLE_TYPES } from "@/lib/services/voices";

// Blob URLs kept for this browser visit, so a voice preview is generated once, not on every tap.
const cache = new Map<string, string>();

function cacheKey(name: string, extension: string) {
  return `${name}.${extension}`;
}

function mimeType(extension: string) {
  return SAMPLE_TYPES[extension] ?? "audio/mpeg";
}

export function cachedAudio(name: string, extension = "mp3") {
  return cache.get(cacheKey(name, extension)) ?? null;
}

export async function saveAudio(name: string, audio: ArrayBuffer, extension = "mp3") {
  const key = cacheKey(name, extension);
  const previous = cache.get(key);
  if (previous) URL.revokeObjectURL(previous);
  const uri = URL.createObjectURL(new Blob([audio], { type: mimeType(extension) }));
  cache.set(key, uri);
  return uri;
}

// Fetches a stored file into a blob URL the player can use
export async function downloadAudio(name: string, url: string, extension = "mp3") {
  const cached = cachedAudio(name, extension);
  if (cached) return cached;
  const response = await fetch(url);
  if (!response.ok) throw new Error("Couldn't download the audio.");
  return saveAudio(name, await response.arrayBuffer(), extension);
}

export function deleteCachedAudio(name: string, extension = "mp3") {
  const key = cacheKey(name, extension);
  const uri = cache.get(key);
  if (uri) URL.revokeObjectURL(uri);
  cache.delete(key);
}

export async function readAudioBase64(uri: string) {
  const bytes = new Uint8Array(await (await fetch(uri)).arrayBuffer());
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}
