import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000/api",
  headers: {
    "Content-Type": "application/json",
  },
});

// Attach JWT token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error.config?.url || "";
    const hadAuthHeader = Boolean(error.config?.headers?.Authorization);

    if (
      error.response?.status === 401 &&
      hadAuthHeader &&
      !requestUrl.includes("/auth/login")
    ) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      if (window.location.pathname !== "/auth/login") {
        window.location.replace("/auth/login");
      }
    }

    return Promise.reject(error);
  }
);

export default api;
