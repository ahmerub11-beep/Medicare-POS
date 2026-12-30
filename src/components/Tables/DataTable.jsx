import Loader from "../common/Loader";
import Pagination from "../common/Pagination";

function DataTable({
  columns = [],
  data = [],
  rowKey = "id",
  loading = false,
  emptyText = "No records found.",
  currentPage,
  totalPages,
  onPageChange,
  className = "",
}) {
  const getRowKey = (row, index) =>
    typeof rowKey === "function" ? rowKey(row) : row?.[rowKey] ?? index;

  return (
    <div
      className={`card border-0 shadow-sm ${className}`.trim()}
      style={{
        overflow: "hidden",
        border: "1px solid #edf0f2",
        borderRadius: 8,
        background: "#fff",
        boxShadow: "0 4px 16px rgba(30,55,75,.05)",
      }}
    >
      <div className="table-responsive" style={{ borderRadius: 8 }}>
        <table className="table table-hover align-middle mb-0">
          <thead className="table-light" style={{ background: "#f8fafb" }}>
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key || column.dataIndex || column.title}
                  scope="col"
                  className={column.className}
                  style={{
                    textAlign: column.align,
                    height: 42,
                    padding: "10px 12px",
                    borderBottom: "1px solid #edf0f2",
                    color: "#738295",
                    fontSize: 11,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                  }}
                >
                  {column.title}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={Math.max(columns.length, 1)}>
                  <Loader label="Loading records..." />
                </td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(columns.length, 1)}
                  className="py-5 text-center text-secondary"
                >
                  {emptyText}
                </td>
              </tr>
            ) : (
              data.map((row, rowIndex) => (
                <tr key={getRowKey(row, rowIndex)}>
                  {columns.map((column) => {
                    const value = row?.[column.dataIndex || column.key];

                    return (
                      <td
                        key={column.key || column.dataIndex || column.title}
                        className={column.cellClassName}
                        style={{
                          textAlign: column.align,
                          height: 48,
                          padding: "10px 12px",
                          borderBottom: "1px solid #f2f4f5",
                          color: "#4f6070",
                          fontSize: 12,
                          verticalAlign: "middle",
                        }}
                      >
                        {column.render
                          ? column.render(value, row, rowIndex)
                          : value ?? ""}
                      </td>
                    );
                  })}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      {!loading && totalPages > 1 && (
        <div className="card-footer bg-white border-0">
          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            onPageChange={onPageChange}
          />
        </div>
      )}
    </div>
  );
}

export default DataTable;
