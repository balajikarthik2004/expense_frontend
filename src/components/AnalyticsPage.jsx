import { useMemo } from "react";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer,
  LineChart, Line, CartesianGrid, AreaChart, Area, RadialBarChart, RadialBar, Legend,
} from "recharts";
import {
  formatCurrency, totalAmount, filterByPeriod, groupByCategory,
  getWeeklyData, getMonthlyChartData, getDailyAverage, getLargestExpense,
  getStreakDays, getCategoryById, CATEGORIES,
} from "../utils";
import { TrendingUp, TrendingDown, Zap, Award, Target, Calendar } from "lucide-react";

const Tip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="px-3 py-2 rounded-xl shadow-lg text-sm" style={{ backgroundColor: "#1a1208", color: "#faf7f2", border: "1px solid #3f3018" }}>
      <p className="font-semibold">{label || payload[0]?.name}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color || "#d4a843", fontFamily: "'JetBrains Mono',monospace" }}>
          {p.name !== "amount" ? `${p.name}: ` : ""}{typeof p.value === "number" ? formatCurrency(p.value) : p.value}
        </p>
      ))}
    </div>
  );
};

function InsightCard({ icon: Icon, label, value, sub, color }) {
  return (
    <div className="rounded-2xl p-4 flex items-start gap-3 animate-slide-up" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2", boxShadow: "0 2px 8px rgba(26,18,8,0.05)" }}>
      <div className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0" style={{ backgroundColor: `${color}18` }}>
        <Icon size={18} style={{ color }} />
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#86693e" }}>{label}</p>
        <p className="text-lg font-bold mt-0.5 truncate" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>{value}</p>
        {sub && <p className="text-xs mt-0.5" style={{ color: "#a08862" }}>{sub}</p>}
      </div>
    </div>
  );
}

