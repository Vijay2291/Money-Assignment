import React, { useEffect, useRef, useState } from "react";
import {
    ActivityIndicator,
    Animated,
    StyleSheet,
    Text,
    TouchableOpacity,
    useColorScheme,
    View,
} from "react-native";
import { fetchMetalData, MetalData } from "../services/api";

interface MetalCardProps {
  symbol: string;
  onPress: (data: MetalData) => void;
}

export default function MetalCard({ symbol, onPress }: MetalCardProps) {
  const [data, setData] = useState<MetalData | null>(null);
  const [loading, setLoading] = useState(true);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    load();
  }, [symbol]);

  const load = async () => {
    try {
      const result = await fetchMetalData(symbol);
      setData(result);
      // Trigger Animation
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: true,
      }).start();
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (val: number) =>
    new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "INR",
    }).format(val);

  if (loading)
    return (
      <View style={[styles.card, isDark && styles.cardDark]}>
        <ActivityIndicator color="#007AFF" />
      </View>
    );

  if (!data) return null;

  return (
    <Animated.View
      style={{
        opacity: fadeAnim,
        transform: [
          {
            translateY: fadeAnim.interpolate({
              inputRange: [0, 1],
              outputRange: [20, 0],
            }),
          },
        ],
      }}
    >
      <TouchableOpacity
        style={[styles.card, isDark && styles.cardDark]}
        onPress={() => onPress(data)}
      >
        <View>
          <Text style={[styles.name, isDark && styles.textDark]}>
            {data.name} ({data.quality})
          </Text>
          <Text style={[styles.price, isDark && styles.textWhite]}>
            {formatCurrency(data.price)}
          </Text>
        </View>
        <Text style={styles.time}>{data.timestamp}</Text>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 16,
    marginVertical: 8,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    elevation: 3,
    shadowOpacity: 0.1,
  },
  cardDark: { backgroundColor: "#1C1C1E" },
  name: { fontSize: 16, fontWeight: "600", color: "#555" },
  textDark: { color: "#AAA" },
  textWhite: { color: "#FFF" },
  price: { fontSize: 24, fontWeight: "bold", color: "#1a1a1a", marginTop: 4 },
  time: { fontSize: 12, color: "#999" },
});
