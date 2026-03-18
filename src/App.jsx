import { useState, useMemo, useEffect, useCallback } from "react";
import {
  Plus, Search, Download, Calendar, TrendingUp, List, BarChart2,
  Wallet, Settings, RefreshCw, ArrowUpCircle, ArrowDownCircle,
  LayoutDashboard, PieChart, Repeat, LogOut,
} from "lucide-react";
import {
  filterByPeriod, filterByRange, totalAmount, formatCurrency, getCategoryById,
  generateId, today,
} from "./utils";
import AddExpenseModal from "./components/AddExpenseModal";
import AddIncomeModal from "./components/AddIncomeModal";
import ExpenseList from "./components/ExpenseList";
import IncomeList from "./components/IncomeList";
import StatCard from "./components/StatCard";
import { WeeklyBarChart, MonthlyLineChart, CategoryPieChart } from "./components/Charts";
import BudgetPanel from "./components/BudgetPanel";
import RecurringPanel from "./components/RecurringPanel";
import AnalyticsPage from "./components/AnalyticsPage";
import SettingsPage from "./components/SettingsPage";
import AuthPage from "./components/AuthPage";
import { api } from "./services/api";

const PERIODS = [
  { id: "day",   label: "Today",      icon: "☀️" },
  { id: "week",  label: "This Week",  icon: "📅" },
  { id: "month", label: "This Month", icon: "🗓️" },
  { id: "year",  label: "This Year",  icon: "📆" },
  { id: "custom",label: "Custom",     icon: "📌" },
];

const NAV = [
  { id: "dashboard", label: "Dashboard", Icon: LayoutDashboard },
  { id: "income",    label: "Income",    Icon: TrendingUp },
  { id: "analytics", label: "Analytics", Icon: PieChart },
  { id: "settings",  label: "Settings",  Icon: Settings },
];

