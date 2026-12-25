import { NativeTabs } from "expo-router/native-tabs";
import { Platform } from "react-native";

import WebTabs from "@/components/web-tabs";

export default function TabLayout() {
  if (Platform.OS === "web") {
    return <WebTabs />;
  }

  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon sf="house.fill" md="home" />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="voice">
        <NativeTabs.Trigger.Icon
          sf="person.wave.2.fill"
          md="record_voice_over"
        />
        <NativeTabs.Trigger.Label>Voice</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="studio">
        <NativeTabs.Trigger.Icon sf="mic.fill" md="mic" />
        <NativeTabs.Trigger.Label>Studio</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="explore">
        <NativeTabs.Trigger.Icon sf="books.vertical.fill" md="library_music" />
        <NativeTabs.Trigger.Label>Explore</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
