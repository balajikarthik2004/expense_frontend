import { useState } from "react";
import { X, Plus } from "lucide-react";
import { CATEGORIES, today } from "../utils";

export default function AddExpenseModal({ onAdd, onClose, editExpense }) {
  const [form, setForm] = useState({
    amount: editExpense?.amount || "",
    description: editExpense?.description || "",
    category: editExpense?.category || "food",
    date: editExpense?.date || today(),
    note: editExpense?.note || "",
  });
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.amount || isNaN(form.amount) || Number(form.amount) <= 0) {
      setError("Please enter a valid amount");
      return;
    }
    if (!form.description.trim()) {
      setError("Please enter a description");
      return;
    }
    const expense = {
      amount: parseFloat(form.amount),
      description: form.description.trim(),
      category: form.category,
      date: form.date,
      note: form.note.trim(),
    };
    onAdd(expense);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 animate-fade-in">
      <div
        className="absolute inset-0 bg-ink bg-opacity-40"
        onClick={onClose}
        style={{ backgroundColor: "rgba(26,18,8,0.45)" }}
      />
      <div className="relative w-full max-w-md sm:max-w-lg animate-scale-in">
        <div
          className="rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
          style={{ backgroundColor: "#faf7f2", border: "1.5px solid #d4c4b0" }}
        >
          {/* Header */}
          <div
            className="px-4 sm:px-6 py-4 sm:py-5 flex items-center justify-between"
            style={{
              background: "linear-gradient(135deg, #1a1208 0%, #3f3018 100%)",
            }}
          >
            <div>
              <h2
                className="text-lg sm:text-xl font-bold text-cream"
                style={{ fontFamily: "'Playfair Display', serif", color: "#faf7f2" }}
              >
                {editExpense ? "Edit Expense" : "Add Expense"}
              </h2>
              <p className="text-[0.7rem] sm:text-xs mt-0.5" style={{ color: "#bca88a" }}>
                {editExpense ? "Update your expense record" : "Record a new expense"}
              </p>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full flex items-center justify-center transition-all hover:bg-white hover:bg-opacity-10"
              style={{ color: "#bca88a" }}
            >
              <X size={18} />
            </button>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="p-4 sm:p-6 space-y-3.5 sm:space-y-4 overflow-y-auto">
            {error && (
              <div
                className="px-4 py-2.5 rounded-lg text-sm animate-fade-in"
                style={{
                  backgroundColor: "#fef2f0",
                  color: "#c4522a",
                  border: "1px solid #f8d0c7",
                }}
              >
                {error}
              </div>
            )}

            {/* Amount */}
            <div>
              <label
                className="block text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: "#86693e", fontFamily: "'DM Sans', sans-serif" }}
              >
                Amount (₹)
              </label>
              <div className="relative">
                <span
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-base sm:text-lg font-bold"
                  style={{ color: "#c4522a", fontFamily: "'JetBrains Mono', monospace" }}
                >
                  ₹
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  placeholder="0.00"
                  value={form.amount}
                  onChange={(e) => {
                    setForm({ ...form, amount: e.target.value });
                    setError("");
                  }}
                  className="w-full pl-9 pr-4 py-2.5 sm:py-3 rounded-xl text-lg sm:text-xl font-bold focus:outline-none transition-all"
                  style={{
                    backgroundColor: "#f0e8d8",
                    border: "1.5px solid #d4c4b0",
                    fontFamily: "'JetBrains Mono', monospace",
                    color: "#1a1208",
                  }}
                />
              </div>
            </div>

            {/* Description */}
            <div>
              <label
                className="block text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: "#86693e" }}
              >
                Description
              </label>
              <input
                type="text"
                placeholder="What did you spend on?"
                value={form.description}
                onChange={(e) => {
                  setForm({ ...form, description: e.target.value });
                  setError("");
                }}
                className="w-full px-4 py-2.5 sm:py-3 rounded-xl focus:outline-none transition-all"
                style={{
                  backgroundColor: "#f0e8d8",
                  border: "1.5px solid #d4c4b0",
                  color: "#1a1208",
                }}
              />
            </div>

            {/* Category */}
            <div>
              <label
                className="block text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: "#86693e" }}
              >
                Category
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setForm({ ...form, category: cat.id })}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl text-[0.7rem] sm:text-xs font-medium transition-all hover:scale-105"
                    style={{
                      backgroundColor:
                        form.category === cat.id ? cat.color : "#f0e8d8",
                      color: form.category === cat.id ? "#fff" : "#574223",
                      border: `1.5px solid ${
                        form.category === cat.id ? cat.color : "#d4c4b0"
                      }`,
                    }}
                  >
                    <span className="text-base sm:text-lg">{cat.icon}</span>
                    <span className="text-center leading-tight" style={{ fontSize: "0.65rem" }}>
                      {cat.label.split(" ")[0]}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Date */}
            <div>
              <label
                className="block text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: "#86693e" }}
              >
                Date
              </label>
              <input
                type="date"
                value={form.date}
                max={today()}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-2.5 sm:py-3 rounded-xl focus:outline-none transition-all"
                style={{
                  backgroundColor: "#f0e8d8",
                  border: "1.5px solid #d4c4b0",
                  color: "#1a1208",
                }}
              />
            </div>

            {/* Note (optional) */}
            <div>
              <label
                className="block text-[0.7rem] sm:text-xs font-semibold uppercase tracking-wider mb-1.5"
                style={{ color: "#86693e" }}
              >
                Note{" "}
                <span
                  className="normal-case font-normal"
                  style={{ color: "#bca88a" }}
                >
                  (optional)
                </span>
              </label>
              <textarea
                placeholder="Any additional notes..."
                value={form.note}
                onChange={(e) => setForm({ ...form, note: e.target.value })}
                rows={2}
                className="w-full px-4 py-2.5 sm:py-3 rounded-xl focus:outline-none transition-all resize-none"
                style={{
                  backgroundColor: "#f0e8d8",
                  border: "1.5px solid #d4c4b0",
                  color: "#1a1208",
                }}
              />
            </div>

            {/* Submit */}
            <button
              type="submit"
              className="w-full py-3 sm:py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{
                background: "linear-gradient(135deg, #c4522a 0%, #e06a3a 100%)",
                color: "#fff",
                boxShadow: "0 4px 16px rgba(196,82,42,0.3)",
              }}
            >
              <Plus size={18} />
              {editExpense ? "Update Expense" : "Add Expense"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
