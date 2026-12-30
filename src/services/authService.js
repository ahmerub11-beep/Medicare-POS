import api from "./api";

const authService = {
  login: (credentials) => api.post("/auth/login", credentials),
  register: (user) => api.post("/auth/register", user),
  getCurrentUser: () => api.get("/auth/me"),
  getUsers: (search = "") => api.get("/auth/users", {
    params: search ? { search } : {},
  }),
  getUser: (id) => api.get(`/auth/users/${id}`),
  updateUser: (id, updates) => api.put(`/auth/users/${id}`, updates),
  deactivateUser: (id) => api.delete(`/auth/users/${id}`),
};

export default authService;
