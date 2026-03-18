import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  CartesianGrid,
} from "recharts";
import {
  getDailyChartData,
  getMonthlyChartData,
  groupByCategory,
  formatCurrency,
} from "../utils";

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="px-3 py-2 rounded-xl shadow-lg text-sm"
        style={{
          backgroundColor: "#1a1208",
          color: "#faf7f2",
          border: "1px solid #3f3018",
        }}
      >
        <p className="font-semibold">{label}</p>
        <p style={{ color: "#d4a843", fontFamily: "'JetBrains Mono',monospace" }}>
          {formatCurrency(payload[0].value)}
        </p>
      </div>
    );
  }
  return null;
};

export function WeeklyBarChart({ expenses }) {
  const data = getDailyChartData(expenses, 7);
  return (
    <div>
      <h3
        className="text-sm font-semibold mb-3"
        style={{ color: "#574223", fontFamily: "'Playfair Display',serif" }}
      >
        Last 7 Days
      </h3>
      <ResponsiveContainer width="100%" height={180}>
        <BarChart data={data} barCategoryGap="35%">
          <XAxis
            dataKey="date"
            tick={{ fontSize: 11, fill: "#a08862" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "rgba(196,82,42,0.05)" }} />
          <Bar dataKey="amount" radius={[6, 6, 0, 0]} fill="#c4522a" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function MonthlyLineChart({ expenses }) {
  const data = getMonthlyChartData(expenses);
  return (
    <div>
      <h3
        className="text-sm font-semibold mb-3"
        style={{ color: "#574223", fontFamily: "'Playfair Display',serif" }}
      >
        Monthly Trend (12 months)
      </h3>
      <ResponsiveContainer width="100%" height={180}>
        <LineChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e8ddd2" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 10, fill: "#a08862" }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} />
          <Line
            type="monotone"
            dataKey="amount"
            stroke="#1a3a6b"
            strokeWidth={2.5}
            dot={{ fill: "#1a3a6b", r: 3 }}
            activeDot={{ r: 6, fill: "#c4522a" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export function CategoryPieChart({ expenses }) {
  const data = groupByCategory(expenses);
  if (data.length === 0) return null;

  return (
    <div>
      <h3
        className="text-sm font-semibold mb-3"
        style={{ color: "#574223", fontFamily: "'Playfair Display',serif" }}
      >
        By Category
      </h3>
      <div className="flex gap-4 items-center">
        <ResponsiveContainer width={140} height={140}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={40}
              outerRadius={65}
              dataKey="amount"
              strokeWidth={2}
              stroke="#faf7f2"
            >
              {data.map((entry, index) => (
                <Cell key={index} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip
              formatter={(val) => formatCurrency(val)}
              contentStyle={{
                backgroundColor: "#1a1208",
                border: "none",
                borderRadius: "8px",
                color: "#faf7f2",
                fontSize: "12px",
              }}
            />
          </PieChart>
        </ResponsiveContainer>
        <div className="flex-1 space-y-1.5 overflow-y-auto max-h-40">
          {data.slice(0, 6).map((cat) => (
            <div key={cat.id} className="flex items-center gap-2 text-xs">
              <div
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: cat.color }}
              />
              <span className="truncate flex-1" style={{ color: "#574223" }}>
                {cat.icon} {cat.label}
              </span>
              <span
                className="font-medium flex-shrink-0"
                style={{
                  color: "#1a1208",
                  fontFamily: "'JetBrains Mono',monospace",
                  fontSize: "0.65rem",
                }}
              >
                {formatCurrency(cat.amount)}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
