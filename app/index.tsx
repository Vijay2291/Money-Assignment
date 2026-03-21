import { Stack, useRouter } from "expo-router";
import React, { useState } from "react";
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    useColorScheme,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import MetalCard from "../components/MetalCard";

export default function HomeScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // State to force re-render on refresh
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <Stack.Screen
        options={{
          title: "Live Markets",
          headerRight: () => (
            <TouchableOpacity onPress={() => setRefreshKey((prev) => prev + 1)}>
              <Text
                style={{ color: "#fff", fontWeight: "bold", marginRight: 10 }}
              >
                Refresh
              </Text>
            </TouchableOpacity>
          ),
        }}
      />

      <ScrollView key={refreshKey} contentContainerStyle={{ padding: 20 }}>
        <Text style={[styles.title, isDark && styles.textWhite]}>
          Market Overview
        </Text>
        {["GOLD", "SILVER", "PLATINUM", "PALLADIUM"].map((m) => (
          <MetalCard
            key={`${m}-${refreshKey}`}
            symbol={m}
            onPress={(data) =>
              router.push({
                pathname: "/Details",
                params: { metal: JSON.stringify(data) },
              })
            }
          />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F8F9FA" },
  containerDark: { backgroundColor: "#000" },
  title: { fontSize: 28, fontWeight: "800", marginBottom: 20 },
  textWhite: { color: "#FFF" },
});
