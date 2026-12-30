import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function SalesChart({
  data = [],
  xKey = "month",
  salesKey = "sales",
  ordersKey = "orders",
  title = "Sales overview",
}) {
  return (
    <section className="card h-100 border-0 shadow-sm">
      <div className="card-body">
        <h2 className="h6 fw-semibold mb-3">{title}</h2>
        {data.length === 0 ? (
          <div
            className="d-flex align-items-center justify-content-center text-secondary"
            style={{ height: 300 }}
            role="status"
          >
            No sales data available.
          </div>
        ) : (
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey={xKey} tickLine={false} axisLine={false} />
                <YAxis yAxisId="sales" tickLine={false} axisLine={false} />
                <YAxis
                  yAxisId="orders"
                  orientation="right"
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="sales"
                  type="monotone"
                  dataKey={salesKey}
                  name="Sales"
                  stroke="#176b73"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
                <Line
                  yAxisId="orders"
                  type="monotone"
                  dataKey={ordersKey}
                  name="Orders"
                  stroke="#f0a342"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}

export default SalesChart;
