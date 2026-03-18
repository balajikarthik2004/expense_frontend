// Categories with icons and colors
export const CATEGORIES = [
  { id: "food", label: "Food & Dining", icon: "🍽️", color: "#c4522a" },
  { id: "transport", label: "Transport", icon: "🚗", color: "#1a3a6b" },
  { id: "shopping", label: "Shopping", icon: "🛍️", color: "#8b5cf6" },
  { id: "entertainment", label: "Entertainment", icon: "🎬", color: "#d4a843" },
  { id: "health", label: "Health & Medical", icon: "🏥", color: "#2d5a3d" },
  { id: "utilities", label: "Utilities & Bills", icon: "💡", color: "#0891b2" },
  { id: "education", label: "Education", icon: "📚", color: "#7c3aed" },
  { id: "travel", label: "Travel", icon: "✈️", color: "#059669" },
  { id: "personal", label: "Personal Care", icon: "💆", color: "#db2777" },
  { id: "home", label: "Home & Rent", icon: "🏠", color: "#b45309" },
  { id: "savings", label: "Savings & Investment", icon: "💰", color: "#15803d" },
  { id: "other", label: "Other", icon: "📦", color: "#6b7280" },
];

export const getCategoryById = (id) =>
  CATEGORIES.find((c) => c.id === id) || CATEGORIES[CATEGORIES.length - 1];

// Local storage helpers
export const loadExpenses = () => {
  try {
    const data = localStorage.getItem("expense_tracker_data");
    return data ? JSON.parse(data) : [];
  } catch {
    return [];
  }
};

export const saveExpenses = (expenses) => {
  localStorage.setItem("expense_tracker_data", JSON.stringify(expenses));
};

export const loadBudgets = () => {
  try {
    const data = localStorage.getItem("expense_tracker_budgets");
    return data ? JSON.parse(data) : {};
  } catch {
    return {};
  }
};

export const saveBudgets = (budgets) => {
  localStorage.setItem("expense_tracker_budgets", JSON.stringify(budgets));
};

// Date helpers
export const today = () => new Date().toISOString().split("T")[0];

export const startOf = (period) => {
  const now = new Date();
  if (period === "day") {
    return now.toISOString().split("T")[0];
  }
  if (period === "week") {
    const d = new Date(now);
    d.setDate(d.getDate() - d.getDay());
    return d.toISOString().split("T")[0];
  }
  if (period === "month") {
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
  }
  if (period === "year") {
    return `${now.getFullYear()}-01-01`;
  }
};

export const filterByPeriod = (expenses, period) => {
  const start = startOf(period);
  const todayStr = today();
  return expenses.filter((e) => e.date >= start && e.date <= todayStr);
};

export const groupByDate = (expenses) => {
  const groups = {};
  expenses.forEach((e) => {
    if (!groups[e.date]) groups[e.date] = [];
    groups[e.date].push(e);
  });
  return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
};

export const groupByCategory = (expenses) => {
  const groups = {};
  expenses.forEach((e) => {
    if (!groups[e.category]) groups[e.category] = 0;
    groups[e.category] += e.amount;
  });
  return Object.entries(groups)
    .map(([id, amount]) => ({ ...getCategoryById(id), amount }))
    .sort((a, b) => b.amount - a.amount);
};

export const totalAmount = (expenses) =>
  expenses.reduce((sum, e) => sum + e.amount, 0);

export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount);

export const formatDate = (dateStr) => {
  const d = new Date(dateStr + "T00:00:00");
  return d.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const generateId = () =>
  Date.now().toString(36) + Math.random().toString(36).slice(2);

// Chart data helpers
export const getDailyChartData = (expenses, days = 7) => {
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split("T")[0];
    const dayExpenses = expenses.filter((e) => e.date === dateStr);
    result.push({
      date: d.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      amount: totalAmount(dayExpenses),
      count: dayExpenses.length,
    });
  }
  return result;
};

