import { useState } from "react";
import { Save, Trash2, Download, Upload, AlertTriangle } from "lucide-react";
import { api } from "../services/api";

export default function SettingsPage({ settings, onSave, onDataImport, totalExpenses, totalIncome }) {
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  const handleSave = async () => {
    try {
      await api.updateProfile({ name: form.name, settings: form });
      onSave(form);
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      alert(err.message);
    }
  };

  const handleExportAll = () => {
    // For now we'll just export the current local state
    const data = {
      expenses: [], // would need to pass these in
      income: [],
      settings: form,
      exportedAt: new Date().toISOString(),
    };
    alert("Export feature will be updated soon to include all backend data.");
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if (data.expenses) saveExpenses(data.expenses);
        if (data.income) saveIncome(data.income);
        onDataImport();
        alert("Data imported successfully! Refresh to see changes.");
      } catch {
        alert("Invalid backup file.");
      }
    };
    reader.readAsText(file);
  };

  const handleClearAll = () => {
    alert("Clear data must be handled through the backend.");
  };

  const Field = ({ label, children }) => (
    <div>
      <label className="block text-xs font-semibold uppercase tracking-wider mb-1.5" style={{ color: "#86693e" }}>{label}</label>
      {children}
    </div>
  );

  return (
    <div className="max-w-lg mx-auto space-y-6 animate-fade-in">
      {/* Profile */}
      <div className="rounded-2xl p-6 space-y-4" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
        <h3 className="font-semibold text-base" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>Profile</h3>
        <Field label="Your Name">
          <input type="text" placeholder="e.g. Arjun Sharma" value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full px-4 py-3 rounded-xl focus:outline-none"
            style={{ backgroundColor: "#f0e8d8", border: "1.5px solid #d4c4b0", color: "#1a1208" }} />
        </Field>
        <Field label="Currency">
          <select value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })}
            className="w-full px-4 py-3 rounded-xl focus:outline-none"
            style={{ backgroundColor: "#f0e8d8", border: "1.5px solid #d4c4b0", color: "#1a1208" }}>
            <option value="INR">₹ Indian Rupee (INR)</option>
            <option value="USD">$ US Dollar (USD)</option>
            <option value="EUR">€ Euro (EUR)</option>
            <option value="GBP">£ British Pound (GBP)</option>
            <option value="JPY">¥ Japanese Yen (JPY)</option>
            <option value="AED">د.إ UAE Dirham (AED)</option>
            <option value="SGD">S$ Singapore Dollar (SGD)</option>
          </select>
        </Field>
        <Field label="Week Starts On">
          <div className="flex gap-2">
            {["sun","mon"].map((d) => (
              <button key={d} type="button" onClick={() => setForm({ ...form, weekStart: d })}
                className="flex-1 py-2.5 rounded-xl text-sm font-semibold transition-all"
                style={ form.weekStart === d ? { backgroundColor: "#1a1208", color: "#faf7f2" } : { backgroundColor: "#f0e8d8", color: "#574223" }}>
                {d === "sun" ? "Sunday" : "Monday"}
              </button>
            ))}
          </div>
        </Field>

        <button onClick={handleSave}
          className="w-full py-3 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-all hover:scale-[1.01]"
          style={{ backgroundColor: saved ? "#2d5a3d" : "#1a1208", color: "#faf7f2" }}>
          <Save size={16} />
          {saved ? "Saved!" : "Save Settings"}
        </button>
      </div>

      {/* Stats */}
      <div className="rounded-2xl p-6" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
        <h3 className="font-semibold text-base mb-4" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>Data Overview</h3>
        <div className="grid grid-cols-3 gap-3 text-center">
          {[
            { label: "Expense Records", value: totalExpenses },
            { label: "Income Records", value: totalIncome },
            { label: "Storage Used", value: `${(JSON.stringify(localStorage).length / 1024).toFixed(1)}KB` },
          ].map((s) => (
            <div key={s.label} className="rounded-xl p-3" style={{ backgroundColor: "#f0e8d8" }}>
              <p className="text-xl font-bold" style={{ fontFamily: "'JetBrains Mono',monospace", color: "#1a1208" }}>{s.value}</p>
              <p className="text-xs mt-1" style={{ color: "#86693e" }}>{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Data management */}
      <div className="rounded-2xl p-6 space-y-3" style={{ backgroundColor: "#fff", border: "1.5px solid #e8ddd2" }}>
        <h3 className="font-semibold text-base mb-2" style={{ fontFamily: "'Playfair Display',serif", color: "#1a1208" }}>Data Management</h3>

        <button onClick={handleExportAll}
          className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-80"
          style={{ backgroundColor: "#f0e8d8", color: "#574223", border: "1.5px solid #d4c4b0" }}>
          <Download size={15} /> Export Full Backup (JSON)
        </button>

        <label className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer transition-all hover:opacity-80"
          style={{ backgroundColor: "#e8f0fb", color: "#1a3a6b", border: "1.5px solid #b8d0f0" }}>
          <Upload size={15} /> Import Backup (JSON)
          <input type="file" accept=".json" onChange={handleImport} className="hidden" />
        </label>

        {!confirmClear ? (
          <button onClick={() => setConfirmClear(true)}
            className="w-full py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 transition-all hover:opacity-80"
            style={{ backgroundColor: "#fef0eb", color: "#c4522a", border: "1.5px solid #f8d0c7" }}>
            <Trash2 size={15} /> Clear All Data
          </button>
        ) : (
          <div className="rounded-xl p-4 space-y-3" style={{ backgroundColor: "#fef0eb", border: "1.5px solid #f8d0c7" }}>
            <div className="flex items-center gap-2 text-sm font-semibold" style={{ color: "#c4522a" }}>
              <AlertTriangle size={16} /> This will permanently delete all data!
            </div>
            <div className="flex gap-2">
              <button onClick={handleClearAll} className="flex-1 py-2 rounded-lg text-xs font-semibold" style={{ backgroundColor: "#c4522a", color: "#fff" }}>Yes, Delete Everything</button>
              <button onClick={() => setConfirmClear(false)} className="flex-1 py-2 rounded-lg text-xs font-semibold" style={{ backgroundColor: "#e8ddd2", color: "#574223" }}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      <p className="text-center text-xs pb-4" style={{ color: "#bca88a" }}>
        KB_Expense v2.0 · Connected to KB_Expense API
      </p>
    </div>
  );
}
