import { Text } from "react-native";

type WordmarkProps = {
  height?: number;
  color?: string;
};

export function Wordmark({ height = 35, color = "#141414" }: WordmarkProps) {
  return (
    <Text style={{ color, fontSize: height * 0.82, fontWeight: "800", letterSpacing: -0.8 }}>
      Timbr
    </Text>
  );
}
