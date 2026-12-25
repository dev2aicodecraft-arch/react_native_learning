import colors from "@/constants/colors";
import { Text } from "react-native";

type WordmarkProps = {
  height?: number;
  color?: string;
};
const name = process.env.EXPO_PUBLIC_APP_NAME;
export function Wordmark({ height = 35, color = colors.header }: WordmarkProps) {
  return (
    <Text
      style={{
        color,
        fontSize: height * 0.82,
        fontWeight: "900",
        letterSpacing: -0.8,
      }}
    >
      {name}
    </Text>
  );
}
