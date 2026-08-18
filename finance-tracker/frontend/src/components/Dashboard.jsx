import { useEffect, useMemo, useState } from "react";
import { api } from "../api.js";
import { useAuth } from "../context/AuthContext.jsx";
import TransactionForm from "./TransactionForm.jsx";
import TransactionList from "./TransactionList.jsx";
import Charts from "./Charts.jsx";

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount
  );
}

// Builds the last 6 months (including the current one) as empty buckets,
// then fills them in from the transaction list so the trend chart always
// shows a consistent window even for months with no activity.
function buildMonthlyTrend(transactions) {
  const months = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleDateString("en-US", { month: "short" }),
      income: 0,
      expense: 0,
    });
  }
  const byKey = Object.fromEntries(months.map((m) => [m.key, m]));

  for (const t of transactions) {
    const d = new Date(t.date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (byKey[key]) {
      if (t.type === "INCOME") byKey[key].income += t.amount;
      else byKey[key].expense += t.amount;
    }
  }
  return months;
}

export default function Dashboard() {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpense: 0,
    netBalance: 0,
    categoryBreakdown: [],
  });
  const [filterType, setFilterType] = useState("");
  const [filterCategory, setFilterCategory] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadAll() {
    setError("");
    try {
      const [txns, summaryData] = await Promise.all([
        api.getTransactions(token),
        api.getSummary(token),
      ]);
      setTransactions(txns);
      setSummary(summaryData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleAdd(data) {
    await api.createTransaction(token, data);
    await loadAll();
  }

  async function handleDelete(id) {
    await api.deleteTransaction(token, id);
    await loadAll();
  }

  const categories = useMemo(
    () => [...new Set(transactions.map((t) => t.category))].sort(),
    [transactions]
  );

  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      if (filterType && t.type !== filterType) return false;
      if (filterCategory && t.category !== filterCategory) return false;
      return true;
    });
  }, [transactions, filterType, filterCategory]);

  const monthlyTrend = useMemo(() => buildMonthlyTrend(transactions), [transactions]);

  if (loading) return <p style={{ color: "#8a8377" }}>Loading your ledger…</p>;

  return (
    <div>
      {error && <div className="form-error">{error}</div>}

      <div className="summary-row">
        <div className="summary-cell">
          <div className="summary-label">Total income</div>
          <div className="summary-value income">
            {formatCurrency(summary.totalIncome)}
          </div>
        </div>
        <div className="summary-cell">
          <div className="summary-label">Total expenses</div>
          <div className="summary-value expense">
            {formatCurrency(summary.totalExpense)}
          </div>
        </div>
        <div className="summary-cell">
          <div className="summary-label">Net balance</div>
          <div className="summary-value">{formatCurrency(summary.netBalance)}</div>
        </div>
      </div>

      <Charts categoryBreakdown={summary.categoryBreakdown} monthlyTrend={monthlyTrend} />

      <TransactionForm onAdd={handleAdd} />

      <TransactionList
        transactions={filteredTransactions}
        categories={categories}
        filterType={filterType}
        filterCategory={filterCategory}
        onFilterType={setFilterType}
        onFilterCategory={setFilterCategory}
        onDelete={handleDelete}
      />
    </div>
  );
}
