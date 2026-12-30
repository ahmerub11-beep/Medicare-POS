import api from "./api";

const productService = {
  getProducts: (params = {}) => api.get("/products", { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  createProduct: (product) => api.post("/products", product),
  updateProduct: (id, updates) => api.put(`/products/${id}`, updates),
  deleteProduct: (id) => api.delete(`/products/${id}`),
};

export default productService;
