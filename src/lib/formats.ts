export const FORMATS = [
  { value: "SHORT", label: "Short" },
  { value: "EXPLAINER", label: "Explainer" },
  { value: "NARRATION", label: "Narration" },
  { value: "STORY", label: "Story" },
  { value: "AD", label: "Ad" },
  { value: "PODCAST_INTRO", label: "Podcast intro" },
] as const;

export type ProjectFormat = (typeof FORMATS)[number]["value"];

export function findFormat(value: string) {
  return FORMATS.find((format) => format.value === value) ?? FORMATS[0];
}
