import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function AdminRoute({ children }) {
  const { user, logout } = useAuth();
  const [status, setStatus] = useState("checking"); // checking | ok | denied

  useEffect(() => {
    if (!user) return setStatus("denied");
    axios
      .get(`${API}/api/auth/me`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then((res) => {
        if (res.data.role === "admin") setStatus("ok");
        else {
          setStatus("denied");
          logout(); // stored role was not real
        }
      })
      .catch(() => setStatus("denied"));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.token]);

  if (status === "checking") return <p className="muted detail-msg">Checking access...</p>;
  if (status === "denied") return <Navigate to="/login" replace />;
  return children;
}