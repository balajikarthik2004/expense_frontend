import { useState } from "react";
import { X, Plus } from "lucide-react";
import { INCOME_CATEGORIES, today } from "../utils";

export default function AddIncomeModal({ onAdd, onClose, editIncome }) {
  const [form, setForm] = useState({
    amount: editIncome?.amount || "",
    description: editIncome?.description || "",
    category: editIncome?.category || "salary",
    date: editIncome?.date || today(),
    note: editIncome?.note || "",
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
    onAdd({
      amount: parseFloat(form.amount),
      description: form.description.trim(),
      category: form.category,
      date: form.date,
      note: form.note.trim(),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 animate-fade-in">
      <div className="absolute inset-0" style={{ backgroundColor: "rgba(26,18,8,0.45)" }} onClick={onClose} />
      <div className="relative w-full max-w-md animate-scale-in">
        <div className="rounded-2xl shadow-2xl overflow-hidden" style={{ backgroundColor: "#faf7f2", border: "1.5px solid #d4c4b0" }}>
          <div className="px-6 py-5 flex items-center justify-between" style={{ background: "linear-gradient(135deg,#1a3a1a 0%,#2d5a3d 100%)" }}>
            <div>
              <h2 className="text-xl font-bold" style={{ fontFamily: "'Playfair Display',serif", color: "#faf7f2" }}>
                {editIncome ? "Edit Income" : "Add Income"}
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "#a8d4b8" }}>Record an income entry</p>
            </div>
            <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center hover:bg-white hover:bg-opacity-10" style={{ color: "#a8d4b8" }}>
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            {error && (
              <div className="px-4 py-2.5 rounded-lg text-sm" style={{ backgroundColor: "#fef2f0", color: "#c4522a", border: "1px solid #f8d0c7" }}>{error}</div>
            )}

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#2d5a3d" }}>Amount (₹)</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-lg font-bold" style={{ color: "#2d5a3d", fontFamily: "'JetBrains Mono',monospace" }}>₹</span>
                <input type="number" step="0.01" min="0" placeholder="0.00" value={form.amount}
                  onChange={(e) => { setForm({ ...form, amount: e.target.value }); setError(""); }}
                  className="w-full pl-9 pr-4 py-3 rounded-xl text-xl font-bold focus:outline-none"
                  style={{ backgroundColor: "#f0f7f0", border: "1.5px solid #c8dfc8", fontFamily: "'JetBrains Mono',monospace", color: "#1a1208" }} />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#2d5a3d" }}>Description</label>
              <input type="text" placeholder="Source of income" value={form.description}
                onChange={(e) => { setForm({ ...form, description: e.target.value }); setError(""); }}
                className="w-full px-4 py-3 rounded-xl focus:outline-none"
                style={{ backgroundColor: "#f0f7f0", border: "1.5px solid #c8dfc8", color: "#1a1208" }} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#2d5a3d" }}>Category</label>
              <div className="grid grid-cols-4 gap-2">
                {INCOME_CATEGORIES.map((cat) => (
                  <button key={cat.id} type="button" onClick={() => setForm({ ...form, category: cat.id })}
                    className="flex flex-col items-center gap-1 p-2 rounded-xl text-xs font-medium transition-all hover:scale-105"
                    style={{ backgroundColor: form.category === cat.id ? cat.color : "#f0f7f0", color: form.category === cat.id ? "#fff" : "#574223", border: `1.5px solid ${form.category === cat.id ? cat.color : "#c8dfc8"}` }}>
                    <span className="text-lg">{cat.icon}</span>
                    <span className="text-center leading-tight" style={{ fontSize: "0.6rem" }}>{cat.label.split(" ")[0]}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#2d5a3d" }}>Date</label>
              <input type="date" value={form.date} max={today()} onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-4 py-3 rounded-xl focus:outline-none"
                style={{ backgroundColor: "#f0f7f0", border: "1.5px solid #c8dfc8", color: "#1a1208" }} />
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#2d5a3d" }}>
                Note <span className="normal-case font-normal" style={{ color: "#a8d4b8" }}>(optional)</span>
              </label>
              <textarea placeholder="Any notes..." value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}
                rows={2} className="w-full px-4 py-3 rounded-xl focus:outline-none resize-none"
                style={{ backgroundColor: "#f0f7f0", border: "1.5px solid #c8dfc8", color: "#1a1208" }} />
            </div>

            <button type="submit" className="w-full py-3.5 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-[0.98]"
              style={{ background: "linear-gradient(135deg,#2d5a3d 0%,#3d7a52 100%)", color: "#fff", boxShadow: "0 4px 16px rgba(45,90,61,0.3)" }}>
              <Plus size={18} />
              {editIncome ? "Update Income" : "Add Income"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
