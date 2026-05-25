// Seeded random number generator — same symbol always produces same data
function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

const BASE_PRICES = {
  AAPL: 185, GOOGL: 172, MSFT: 415, TSLA: 240,
  NVDA: 870, AMZN: 188, META: 515, NFLX: 630,
};

export const COMPANY_NAMES = {
  AAPL: "Apple Inc.",
  GOOGL: "Alphabet Inc.",
  MSFT: "Microsoft Corp.",
  TSLA: "Tesla Inc.",
  NVDA: "NVIDIA Corp.",
  AMZN: "Amazon.com Inc.",
  META: "Meta Platforms",
  NFLX: "Netflix Inc.",
  AMD: "Advanced Micro Devices",
  INTC: "Intel Corp.",
  JPM: "JPMorgan Chase",
  BAC: "Bank of America",
  UBER: "Uber Technologies",
  SNAP: "Snap Inc.",
  SPOT: "Spotify Technology",
};

// Generates `days` days of daily closing prices for a symbol
export function generateHistory(symbol, days = 30) {
  const seed = symbol.split("").reduce((a, c) => a + c.charCodeAt(0) * 31, 0);
  const rand = seededRand(seed);
  let price = BASE_PRICES[symbol] || 50 + rand() * 300;
  const now = Date.now();

  return Array.from({ length: days }, (_, i) => {
    // Small random walk — slight upward drift (0.47 not 0.5)
    price = Math.max(1, price * (1 + (rand() - 0.47) * 0.028));
    const date = new Date(now - (days - 1 - i) * 86_400_000);
    return {
      date: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
      price: +price.toFixed(2),
    };
  });
}

// Generates a mock quote from the last two days of history
export function generateQuote(symbol) {
  const history = generateHistory(symbol, 30);
  const prev = history[history.length - 2].price;
  const curr = history[history.length - 1].price;
  const change = +(curr - prev).toFixed(2);
  return {
    price: curr,
    open: prev,
    high: +(Math.max(curr, prev) * 1.008).toFixed(2),
    low: +(Math.min(curr, prev) * 0.992).toFixed(2),
    change,
    changePct: +((change / prev) * 100).toFixed(2),
  };
}
