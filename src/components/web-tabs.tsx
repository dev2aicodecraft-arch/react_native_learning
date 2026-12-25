import { Image } from "expo-image";
import {
  TabList,
  Tabs,
  TabSlot,
  TabTrigger,
  type TabListProps,
  type TabTriggerSlotProps,
} from "expo-router/ui";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const PHONE_MAX_WIDTH = 768;
const ISLAND_CLEARANCE = 12;

export default function WebTabs() {
  const { width } = useWindowDimensions();
  const isPhone = width < PHONE_MAX_WIDTH;

  return (
    <Tabs>
      <TabSlot
        style={[styles.slot, isPhone ? styles.slotPhone : styles.slotDesktop]}
      />
      <TabList asChild>
        <IslandTabList isPhone={isPhone}>
          <TabTrigger name="index" href="/" asChild>
            <IslandTabButton
              icon={require("@/assets/images/tabIcons/home.png")}
            >
              Home
            </IslandTabButton>
          </TabTrigger>
          <TabTrigger name="Voice" href="/voice" asChild>
            <IslandTabButton
              icon={require("@/assets/images/tabIcons/explore.png")}
            >
              Voice
            </IslandTabButton>
          </TabTrigger>
          <TabTrigger name="studio" href="/studio" asChild>
            <IslandTabButton
              icon={require("@/assets/images/tabIcons/explore.png")}
            >
              Studio
            </IslandTabButton>
          </TabTrigger>
          <TabTrigger name="explore" href="/explore" asChild>
            <IslandTabButton
              icon={require("@/assets/images/tabIcons/explore.png")}
            >
              Explore
            </IslandTabButton>
          </TabTrigger>
        </IslandTabList>
      </TabList>
    </Tabs>
  );
}

// Mobile browsers move a bottom bar up when the keyboard opens. Push it back down
// by the covered height so Home, Voice, Studio, and Explore stay put.
function useKeyboardCoveredHeight(enabled: boolean) {
  const startHeight = useRef(0);
  const [covered, setCovered] = useState(0);

  useEffect(() => {
    if (!enabled || typeof window === "undefined") return;
    startHeight.current = window.innerHeight;

    const update = () => {
      const viewport = window.visualViewport;
      const visibleBottom = viewport
        ? viewport.offsetTop + viewport.height
        : window.innerHeight;
      // A closed keyboard leaves the visible area nearly as tall as the window.
      if (window.innerHeight - visibleBottom < 80) {
        startHeight.current = window.innerHeight;
      }
      setCovered(Math.max(0, startHeight.current - visibleBottom));
    };

    update();
    window.visualViewport?.addEventListener("resize", update);
    window.visualViewport?.addEventListener("scroll", update);
    window.addEventListener("resize", update);
    return () => {
      window.visualViewport?.removeEventListener("resize", update);
      window.visualViewport?.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [enabled]);

  return covered;
}

function IslandTabList({
  isPhone,
  children,
  style,
  ...props
}: TabListProps & { isPhone: boolean }) {
  const insets = useSafeAreaInsets();
  const keyboardCovered = useKeyboardCoveredHeight(isPhone);

  return (
    <View
      {...props}
      pointerEvents="box-none"
      style={[
        style,
        styles.dock,
        isPhone
          ? { bottom: Math.max(insets.bottom, 12) - keyboardCovered }
          : { top: Math.max(insets.top, 12) },
      ]}
    >
      <View style={styles.island}>{children}</View>
    </View>
  );
}

type IslandTabButtonProps = Omit<TabTriggerSlotProps, "ref"> &
  Pick<ComponentProps<typeof Pressable>, "ref"> & {
    icon: number;
  };

function IslandTabButton({
  children,
  isFocused,
  icon,
  ...props
}: IslandTabButtonProps) {
  return (
    <Pressable
      {...props}
      style={({ pressed }) => [
        styles.tab,
        isFocused && styles.tabFocused,
        pressed && styles.pressed,
      ]}
    >
      <Image
        source={icon}
        style={[styles.icon, { tintColor: isFocused ? "#ffffff" : "#8e8e93" }]}
      />
      <Text style={[styles.label, isFocused && styles.labelFocused]}>
        {children}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  slot: {
    flex: 1,
  },
  slotPhone: {
    paddingBottom: ISLAND_CLEARANCE,
  },
  slotDesktop: {
    paddingTop: ISLAND_CLEARANCE,
  },
  dock: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
  },
  island: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    padding: 5,
    borderRadius: 999,
    backgroundColor: "#000000",
    shadowColor: "#000000",
    shadowOpacity: 0.4,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
  },
  tab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 999,
  },
  tabFocused: {
    backgroundColor: "#2c2c2e",
  },
  icon: {
    width: 18,
    height: 18,
  },
  label: {
    color: "#8e8e93",
    fontSize: 14,
    fontWeight: "600",
  },
  labelFocused: {
    color: "#ffffff",
  },
  pressed: {
    opacity: 0.75,
  },
});
