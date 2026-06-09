import axios from "axios";

const api = axios.create({
  baseURL: `${import.meta.env.VITE_API_URL}api`,
});

const getClerkToken = async () => {
  if (!window.Clerk) return null;

  try {
    if (typeof window.Clerk.session?.getToken === "function") {
      return await window.Clerk.session.getToken();
    }
    if (typeof window.Clerk?.getToken === "function") {
      return await window.Clerk.getToken();
    }
  } catch (error) {
    console.error("Failed to get Clerk token:", error);
  }

  return null;
};

api.interceptors.request.use(async (config) => {
  const token = await getClerkToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default api;