export default function App() {
  const [user,      setUser]      = useState(null);
  const [expenses,  setExpenses]  = useState([]);
  const [income,    setIncome]    = useState([]);
  const [budgets,   setBudgets]   = useState({});
  const [recurring, setRecurring] = useState([]);
  const [settings,  setSettings]  = useState({});

  const [period,   setPeriod]   = useState("month");
  const [customFrom, setCustomFrom] = useState(today());
  const [customTo,   setCustomTo]   = useState(today());

  const [page,     setPage]     = useState("dashboard"); // dashboard | income | analytics | settings
  const [subTab,   setSubTab]   = useState("list");      // list | charts (dashboard only)
  const [showExpModal, setShowExpModal] = useState(false);
  const [showIncModal, setShowIncModal] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [editIncome,  setEditIncome]  = useState(null);
  const [search,   setSearch]   = useState("");
  const [loading,  setLoading]  = useState(true);

  // Initialize user from localStorage if exists
  useEffect(() => {
    const accessToken = localStorage.getItem("accessToken");
    if (accessToken) {
      api.getMe()
        .then((data) => {
          setUser(data.user);
          setSettings(data.user.settings || {});
        })
        .catch(() => {
          localStorage.removeItem("accessToken");
          localStorage.removeItem("refreshToken");
          setUser(null);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  // Fetch all data when user is logged in
  const fetchData = useCallback(async () => {
    if (!user) return;
    try {
      const [expData, incData, budData, recData] = await Promise.all([
        api.getExpenses(),
        api.getIncome(),
        api.getBudget(),
        api.getRecurring(),
      ]);
      setExpenses(expData.data);
      setIncome(incData.data);
      setBudgets(budData.data || {});
      setRecurring(recData.data);
    } catch (err) {
      console.error("Error fetching data:", err);
    }
  }, [user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── filtered slices ──
  const periodExpenses = useMemo(() => {
    if (period === "custom") return filterByRange(expenses, customFrom, customTo);
    return filterByPeriod(expenses, period);
  }, [expenses, period, customFrom, customTo]);

  const periodIncome = useMemo(() => {
    if (period === "custom") return filterByRange(income, customFrom, customTo);
    return filterByPeriod(income, period);
  }, [income, period, customFrom, customTo]);

  const todayTotal = totalAmount(filterByPeriod(expenses, "day"));
  const weekTotal  = totalAmount(filterByPeriod(expenses, "week"));
  const monthTotal = totalAmount(filterByPeriod(expenses, "month"));
  const yearTotal  = totalAmount(filterByPeriod(expenses, "year"));
  const periodIncomeTotal = totalAmount(periodIncome);
  const periodExpTotal    = totalAmount(periodExpenses);
  const netBalance = periodIncomeTotal - periodExpTotal;

  // ── handlers ──
  const handleAddExpense = async (expense) => {
    try {
      if (editExpense) {
        await api.updateExpense(editExpense._id, expense);
      } else {
        await api.addExpense(expense);
      }
      fetchData();
      setShowExpModal(false);
      setEditExpense(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteExpense = async (id) => {
    try {
      await api.deleteExpense(id);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleAddIncome = async (item) => {
    try {
      if (editIncome) {
        await api.updateIncome(editIncome._id, item);
      } else {
        await api.addIncome(item);
      }
      fetchData();
      setShowIncModal(false);
      setEditIncome(null);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleDeleteIncome = async (id) => {
    try {
      await api.deleteIncome(id);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleRecurringSave = async (list) => {
    // This part is a bit tricky if the list is complex but basic crud or sync works
    // For now we'll just re-fetch everything and assume addRecurring/deleteRecurring work on elements
  };

  const handleApplyRecurring = async (r) => {
    const expense = {
      amount: r.amount,
      description: r.description,
      category: r.category,
      date: today(),
      note: `Auto: ${r.frequency}`
    };
    try {
      await api.addExpense(expense);
      fetchData();
    } catch (err) {
      alert(err.message);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    localStorage.removeItem("user");
    setUser(null);
  };

  const handleExportCSV = () => {
    const headers = ["Date","Description","Category","Amount","Type","Note"];
    const expRows = expenses.map((e) => [e.date, e.description, e.category, e.amount, "expense", e.note || ""]);
    const incRows = income.map((e)  => [e.date, e.description, e.category, e.amount, "income",  e.note || ""]);
    const csv = [headers, ...expRows, ...incRows].map((r) => r.map((v) => `"${v}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url;
    a.download = `KB_Expense_${new Date().toISOString().split("T")[0]}.csv`; a.click();
  };

  const currentLabel = PERIODS.find((p) => p.id === period)?.label || "Custom";

  // ── top categories for sidebar ──
  const topCategories = useMemo(() => {
    if (periodExpenses.length === 0) return [];
    const catMap = {};
    periodExpenses.forEach((e) => { catMap[e.category] = (catMap[e.category] || 0) + e.amount; });
    return Object.entries(catMap).sort(([,a],[,b]) => b - a).slice(0, 4)
      .map(([catId, amt]) => ({ ...getCategoryById(catId), amount: amt }));
  }, [periodExpenses]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#faf7f2]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#1a1208]"></div>
      </div>
    );
  }

  if (!user) {
    return <AuthPage onLoginComplete={(u) => setUser(u)} />;
  }

  return (
    <div className="min-h-screen" style={{ backgroundColor: "#faf7f2" }}>
      {/* ── Top header ── */}
      <header className="sticky top-0 z-40" style={{ background: "linear-gradient(135deg,#1a1208 0%,#29200f 100%)", boxShadow: "0 2px 20px rgba(26,18,8,0.2)" }}>
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div>
              <h1 className="text-xl font-bold leading-none" style={{ fontFamily: "'Playfair Display',serif", color: "#faf7f2" }}>
                KB_Expense
              </h1>
              {user && <p className="text-xs mt-0.5" style={{ color: "#bca88a" }}>Hi, {user.name} 👋</p>}
            </div>
            {/* Nav */}
            <nav className="hidden md:flex items-center gap-1 ml-4">
              {NAV.map(({ id, label, Icon }) => (
                <button key={id} onClick={() => setPage(id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all"
                  style={page === id
                    ? { backgroundColor: "rgba(255,255,255,0.12)", color: "#faf7f2" }
                    : { color: "#bca88a" }}>
                  <Icon size={14} />{label}
                </button>
              ))}
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button onClick={handleExportCSV} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all hover:opacity-80"
              style={{ backgroundColor: "rgba(255,255,255,0.08)", color: "#d4c4b0", border: "1px solid rgba(255,255,255,0.1)" }}>
              <Download size={13} /><span className="hidden sm:inline">Export</span>
            </button>
            <button onClick={handleLogout} className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all hover:opacity-80"
              style={{ backgroundColor: "rgba(255,255,255,0.08)", color: "#d4c4b0", border: "1px solid rgba(255,255,255,0.1)" }}>
              <LogOut size={13} /><span className="hidden sm:inline">Logout</span>
            </button>
            <button onClick={() => { setEditIncome(null); setShowIncModal(true); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold transition-all hover:scale-105"
              style={{ background: "linear-gradient(135deg,#2d5a3d 0%,#3d7a52 100%)", color: "#fff", boxShadow: "0 3px 10px rgba(45,90,61,0.35)" }}>
              <ArrowUpCircle size={14} /><span className="hidden sm:inline">Income</span>
            </button>
            <button onClick={() => { setEditExpense(null); setShowExpModal(true); }}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-semibold transition-all hover:scale-105 active:scale-95"
              style={{ background: "linear-gradient(135deg,#c4522a 0%,#e06a3a 100%)", color: "#fff", boxShadow: "0 4px 12px rgba(196,82,42,0.4)" }}>
              <Plus size={16} />Add
            </button>
          </div>
        </div>

        {/* Mobile nav */}
        <div className="md:hidden flex border-t" style={{ borderColor: "rgba(255,255,255,0.07)" }}>
          {NAV.map(({ id, label, Icon }) => (
            <button key={id} onClick={() => setPage(id)} className="flex-1 flex flex-col items-center py-2 gap-0.5 text-xs transition-all"
              style={page === id ? { color: "#faf7f2" } : { color: "#86693e" }}>
              <Icon size={15} />{label}
            </button>
          ))}
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6 space-y-6">

        {/* ════════════════ DASHBOARD ════════════════ */}
        {page === "dashboard" && (
          <>
            {/* Period selector */}
            <div className="flex gap-2 p-1.5 rounded-2xl" style={{ backgroundColor: "#e8ddd2" }}>
              {PERIODS.map((p) => (
                <button key={p.id} onClick={() => setPeriod(p.id)}
                  className="flex-1 flex items-center justify-center gap-1 py-2 rounded-xl text-xs font-semibold transition-all"
                  style={period === p.id
                    ? { backgroundColor: "#1a1208", color: "#faf7f2", boxShadow: "0 2px 8px rgba(26,18,8,0.2)" }
                    : { color: "#86693e" }}>
                  <span className="hidden sm:inline">{p.icon}</span>{p.label}
                </button>
              ))}
            </div>

            {/* Custom range picker */}
            {period === "custom" && (
              <div className="flex items-center gap-3 p-4 rounded-2xl animate-slide-up" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
                <Calendar size={16} style={{ color: "#c4522a" }} />
                <span className="text-xs font-semibold" style={{ color: "#86693e" }}>From</span>
                <input type="date" value={customFrom} max={customTo} onChange={(e) => setCustomFrom(e.target.value)}
                  className="px-3 py-2 rounded-xl text-sm focus:outline-none"
                  style={{ backgroundColor: "#f0e8d8", border: "1.5px solid #d4c4b0", color: "#1a1208" }} />
                <span className="text-xs font-semibold" style={{ color: "#86693e" }}>To</span>
                <input type="date" value={customTo} min={customFrom} max={today()} onChange={(e) => setCustomTo(e.target.value)}
                  className="px-3 py-2 rounded-xl text-sm focus:outline-none"
                  style={{ backgroundColor: "#f0e8d8", border: "1.5px solid #d4c4b0", color: "#1a1208" }} />
              </div>
            )}

            {/* Stat cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatCard label="Today"      amount={formatCurrency(todayTotal)}  icon="☀️"  accent="#d4a843" sub={`${filterByPeriod(expenses,"day").length} txns`} />
              <StatCard label="This Week"  amount={formatCurrency(weekTotal)}   icon="📅"  accent="#1a3a6b" sub={`${filterByPeriod(expenses,"week").length} txns`} />
              <StatCard label="This Month" amount={formatCurrency(monthTotal)}  icon="🗓️"  accent="#c4522a" sub={`${filterByPeriod(expenses,"month").length} txns`} />
              <StatCard label="This Year"  amount={formatCurrency(yearTotal)}   icon="📆"  accent="#2d5a3d" sub={`${filterByPeriod(expenses,"year").length} txns`} />
            </div>

            {/* Net balance banner */}
            <div className="rounded-2xl p-4 flex items-center gap-4 animate-slide-up"
              style={{ background: netBalance >= 0 ? "linear-gradient(135deg,#1a3a1a,#2d5a3d)" : "linear-gradient(135deg,#3a1a1a,#5a2d2d)", boxShadow: "0 4px 16px rgba(26,18,8,0.15)" }}>
              {netBalance >= 0
                ? <ArrowUpCircle size={28} style={{ color: "#a8d4b8", flexShrink: 0 }} />
                : <ArrowDownCircle size={28} style={{ color: "#f8b4a8", flexShrink: 0 }} />}
              <div className="flex-1">
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.6)" }}>{currentLabel} Net Balance</p>
                <p className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display',serif", color: "#faf7f2" }}>{formatCurrency(Math.abs(netBalance))}</p>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-xs" style={{ color: "rgba(255,255,255,0.5)" }}>Income: <span style={{ color: "#a8d4b8" }}>{formatCurrency(periodIncomeTotal)}</span></p>
                <p className="text-xs" style={{ color: "#f8b4a8" }}>Expenses: <span style={{ color: "#f8b4a8" }}>{formatCurrency(periodExpTotal)}</span></p>
              </div>
            </div>

            {/* Main grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Expense list / charts */}
              <div className="lg:col-span-2 space-y-4">
                <div className="rounded-2xl p-4" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2", boxShadow: "0 2px 12px rgba(26,18,8,0.04)" }}>
                  <div className="flex items-center gap-3 mb-4">
                    <div className="flex gap-1 p-1 rounded-xl flex-shrink-0" style={{ backgroundColor: "#f0e8d8" }}>
                      <button onClick={() => setSubTab("list")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                        style={subTab==="list" ? { backgroundColor:"#1a1208",color:"#faf7f2" } : { color:"#86693e" }}>
                        <List size={13} />List
                      </button>
                      <button onClick={() => setSubTab("charts")} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
                        style={subTab==="charts" ? { backgroundColor:"#1a1208",color:"#faf7f2" } : { color:"#86693e" }}>
                        <BarChart2 size={13} />Charts
                      </button>
                    </div>
                    <div className="flex-1 relative">
                      <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "#bca88a" }} />
                      <input type="text" placeholder="Search expenses..." value={search} onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-9 pr-3 py-2 rounded-xl text-sm focus:outline-none"
                        style={{ backgroundColor: "#f0e8d8", border: "1.5px solid #d4c4b0", color: "#1a1208" }} />
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-3">
                    <p className="text-sm font-semibold" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>
                      {currentLabel} · {periodExpenses.length} Expenses
                    </p>
                    <span className="text-sm font-bold" style={{ fontFamily: "'JetBrains Mono',monospace", color: "#c4522a" }}>
                      {formatCurrency(periodExpTotal)}
                    </span>
                  </div>

                  {subTab === "list" ? (
                    <ExpenseList expenses={periodExpenses} onEdit={(e) => { setEditExpense(e); setShowExpModal(true); }} onDelete={handleDeleteExpense} searchQuery={search} />
                  ) : (
                    <div className="space-y-6 animate-fade-in">
                      <WeeklyBarChart expenses={expenses} />
                      <hr style={{ borderColor: "#e8ddd2" }} />
                      <MonthlyLineChart expenses={expenses} />
                      <hr style={{ borderColor: "#e8ddd2" }} />
                      <CategoryPieChart expenses={periodExpenses} />
                    </div>
                  )}
                </div>
              </div>

              {/* Sidebar */}
              <div className="space-y-4">
                {/* Summary */}
                <div className="rounded-2xl p-5" style={{ background: "linear-gradient(135deg,#1a1208 0%,#3f3018 100%)", boxShadow: "0 4px 20px rgba(26,18,8,0.15)" }}>
                  <div className="flex items-center gap-2 mb-3">
                    <Wallet size={16} style={{ color: "#d4a843" }} />
                    <h3 className="text-sm font-semibold" style={{ color: "#faf7f2", fontFamily: "'Playfair Display',serif" }}>{currentLabel}</h3>
                  </div>
                  <p className="text-3xl font-bold" style={{ fontFamily: "'Playfair Display',serif", color: "#faf7f2" }}>{formatCurrency(periodExpTotal)}</p>
                  <p className="text-xs mt-1" style={{ color: "#bca88a" }}>{periodExpenses.length} transaction{periodExpenses.length !== 1 ? "s" : ""}</p>
                  {topCategories.length > 0 && (
                    <div className="mt-4 space-y-2">
                      {topCategories.map((cat) => {
                        const pct = periodExpTotal > 0 ? ((cat.amount / periodExpTotal) * 100).toFixed(0) : 0;
                        return (
                          <div key={cat.id}>
                            <div className="flex items-center justify-between text-xs mb-1">
                              <span style={{ color: "#d4c4b0" }}>{cat.icon} {cat.label}</span>
                              <span style={{ color: "#faf7f2", fontFamily: "'JetBrains Mono',monospace" }}>{pct}%</span>
                            </div>
                            <div className="h-1 rounded-full overflow-hidden" style={{ backgroundColor: "rgba(255,255,255,0.1)" }}>
                              <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: cat.color }} />
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <BudgetPanel budgets={budgets} onSave={(b) => { setBudgets(b); api.updateBudget(b); }} expenses={filterByPeriod(expenses, "month")} />
                <RecurringPanel recurring={recurring} onSave={handleRecurringSave} onDelete={(id) => handleRecurringSave(recurring.filter((r) => r.id !== id))} onApply={handleApplyRecurring} />

                <div className="rounded-2xl p-4 flex items-center gap-3" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
                  <Calendar size={20} style={{ color: "#c4522a" }} />
                  <div>
                    <p className="text-xs font-semibold" style={{ color: "#1a1208" }}>{new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}</p>
                    <p className="text-xs" style={{ color: "#a08862" }}>Today: {formatCurrency(todayTotal)}</p>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ════════════════ INCOME ════════════════ */}
        {page === "income" && (
          <div className="space-y-5 animate-fade-in">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>Income Tracker</h2>
                <p className="text-sm" style={{ color: "#86693e" }}>Monitor all your income sources</p>
              </div>
              <button onClick={() => { setEditIncome(null); setShowIncModal(true); }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all hover:scale-105"
                style={{ background: "linear-gradient(135deg,#2d5a3d,#3d7a52)", color: "#fff", boxShadow: "0 4px 12px rgba(45,90,61,0.3)" }}>
                <Plus size={16} /> Add Income
              </button>
            </div>

            {/* Period toggle */}
            <div className="flex gap-2 p-1.5 rounded-2xl" style={{ backgroundColor: "#e8ddd2" }}>
              {PERIODS.filter((p) => p.id !== "custom").map((p) => (
                <button key={p.id} onClick={() => setPeriod(p.id)}
                  className="flex-1 py-2 rounded-xl text-xs font-semibold transition-all"
                  style={period === p.id ? { backgroundColor: "#1a1208", color: "#faf7f2" } : { color: "#86693e" }}>
                  {p.label}
                </button>
              ))}
            </div>

            {/* Income summary cards */}
            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-2xl p-5" style={{ background: "linear-gradient(135deg,#1a3a1a,#2d5a3d)" }}>
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "rgba(255,255,255,0.6)" }}>Total Income</p>
                <p className="text-2xl font-bold mt-1" style={{ fontFamily: "'Playfair Display',serif", color: "#faf7f2" }}>{formatCurrency(periodIncomeTotal)}</p>
                <p className="text-xs mt-1" style={{ color: "#a8d4b8" }}>{periodIncome.length} entries</p>
              </div>
              <div className="rounded-2xl p-5" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
                <p className="text-xs font-semibold uppercase tracking-wider" style={{ color: "#86693e" }}>Net Savings</p>
                <p className="text-2xl font-bold mt-1" style={{ fontFamily: "'Playfair Display',serif", color: netBalance >= 0 ? "#2d5a3d" : "#c4522a" }}>
                  {formatCurrency(Math.abs(netBalance))}
                </p>
                <p className="text-xs mt-1" style={{ color: "#a08862" }}>{netBalance >= 0 ? "Surplus" : "Deficit"}</p>
              </div>
            </div>

            <div className="rounded-2xl p-5" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
              <IncomeList income={periodIncome}
                onEdit={(item) => { setEditIncome(item); setShowIncModal(true); }}
                onDelete={handleDeleteIncome}
                period={period}
              />
            </div>
          </div>
        )}

        {/* ════════════════ ANALYTICS ════════════════ */}
        {page === "analytics" && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>Analytics</h2>
              <p className="text-sm" style={{ color: "#86693e" }}>Deep dive into your spending patterns</p>
            </div>
            <AnalyticsPage expenses={expenses} income={income} />
          </div>
        )}

        {/* ════════════════ SETTINGS ════════════════ */}
        {page === "settings" && (
          <div className="space-y-5 animate-fade-in">
            <div>
              <h2 className="text-2xl font-bold" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>Settings</h2>
              <p className="text-sm" style={{ color: "#86693e" }}>Manage your preferences and data</p>
            </div>
            <SettingsPage
              settings={settings}
              onSave={setSettings}
              onDataImport={null}
              totalExpenses={expenses.length}
              totalIncome={income.length}
            />
          </div>
        )}
      </main>

      {/* ── Modals ── */}
      {showExpModal && (
        <AddExpenseModal onAdd={handleAddExpense} onClose={() => { setShowExpModal(false); setEditExpense(null); }} editExpense={editExpense} />
      )}
      {showIncModal && (
        <AddIncomeModal onAdd={handleAddIncome} onClose={() => { setShowIncModal(false); setEditIncome(null); }} editIncome={editIncome} />
      )}
    </div>
  );
}
