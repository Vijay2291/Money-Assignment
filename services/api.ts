const API_KEY = "goldapi-9ge7smn0f0q9d-io"; // 👈 Replace with your real key
const BASE_URL = "https://www.goldapi.io/api";

export interface MetalData {
  name: string;
  symbol: string;
  price: number;
  prev_close: number;
  quality: string;
  timestamp: string;
  fullDate: string;
  // Extra fields from GoldAPI
  ask: number;
  bid: number;
}

export const fetchMetalData = async (symbol: string): Promise<MetalData> => {
  // Map our display symbols to GoldAPI's codes
  const metalMapping: Record<string, string> = {
    GOLD: "XAU",
    SILVER: "XAG",
    PLATINUM: "XPT",
    PALLADIUM: "XPD",
  };

  const apiSymbol = metalMapping[symbol] || symbol;

  try {
    const response = await fetch(`${BASE_URL}/${apiSymbol}/INR`, {
      method: "GET",
      headers: {
        "x-access-token": API_KEY,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      throw new Error(`API Error: ${response.status}`);
    }

    const json = await response.json();

    // Map GoldAPI response to our app's MetalData interface
    return {
      name: symbol.charAt(0) + symbol.slice(1).toLowerCase(),
      symbol: symbol,
      price: json.price,
      prev_close: json.prev_close_price || json.price, // Fallback if not provided
      quality: symbol === "GOLD" ? "24K" : "Pure",
      ask: json.ask,
      bid: json.bid,
      timestamp: new Date(json.timestamp * 1000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      fullDate: new Date(json.timestamp * 1000).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
      }),
    };
  } catch (error) {
    console.error("Fetch failed:", error);
    throw error;
  }
};
