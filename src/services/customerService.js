import api from "./api";

const customerService = {
  getCustomers: (params = {}) => api.get("/customers", { params }),
  getCustomer: (id) => api.get(`/customers/${id}`),
  createCustomer: (customer) => api.post("/customers", customer),
  addLedgerEntry: (id, entry) => api.post(`/customers/${id}/ledger`, entry),
};

export default customerService;
