import axios from "axios";

const api = axios.create({
  // baseURL:"https://internship-portal-backend-ggtp.onrender.com/api",
  baseURL:"https://interverse-backend.onrender.com/api"
});


api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("token");

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

export default api;