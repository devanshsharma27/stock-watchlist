import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useQuote } from "../hooks/useQuote";
import { useHistory } from "../hooks/useHistory";
import { COMPANY_NAMES } from "../utils/mockData";

const COLOR_UP = "#00d4a0";
const COLOR_DN = "#ff4d6d";

// Custom tooltip for the Recharts chart
function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="chart-tooltip">
      <div>${payload[0].value.toFixed(2)}</div>
      <div className="chart-tooltip-date">{payload[0].payload.date}</div>
    </div>
  );
}

/**
 * DetailPanel
 *
 * Demonstrates "lifting state up":
 * - `symbol` is owned by the parent App component
 * - It's passed down as a prop here
 * - When it changes, both useQuote and useHistory automatically
 *   re-run because symbol is in their dependency arrays
 *
 * Also demonstrates local UI state:
 * - `days` lives here (not in the parent) because only this
 *   component needs it — don't lift state higher than necessary
 */
export function DetailPanel({ symbol, apiKey }) {
  // Local state — only DetailPanel cares about which time period is selected
  const [days, setDays] = useState(30);

  const { data: quote, loading: qLoading } = useQuote(symbol, apiKey);
  const { data: history, loading: hLoading } = useHistory(symbol, days, apiKey);

  // Empty state when nothing is selected
  if (!symbol) {
    return (
      <div className="empty-state">
        <div className="empty-icon">📈</div>
        <div className="empty-title">Select a stock</div>
        <div className="empty-sub">Pick from your watchlist to view the chart</div>
      </div>
    );
  }

  const isUp = quote ? quote.changePct >= 0 : true;
  const color = isUp ? COLOR_UP : COLOR_DN;
  const company = COMPANY_NAMES[symbol] || symbol;

  // Y-axis domain with a little padding
  const minPrice = history.length
    ? Math.min(...history.map((d) => d.price)) * 0.997
    : 0;
  const maxPrice = history.length
    ? Math.max(...history.map((d) => d.price)) * 1.003
    : 100;

  return (
    <div className="detail">

      {/* ── Price header ─────────────────────────────────── */}
      <div className="detail-head">
        <div className="sym-row">
          <div>
            <div className="sym-ticker">{symbol}</div>
            <div className="sym-company">{company}</div>
          </div>

          <div className="sym-price-block">
            {qLoading ? (
              <div className="price-loading">···</div>
            ) : quote ? (
              <>
                <div className="price-big" style={{ color }}>
                  ${quote.price.toFixed(2)}
                </div>
                <div className={`price-change ${isUp ? "up" : "dn"}`}>
                  {isUp ? "+" : ""}
                  {quote.change?.toFixed(2)} ({isUp ? "+" : ""}
                  {quote.changePct?.toFixed(2)}%)
                </div>
              </>
            ) : null}
          </div>
        </div>
      </div>

      {/* ── OHLC stats row ───────────────────────────────── */}
      {quote && !qLoading && (
        <div className="stats-bar">
          {[
            ["Open", `$${quote.open?.toFixed(2)}`],
            ["High", `$${quote.high?.toFixed(2)}`],
            ["Low",  `$${quote.low?.toFixed(2)}`],
          ].map(([label, val]) => (
            <div className="stat-cell" key={label}>
              <div className="stat-label">{label}</div>
              <div className="stat-value">{val}</div>
            </div>
          ))}
          <div className="stat-cell">
            <div className="stat-label">Live</div>
            <div className="stat-value">
              <span className="live-dot" /> 30s
            </div>
          </div>
        </div>
      )}

      {/* ── Chart ────────────────────────────────────────── */}
      <div className="chart-area">
        <div className="chart-controls">
          <span className="chart-label">Price history</span>
          <div className="period-group">
            {[
              [7,  "7D"],
              [30, "1M"],
              [90, "3M"],
            ].map(([d, label]) => (
              <button
                key={d}
                className={`period-btn ${days === d ? "active" : ""}`}
                onClick={() => setDays(d)}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {hLoading ? (
          <div className="chart-loading">Loading chart···</div>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <AreaChart
              data={history}
              margin={{ top: 4, right: 16, left: 0, bottom: 0 }}
            >
              <defs>
                <linearGradient id="grad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor={color} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={color} stopOpacity={0} />
                </linearGradient>
              </defs>

              <XAxis
                dataKey="date"
                tick={{ fill: "#2d4560", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }}
                tickLine={false}
                axisLine={false}
                interval={Math.floor(history.length / 5)}
              />
              <YAxis
                domain={[minPrice, maxPrice]}
                tick={{ fill: "#2d4560", fontSize: 10, fontFamily: "JetBrains Mono, monospace" }}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${v.toFixed(0)}`}
                width={56}
              />
              <Tooltip
                content={<ChartTooltip />}
                cursor={{ stroke: "#1c2a38", strokeWidth: 1 }}
              />
              <Area
                type="monotone"
                dataKey="price"
                stroke={color}
                strokeWidth={1.5}
                fill="url(#grad)"
                dot={false}
                activeDot={{ r: 3, fill: color }}
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
