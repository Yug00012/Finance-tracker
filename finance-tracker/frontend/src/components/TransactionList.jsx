function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount
  );
}

function formatDate(dateStr) {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "2-digit",
  });
}

export default function TransactionList({
  transactions,
  categories,
  filterType,
  filterCategory,
  onFilterType,
  onFilterCategory,
  onDelete,
}) {
  return (
    <div className="ledger">
      <div className="ledger-header">
        <h3>Entries</h3>
        <div className="ledger-filters">
          <select value={filterType} onChange={(e) => onFilterType(e.target.value)}>
            <option value="">All types</option>
            <option value="INCOME">Income</option>
            <option value="EXPENSE">Expense</option>
          </select>
          <select
            value={filterCategory}
            onChange={(e) => onFilterCategory(e.target.value)}
          >
            <option value="">All categories</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
      </div>

      {transactions.length === 0 ? (
        <div className="ledger-empty">No entries yet. Add your first one above.</div>
      ) : (
        transactions.map((t) => (
          <div className="ledger-row" key={t.id}>
            <div className="ledger-date">{formatDate(t.date)}</div>
            <div className="ledger-desc">
              <div className="category">{t.category}</div>
              {t.note && <div className="note">{t.note}</div>}
            </div>
            <div className={`ledger-type ${t.type.toLowerCase()}`}>{t.type}</div>
            <div className={`ledger-amount ${t.type.toLowerCase()}`}>
              {t.type === "EXPENSE" ? "−" : "+"}
              {formatCurrency(t.amount)}
            </div>
            <button className="ledger-delete" onClick={() => onDelete(t.id)}>
              Delete
            </button>
          </div>
        ))
      )}
    </div>
  );
}
