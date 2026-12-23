import { Image } from "expo-image";

type TimboState = "idle" | "thinking" | "done" | "error";

const sources = {
  idle: require("@/assets/brand/mascot/orb-idle.webp"),
  thinking: require("@/assets/brand/mascot/orb-idle.webp"),
  done: require("@/assets/brand/mascot/orb-done.webp"),
  error: require("@/assets/brand/mascot/orb-idle.webp"),
};

export function Timbo({ state = "idle", size = 46 }: { state?: TimboState; size?: number; stand?: boolean }) {
  return <Image source={sources[state]} style={{ width: size, height: size }} />;
}
