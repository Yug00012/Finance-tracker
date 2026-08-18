import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const PALETTE = ["#b5533c", "#c9a227", "#3f7d5c", "#4a5361", "#8a8377", "#7a9e8e"];

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    amount
  );
}

export default function Charts({ categoryBreakdown, monthlyTrend }) {
  return (
    <div className="charts-row">
      <div className="chart-card">
        <h3>Spending by category</h3>
        {categoryBreakdown.length === 0 ? (
          <div className="chart-empty">Add expenses to see a breakdown.</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie
                data={categoryBreakdown}
                dataKey="total"
                nameKey="category"
                innerRadius={50}
                outerRadius={80}
                paddingAngle={2}
              >
                {categoryBreakdown.map((_, i) => (
                  <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
                ))}
              </Pie>
              <Tooltip formatter={(value) => formatCurrency(value)} />
            </PieChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="chart-card">
        <h3>Last 6 months</h3>
        {monthlyTrend.every((m) => m.income === 0 && m.expense === 0) ? (
          <div className="chart-empty">Not enough history yet.</div>
        ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e4dfd3" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fontSize: 11, fill: "#8a8377" }}
                axisLine={{ stroke: "#e4dfd3" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "#8a8377" }}
                axisLine={false}
                tickLine={false}
                width={40}
              />
              <Tooltip formatter={(value) => formatCurrency(value)} />
              <Bar dataKey="income" fill="#3f7d5c" radius={[2, 2, 0, 0]} />
              <Bar dataKey="expense" fill="#b5533c" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}