export default function AnalyticsPage({ expenses, income }) {
  const monthlyData = useMemo(() => getMonthlyChartData(expenses), [expenses]);
  const weeklyData  = useMemo(() => getWeeklyData(expenses, 8), [expenses]);

  const thisMonth = filterByPeriod(expenses, "month");
  const lastMonthStart = (() => { const d = new Date(); d.setMonth(d.getMonth()-1); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-01`; })();
  const lastMonthEnd   = (() => { const d = new Date(); d.setDate(0); return d.toISOString().split("T")[0]; })();
  const lastMonth = expenses.filter((e) => e.date >= lastMonthStart && e.date <= lastMonthEnd);

  const thisMonthTotal = totalAmount(thisMonth);
  const lastMonthTotal = totalAmount(lastMonth);
  const monthChange = lastMonthTotal > 0 ? ((thisMonthTotal - lastMonthTotal) / lastMonthTotal) * 100 : 0;

  const catData = useMemo(() => groupByCategory(filterByPeriod(expenses, "year")), [expenses]);
  const dailyAvg = getDailyAverage(expenses, "month").toFixed(2);
  const largest = getLargestExpense(expenses);
  const streak = getStreakDays(expenses);

  // income vs expense for last 6 months
  const cashflowData = useMemo(() => {
    const result = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const prefix = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`;
      const exp = totalAmount(expenses.filter((e) => e.date.startsWith(prefix)));
      const inc = totalAmount(income.filter((e) => e.date.startsWith(prefix)));
      result.push({
        month: d.toLocaleDateString("en-IN", { month: "short" }),
        Expenses: exp,
        Income: inc,
        Savings: Math.max(0, inc - exp),
      });
    }
    return result;
  }, [expenses, income]);

  // Top 5 categories radial
  const radialData = catData.slice(0, 5).map((c, i) => ({
    name: c.label,
    value: c.amount,
    fill: c.color,
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Insight cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <InsightCard icon={TrendingUp} label="Monthly Change" color={monthChange >= 0 ? "#c4522a" : "#2d5a3d"}
          value={`${monthChange >= 0 ? "+" : ""}${monthChange.toFixed(1)}%`}
          sub={`vs last month (${formatCurrency(lastMonthTotal)})`} />
        <InsightCard icon={Zap} label="Daily Average" color="#d4a843"
          value={formatCurrency(Number(dailyAvg))} sub="This month" />
        <InsightCard icon={Award} label="Largest Expense" color="#8b5cf6"
          value={largest ? formatCurrency(largest.amount) : "—"}
          sub={largest ? largest.description : "No expenses yet"} />
        <InsightCard icon={Calendar} label="Logging Streak" color="#1a3a6b"
          value={`${streak} day${streak !== 1 ? "s" : ""}`} sub="Consecutive days tracked" />
      </div>

      {/* Income vs Expense cashflow */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
        <h3 className="text-sm font-semibold mb-4" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>
          Income vs Expenses — Last 6 Months
        </h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={cashflowData} barCategoryGap="30%">
            <CartesianGrid strokeDasharray="3 3" stroke="#e8ddd2" />
            <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#a08862" }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip content={<Tip />} cursor={{ fill: "rgba(0,0,0,0.03)" }} />
            <Bar dataKey="Income" fill="#2d5a3d" radius={[4,4,0,0]} />
            <Bar dataKey="Expenses" fill="#c4522a" radius={[4,4,0,0]} />
            <Bar dataKey="Savings" fill="#d4a843" radius={[4,4,0,0]} />
            <Legend wrapperStyle={{ fontSize: 11, color: "#86693e" }} />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Weekly spending trend */}
        <div className="rounded-2xl p-5" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
          <h3 className="text-sm font-semibold mb-4" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>
            Weekly Spending — Last 8 Weeks
          </h3>
          <ResponsiveContainer width="100%" height={180}>
            <AreaChart data={weeklyData}>
              <defs>
                <linearGradient id="weekGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1a3a6b" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="#1a3a6b" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e8ddd2" />
              <XAxis dataKey="date" tick={{ fontSize: 9, fill: "#a08862" }} axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip content={<Tip />} />
              <Area type="monotone" dataKey="amount" stroke="#1a3a6b" strokeWidth={2} fill="url(#weekGrad)" dot={{ fill: "#1a3a6b", r: 3 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Category breakdown */}
        <div className="rounded-2xl p-5" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
          <h3 className="text-sm font-semibold mb-4" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>
            Top 5 Categories — This Year
          </h3>
          {catData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-sm" style={{ color: "#a08862" }}>No data yet</div>
          ) : (
            <div className="space-y-3">
              {catData.slice(0, 5).map((cat) => {
                const yearTotal = totalAmount(filterByPeriod(expenses, "year"));
                const pct = yearTotal > 0 ? ((cat.amount / yearTotal) * 100) : 0;
                return (
                  <div key={cat.id}>
                    <div className="flex items-center justify-between text-xs mb-1">
                      <span style={{ color: "#574223" }}>{cat.icon} {cat.label}</span>
                      <span style={{ color: "#1a1208", fontFamily: "'JetBrains Mono',monospace" }}>
                        {formatCurrency(cat.amount)} <span style={{ color: "#a08862" }}>({pct.toFixed(0)}%)</span>
                      </span>
                    </div>
                    <div className="h-2 rounded-full overflow-hidden" style={{ backgroundColor: "#e8ddd2" }}>
                      <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: cat.color }} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Monthly trend full year */}
      <div className="rounded-2xl p-5" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
        <h3 className="text-sm font-semibold mb-4" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>
          12-Month Expense Trend
        </h3>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={monthlyData}>
            <defs>
              <linearGradient id="monthGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c4522a" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#c4522a" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e8ddd2" />
            <XAxis dataKey="date" tick={{ fontSize: 10, fill: "#a08862" }} axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip content={<Tip />} />
            <Area type="monotone" dataKey="amount" stroke="#c4522a" strokeWidth={2.5} fill="url(#monthGrad)"
              dot={{ fill: "#c4522a", r: 3 }} activeDot={{ r: 6, fill: "#1a1208" }} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
