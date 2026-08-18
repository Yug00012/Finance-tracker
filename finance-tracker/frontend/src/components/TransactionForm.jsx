import { useState } from "react";

const today = () => new Date().toISOString().slice(0, 10);

export default function TransactionForm({ onAdd }) {
  const [type, setType] = useState("EXPENSE");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    const parsedAmount = parseFloat(amount);
    if (!parsedAmount || parsedAmount <= 0 || !category.trim()) return;

    setSubmitting(true);
    try {
      await onAdd({
        type,
        amount: parsedAmount,
        category: category.trim(),
        date,
        note: note.trim(),
      });
      setAmount("");
      setCategory("");
      setNote("");
      setDate(today());
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="entry-card">
      <h3>Add an entry</h3>
      <form onSubmit={handleSubmit}>
        <div className="entry-grid">
          <div className="field">
            <label>Type</label>
            <div className="toggle-group">
              <button
                type="button"
                className={`toggle-btn ${type === "EXPENSE" ? "active-expense" : ""}`}
                onClick={() => setType("EXPENSE")}
              >
                Expense
              </button>
              <button
                type="button"
                className={`toggle-btn ${type === "INCOME" ? "active-income" : ""}`}
                onClick={() => setType("INCOME")}
              >
                Income
              </button>
            </div>
          </div>

          <div className="field">
            <label htmlFor="category">Category</label>
            <input
              id="category"
              placeholder="Groceries, Rent, Salary…"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label htmlFor="note">Note (optional)</label>
            <input id="note" value={note} onChange={(e) => setNote(e.target.value)} />
          </div>

          <div className="field">
            <label htmlFor="amount">Amount</label>
            <input
              id="amount"
              type="number"
              step="0.01"
              min="0.01"
              placeholder="0.00"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
            />
          </div>

          <button className="btn-add" type="submit" disabled={submitting}>
            {submitting ? "Adding…" : "Add entry"}
          </button>
        </div>

        <div className="field" style={{ marginTop: 12, maxWidth: 200 }}>
          <label htmlFor="date">Date</label>
          <input
            id="date"
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>
      </form>
    </div>
  );
}
