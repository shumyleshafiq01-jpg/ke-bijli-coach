import { Tabs } from "expo-router";
import { Platform, Text } from "react-native";
import { theme } from "@/constants/Theme";

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.amber,
        tabBarInactiveTintColor: theme.muted,
        tabBarStyle: {
          backgroundColor: theme.card,
          borderTopColor: theme.border,
        },
        headerStyle: { backgroundColor: theme.bg },
        headerTintColor: theme.text,
        headerTitleStyle: { fontWeight: "700" },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color }) => <TabIcon emoji="⚡" color={color} />,
        }}
      />
      <Tabs.Screen
        name="appliances"
        options={{
          title: "Saman",
          tabBarIcon: ({ color }) => <TabIcon emoji="🔌" color={color} />,
        }}
      />
      <Tabs.Screen
        name="scheduler"
        options={{
          title: "Schedule",
          tabBarIcon: ({ color }) => <TabIcon emoji="📅" color={color} />,
        }}
      />
      <Tabs.Screen
        name="bill"
        options={{
          title: "Bill",
          tabBarIcon: ({ color }) => <TabIcon emoji="🧾" color={color} />,
        }}
      />
    </Tabs>
  );
}

function TabIcon({ emoji, color }: { emoji: string; color: string }) {
  return (
    <Text
      style={{
        fontSize: Platform.OS === "ios" ? 22 : 20,
        opacity: color === theme.amber ? 1 : 0.7,
      }}
    >
      {emoji}
    </Text>
  );
}
