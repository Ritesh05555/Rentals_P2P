import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

let startLoading = () => {};
let stopLoading = () => {};

export function registerLoadingHandlers(start, stop) {
  startLoading = start;
  stopLoading = stop;
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("huba_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  if (!config.silent) startLoading();
  return config;
});

api.interceptors.response.use(
  (response) => {
    if (!response.config.silent) stopLoading();
    return response;
  },
  (error) => {
    if (!error.config?.silent) stopLoading();

    const url = error.config?.url || "";
    if (error.response?.status === 401 && !url.includes("/auth/")) {
      localStorage.removeItem("huba_token");
      localStorage.removeItem("huba_user");
      window.location.href = "/login";
    }

    return Promise.reject(error);
  }
);

export function getErrorMessage(error, fallback = "Something went wrong") {
  if (!error.response) return "Cannot reach the server. Is the backend running?";
  return error.response?.data?.error || error.message || fallback;
}

export default api;