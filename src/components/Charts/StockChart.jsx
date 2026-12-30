import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

function StockChart({
  data = [],
  itemKey = "name",
  stockKey = "stock",
  title = "Stock levels",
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
            No stock data available.
          </div>
        ) : (
          <div style={{ width: "100%", height: 300 }}>
            <ResponsiveContainer>
              <BarChart
                data={data}
                layout="vertical"
                margin={{ top: 8, right: 12, left: 8, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" tickLine={false} axisLine={false} />
                <YAxis
                  type="category"
                  dataKey={itemKey}
                  tickLine={false}
                  axisLine={false}
                  width={100}
                />
                <Tooltip />
                <Bar
                  dataKey={stockKey}
                  name="In stock"
                  fill="#258b72"
                  radius={[0, 5, 5, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </section>
  );
}

export default StockChart;