export const getMonthlyChartData = (expenses) => {
  const result = [];
  const now = new Date();
  for (let i = 11; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const prefix = `${year}-${month}`;
    const monthExpenses = expenses.filter((e) => e.date.startsWith(prefix));
    result.push({
      date: d.toLocaleDateString("en-IN", { month: "short", year: "2-digit" }),
      amount: totalAmount(monthExpenses),
      count: monthExpenses.length,
    });
  }
  return result;
};

// ── Income helpers ──────────────────────────────────────────────
export const INCOME_CATEGORIES = [
  { id: "salary",     label: "Salary",        icon: "💼", color: "#2d5a3d" },
  { id: "freelance",  label: "Freelance",      icon: "💻", color: "#059669" },
  { id: "business",   label: "Business",       icon: "🏢", color: "#0891b2" },
  { id: "investment", label: "Investment",     icon: "📈", color: "#7c3aed" },
  { id: "gift",       label: "Gift / Bonus",   icon: "🎁", color: "#db2777" },
  { id: "rental",     label: "Rental Income",  icon: "🏘️", color: "#b45309" },
  { id: "other_inc",  label: "Other Income",   icon: "💵", color: "#6b7280" },
];

export const getIncomeCategoryById = (id) =>
  INCOME_CATEGORIES.find((c) => c.id === id) || INCOME_CATEGORIES[INCOME_CATEGORIES.length - 1];

export const loadIncome = () => {
  try { return JSON.parse(localStorage.getItem("expense_tracker_income") || "[]"); }
  catch { return []; }
};
export const saveIncome = (data) =>
  localStorage.setItem("expense_tracker_income", JSON.stringify(data));

// ── Recurring helpers ───────────────────────────────────────────
export const FREQUENCIES = [
  { id: "daily",   label: "Daily" },
  { id: "weekly",  label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "yearly",  label: "Yearly" },
];

export const loadRecurring = () => {
  try { return JSON.parse(localStorage.getItem("expense_tracker_recurring") || "[]"); }
  catch { return []; }
};
export const saveRecurring = (data) =>
  localStorage.setItem("expense_tracker_recurring", JSON.stringify(data));

// ── Settings helpers ────────────────────────────────────────────
export const DEFAULT_SETTINGS = {
  name: "",
  currency: "INR",
  theme: "warm",
  weekStart: "sun",
};

export const loadSettings = () => {
  try { return { ...DEFAULT_SETTINGS, ...JSON.parse(localStorage.getItem("expense_tracker_settings") || "{}") }; }
  catch { return DEFAULT_SETTINGS; }
};
export const saveSettings = (s) =>
  localStorage.setItem("expense_tracker_settings", JSON.stringify(s));

// ── Custom date range filter ────────────────────────────────────
export const filterByRange = (expenses, from, to) =>
  expenses.filter((e) => e.date >= from && e.date <= to);

// ── Analytics helpers ───────────────────────────────────────────
export const getWeeklyData = (expenses, weeksBack = 8) => {
  const result = [];
  const now = new Date();
  for (let i = weeksBack - 1; i >= 0; i--) {
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay() - i * 7);
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    const ws = weekStart.toISOString().split("T")[0];
    const we = weekEnd.toISOString().split("T")[0];
    const wExps = expenses.filter((e) => e.date >= ws && e.date <= we);
    result.push({
      label: `W${weeksBack - i}`,
      date: weekStart.toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
      amount: totalAmount(wExps),
      count: wExps.length,
    });
  }
  return result;
};

export const getDailyAverage = (expenses, period) => {
  const filtered = filterByPeriod(expenses, period);
  if (filtered.length === 0) return 0;
  const days = { day: 1, week: 7, month: 30, year: 365 }[period] || 1;
  return totalAmount(filtered) / days;
};

export const getLargestExpense = (expenses) =>
  expenses.reduce((max, e) => (e.amount > (max?.amount || 0) ? e : max), null);

export const getStreakDays = (expenses) => {
  let streak = 0;
  const d = new Date();
  while (true) {
    const ds = d.toISOString().split("T")[0];
    if (expenses.some((e) => e.date === ds)) { streak++; d.setDate(d.getDate() - 1); }
    else break;
  }
  return streak;
};
