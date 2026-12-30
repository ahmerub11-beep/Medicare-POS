export const formatCurrency = (value) =>
  Number(value || 0).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
  });

export const filterByDateRange = (items, dateField, from, to) =>
  items.filter((item) => {
    const date = new Date(item[dateField]);
    if (Number.isNaN(date.getTime())) return false;
    if (from && date < new Date(`${from}T00:00:00`)) return false;
    if (to && date > new Date(`${to}T23:59:59.999`)) return false;
    return true;
  });
