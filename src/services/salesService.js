import api from "./api";

const salesService = {
  getSales: (params = {}) => api.get("/sales", { params }),
  getSale: (id) => api.get(`/sales/${id}`),
  createSale: (sale) => api.post("/sales", sale),
  returnSale: (id) => api.post(`/sales/${id}/return`),
};

export default salesService;
