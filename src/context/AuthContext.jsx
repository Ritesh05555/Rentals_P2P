import { createContext, useContext, useState } from "react";
import api from "../api/client";

const AuthContext = createContext(null);

function readStoredUser() {
  try {
    return JSON.parse(localStorage.getItem("huba_user") || "null");
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);

  const persist = ({ token, user: nextUser }) => {
    localStorage.setItem("huba_token", token);
    localStorage.setItem("huba_user", JSON.stringify(nextUser));
    sessionStorage.setItem("huba_welcome", "1");
    setUser(nextUser);
  };

  const login = async (email, password) => {
    const { data } = await api.post("/auth/login", { email, password });
    persist(data);
    return data.user;
  };

  const register = async (payload) => {
    const { data } = await api.post("/auth/register", payload);
    persist(data);
    return data.user;
  };

  const logout = () => {
    localStorage.removeItem("huba_token");
    localStorage.removeItem("huba_user");
    sessionStorage.removeItem("huba_welcome");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);