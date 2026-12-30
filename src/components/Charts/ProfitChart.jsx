import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function ProfitChart({
  data = [],
  xKey = "month",
  profitKey = "profit",
  title = "Profit",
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
            No profit data available.
          </div>
        ) : (
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey={xKey} tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} />
                <Tooltip />
                <Bar
                  dataKey={profitKey}
                  name="Profit"
                  fill="#176b73"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}

export default ProfitChart;
