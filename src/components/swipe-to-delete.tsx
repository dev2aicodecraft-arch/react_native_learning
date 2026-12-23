import { SymbolView } from "expo-symbols";
import type { ReactNode } from "react";
import { Pressable } from "react-native";
import ReanimatedSwipeable, { type SwipeableMethods } from "react-native-gesture-handler/ReanimatedSwipeable";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";

function DeleteButton({
  progress,
  swipeable,
  onDelete,
}: {
  progress: SharedValue<number>;
  swipeable: SwipeableMethods;
  onDelete: () => void;
}) {
  const style = useAnimatedStyle(() => ({ opacity: progress.value > 0 ? 1 : 0 }));
  return (
    <Animated.View style={style}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Delete"
        onPress={() => {
          swipeable.close();
          onDelete();
        }}
        className="ml-2 h-full w-16 items-center justify-center rounded-card bg-danger active:opacity-80"
      >
        <SymbolView name={{ ios: "trash", android: "delete", web: "delete" }} size={20} tintColor="#ffffff" />
      </Pressable>
    </Animated.View>
  );
}

export function SwipeToDelete({ children, onDelete }: { children: ReactNode; onDelete: () => void }) {
  return (
    <ReanimatedSwipeable
      friction={2}
      rightThreshold={40}
      overshootRight={false}
      renderRightActions={(progress, _translation, swipeable) => (
        <DeleteButton progress={progress} swipeable={swipeable} onDelete={onDelete} />
      )}
    >
      {children}
    </ReanimatedSwipeable>
  );
}
