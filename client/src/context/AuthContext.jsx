import { createContext, useState, useEffect } from "react";
import api from "../api/axios";

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const res = await api.get("/users/me");
        setUser(res.data.data.user);
      } catch (err) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, []);

  const login = async (email, password) => {
    const res = await api.post("/users/login", { email, password });
    localStorage.setItem("accessToken", res.data.accessToken);

    // Fetch user after login
    const userRes = await api.get("/users/me");
    setUser(userRes.data.data.user);
  };

  const signup = async (data) => {
    const res = await api.post("/users/signup", data);
    localStorage.setItem("accessToken", res.data.accessToken);

    const userRes = await api.get("/users/me");
    setUser(userRes.data.data.user);
  };

  const logout = async () => {
    await api.post("/users/logout");
    localStorage.removeItem("accessToken");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, signup, logout, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
