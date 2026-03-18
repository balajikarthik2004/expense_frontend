import { useState } from "react";
import { X, Plus, Repeat, Trash2, RefreshCw } from "lucide-react";
import { CATEGORIES, FREQUENCIES, getCategoryById, formatCurrency, generateId, today } from "../utils";

function RecurringForm({ onSave, onCancel, initial }) {
  const [form, setForm] = useState({
    amount: initial?.amount || "",
    description: initial?.description || "",
    category: initial?.category || "food",
    frequency: initial?.frequency || "monthly",
    startDate: initial?.startDate || today(),
    note: initial?.note || "",
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.amount || !form.description.trim()) return;
    onSave({
      id: initial?.id || generateId(),
      ...form,
      amount: parseFloat(form.amount),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3 p-4 rounded-xl animate-scale-in" style={{ backgroundColor: "#f0e8d8", border: "1.5px solid #d4c4b0" }}>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: "#86693e" }}>Amount (₹)</label>
          <input type="number" step="0.01" min="0" placeholder="0.00" value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
            style={{ backgroundColor: "#faf7f2", border: "1px solid #d4c4b0", fontFamily: "'JetBrains Mono',monospace", color: "#1a1208" }} />
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: "#86693e" }}>Frequency</label>
          <select value={form.frequency} onChange={(e) => setForm({ ...form, frequency: e.target.value })}
            className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
            style={{ backgroundColor: "#faf7f2", border: "1px solid #d4c4b0", color: "#1a1208" }}>
            {FREQUENCIES.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
          </select>
        </div>
      </div>
      <div>
        <label className="block text-xs font-semibold mb-1" style={{ color: "#86693e" }}>Description</label>
        <input type="text" placeholder="e.g. Netflix, Rent, EMI" value={form.description}
          onChange={(e) => setForm({ ...form, description: e.target.value })}
          className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
          style={{ backgroundColor: "#faf7f2", border: "1px solid #d4c4b0", color: "#1a1208" }} />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: "#86693e" }}>Category</label>
          <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}
            className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
            style={{ backgroundColor: "#faf7f2", border: "1px solid #d4c4b0", color: "#1a1208" }}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.icon} {c.label}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-xs font-semibold mb-1" style={{ color: "#86693e" }}>Start Date</label>
          <input type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })}
            className="w-full px-3 py-2 rounded-lg text-sm focus:outline-none"
            style={{ backgroundColor: "#faf7f2", border: "1px solid #d4c4b0", color: "#1a1208" }} />
        </div>
      </div>
      <div className="flex gap-2 pt-1">
        <button type="submit" className="flex-1 py-2 rounded-lg text-xs font-semibold transition-all hover:opacity-90"
          style={{ backgroundColor: "#1a1208", color: "#faf7f2" }}>
          {initial ? "Update" : "Add Recurring"}
        </button>
        <button type="button" onClick={onCancel} className="flex-1 py-2 rounded-lg text-xs font-semibold"
          style={{ backgroundColor: "#e8ddd2", color: "#574223" }}>Cancel</button>
      </div>
    </form>
  );
}

export default function RecurringPanel({ recurring, onSave, onDelete, onApply }) {
  const [open, setOpen] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const handleSave = (item) => {
    const updated = editing
      ? recurring.map((r) => (r.id === item.id ? item : r))
      : [...recurring, item];
    onSave(updated);
    setShowForm(false);
    setEditing(null);
  };

  const handleDelete = (id) => onSave(recurring.filter((r) => r.id !== id));

  const freqLabel = (id) => FREQUENCIES.find((f) => f.id === id)?.label || id;

  return (
    <div className="rounded-2xl overflow-hidden" style={{ border: "1.5px solid #e8ddd2", backgroundColor: "#fff" }}>
      <button className="w-full flex items-center justify-between px-5 py-4 transition-all hover:bg-parchment" onClick={() => setOpen(!open)} style={{ color: "#1a1208" }}>
        <div className="flex items-center gap-2">
          <Repeat size={16} style={{ color: "#1a3a6b" }} />
          <span className="font-semibold text-sm" style={{ fontFamily: "'Playfair Display',serif" }}>Recurring Expenses</span>
          {recurring.length > 0 && (
            <span className="text-xs px-2 py-0.5 rounded-full" style={{ backgroundColor: "#e8f0fb", color: "#1a3a6b" }}>{recurring.length}</span>
          )}
        </div>
        <span style={{ color: "#bca88a", fontSize: 12 }}>{open ? "▲" : "▼"}</span>
      </button>

      {open && (
        <div className="px-5 pb-5 space-y-3 animate-fade-in">
          {recurring.length === 0 && !showForm && (
            <p className="text-xs text-center py-3" style={{ color: "#a08862" }}>No recurring expenses yet</p>
          )}

          {recurring.map((r) => {
            const cat = getCategoryById(r.category);
            return (
              <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl" style={{ backgroundColor: "#f0e8d8", border: "1px solid #d4c4b0" }}>
                <span className="text-xl">{cat.icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold truncate" style={{ color: "#1a1208" }}>{r.description}</p>
                  <p className="text-xs" style={{ color: "#a08862" }}>{freqLabel(r.frequency)} · {cat.label}</p>
                </div>
                <span className="text-sm font-bold flex-shrink-0" style={{ fontFamily: "'JetBrains Mono',monospace", color: "#c4522a" }}>
                  {formatCurrency(r.amount)}
                </span>
                <div className="flex gap-1">
                  <button onClick={() => onApply(r)} title="Log now"
                    className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-green-100"
                    style={{ color: "#2d5a3d", backgroundColor: "#f0f7f0" }}>
                    <RefreshCw size={12} />
                  </button>
                  <button onClick={() => handleDelete(r.id)}
                    className="w-7 h-7 rounded-lg flex items-center justify-center transition-all hover:bg-red-100"
                    style={{ color: "#c4522a", backgroundColor: "#fef0eb" }}>
                    <Trash2 size={12} />
                  </button>
                </div>
              </div>
            );
          })}

          {showForm || editing ? (
            <RecurringForm onSave={handleSave} onCancel={() => { setShowForm(false); setEditing(null); }} initial={editing} />
          ) : (
            <button onClick={() => setShowForm(true)}
              className="w-full py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all hover:opacity-80"
              style={{ backgroundColor: "#f0e8d8", color: "#574223", border: "1.5px dashed #d4c4b0" }}>
              <Plus size={13} /> Add Recurring
            </button>
          )}
        </div>
      )}
    </div>
  );
}
