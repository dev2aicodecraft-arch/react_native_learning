import { Image } from "expo-image";
import { Text, View } from "react-native";

type AvatarProps = {
  name: string;
  imageUrl?: string | null;
  size?: number;
};

export function Avatar({ name, imageUrl, size = 44 }: AvatarProps) {
  const initial = name.trim().charAt(0).toUpperCase() || "T";

  return (
    <View
      className="items-center justify-center overflow-hidden bg-button"
      style={{ width: size, height: size, borderRadius: size / 2 }}
    >
      {imageUrl ? (
        <Image source={{ uri: imageUrl }} style={{ width: size, height: size }} />
      ) : (
        <Text className="font-extrabold text-on-button" style={{ fontSize: size * 0.38 }}>
          {initial}
        </Text>
      )}
    </View>
  );
}
