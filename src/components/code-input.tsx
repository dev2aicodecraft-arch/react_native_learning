import { Text, TextInput, View } from "react-native";

type CodeInputProps = {
  value: string;
  onChangeText: (value: string) => void;
  onComplete?: (value: string) => void;
};

const CODE_LENGTH = 6;

export function CodeInput({ value, onChangeText, onComplete }: CodeInputProps) {
  const digits = value.replace(/\D/g, "").slice(0, CODE_LENGTH);

  const update = (next: string) => {
    const cleaned = next.replace(/\D/g, "").slice(0, CODE_LENGTH);
    onChangeText(cleaned);
    if (cleaned.length === CODE_LENGTH) onComplete?.(cleaned);
  };

  return (
    <View>
      <View className="flex-row gap-2">
        {Array.from({ length: CODE_LENGTH }, (_, index) => (
          <View
            key={index}
            className="h-12 flex-1 items-center justify-center rounded-button border border-line bg-card"
          >
            <Text className="text-lg font-bold text-ink">{digits[index] ?? ""}</Text>
          </View>
        ))}
      </View>
      <TextInput
        value={digits}
        onChangeText={update}
        keyboardType="number-pad"
        textContentType="oneTimeCode"
        autoComplete="one-time-code"
        maxLength={CODE_LENGTH}
        autoFocus
        caretHidden
        className="absolute inset-0 opacity-0"
      />
    </View>
  );
}
