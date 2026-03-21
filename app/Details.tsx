import { Stack, useLocalSearchParams } from "expo-router";
import React from "react";
import {
    Dimensions,
    StyleSheet,
    Text,
    useColorScheme,
    View,
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { SafeAreaView } from "react-native-safe-area-context";

export default function DetailsScreen() {
  const { metal } = useLocalSearchParams<{ metal: string }>();
  const data = JSON.parse(metal!);
  const isDark = useColorScheme() === "dark";
  const screenWidth = Dimensions.get("window").width;

  // Currency Formatter for INR
  const format = (val: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0, // Keeps UI clean
    }).format(val);

  // Y-Axis Label Formatter (Fixes the overlapping/invisible numbers)
  const formatYLabel = (value: string) => {
    const num = parseFloat(value);
    if (num >= 100000) return `${(num / 100000).toFixed(1)}L`; // Lakhs
    if (num >= 1000) return `${(num / 1000).toFixed(0)}k`; // Thousands
    return value;
  };

  // Generate Unique Trend based on metal name for visual variety
  const generateTrend = (price: number, name: string) => {
    const seed = name.length;
    return [
      price * (0.98 + (seed % 3) * 0.01),
      price * (1.01 - (seed % 2) * 0.02),
      price * (0.99 + (seed % 4) * 0.005),
      price * (1.02 - (seed % 5) * 0.01),
      price * (0.97 + (seed % 2) * 0.03),
      price,
    ];
  };

  const trendData = generateTrend(data.price, data.name);

  // Determine Chart Color based on Metal
  const getChartColor = () => {
    if (data.name.toLowerCase().includes("gold")) return "#FFD700";
    if (data.name.toLowerCase().includes("silver")) return "#C0C0C0";
    return "#28A745"; // Default Green
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <Stack.Screen options={{ title: `${data.name} Performance` }} />

      <View style={styles.content}>
        <Text style={[styles.header, isDark && styles.textWhite]}>
          {data.name} Market Trend
        </Text>

        <View style={styles.chartContainer}>
          <LineChart
            data={{
              labels: ["-5h", "-4h", "-3h", "-2h", "-1h", "Now"],
              datasets: [{ data: trendData }],
            }}
            width={screenWidth - 200}
            height={240}
            yAxisLabel="₹"
            formatYLabel={formatYLabel}
            chartConfig={{
              backgroundColor: isDark ? "#1C1C1E" : "#ffffff",
              backgroundGradientFrom: isDark ? "#1C1C1E" : "#ffffff",
              backgroundGradientTo: isDark ? "#1C1C1E" : "#ffffff",
              decimalPlaces: 0,
              color: (opacity = 1) => getChartColor(),
              labelColor: (opacity = 1) =>
                isDark
                  ? `rgba(255, 255, 255, ${opacity})`
                  : `rgba(0, 0, 0, ${opacity})`,
              propsForLabels: {
                fontSize: 10,
                fontWeight: "bold",
              },
              propsForDots: {
                r: "5",
                strokeWidth: "2",
                stroke: isDark ? "#FFF" : "#000",
              },
            }}
            bezier
            style={styles.chartStyle}
            yAxisInterval={1}
          />
        </View>

        <View style={[styles.box, isDark && styles.boxDark]}>
          <DetailRow
            label="Live Price"
            value={format(data.price)}
            isDark={isDark}
            highlight
          />
          <DetailRow
            label="24h High"
            value={format(data.ask)}
            isDark={isDark}
          />
          <DetailRow label="24h Low" value={format(data.bid)} isDark={isDark} />
          <DetailRow
            label="Updated At"
            value={data.timestamp}
            isDark={isDark}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

function DetailRow({ label, value, isDark, highlight }: any) {
  return (
    <View style={styles.row}>
      <Text style={{ color: isDark ? "#AAA" : "#666", fontSize: 16 }}>
        {label}
      </Text>
      <Text
        style={{
          fontWeight: "bold",
          fontSize: 16,
          color: highlight ? "#28A745" : isDark ? "#FFF" : "#000",
        }}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFF" },
  containerDark: { backgroundColor: "#000" },
  content: { padding: 20 },
  header: { fontSize: 24, fontWeight: "bold", marginBottom: 15 },
  textWhite: { color: "#FFF" },
  chartContainer: {
    alignItems: "center",
    marginVertical: 10,
    backgroundColor: "transparent",
  },
  chartStyle: {
    marginVertical: 8,
    borderRadius: 16,
    paddingRight: 50, // Necessary to prevent Y-axis labels from being cut off
  },
  box: {
    backgroundColor: "#F8F9FA",
    borderRadius: 16,
    padding: 15,
    marginTop: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  boxDark: { backgroundColor: "#1C1C1E" },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingVertical: 18,
    borderBottomWidth: 1,
    borderBottomColor: "#333",
  },
});
