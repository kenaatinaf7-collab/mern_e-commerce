import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "./AuthContext.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

const WishlistContext = createContext();
export const useWishlist = () => useContext(WishlistContext);

export function WishlistProvider({ children }) {
  const { user } = useAuth();
  const [ids, setIds] = useState([]);

  useEffect(() => {
    if (!user) return setIds([]);
    axios
      .get(`${API}/api/wishlist`, { headers: { Authorization: `Bearer ${user.token}` } })
      .then((res) => setIds(res.data.map((p) => p._id)))
      .catch(() => {});
  }, [user?.token]); // eslint-disable-line react-hooks/exhaustive-deps

  const has = (id) => ids.includes(id);

  const toggle = async (productId) => {
    const { data } = await axios.post(
      `${API}/api/wishlist/${productId}`,
      {},
      { headers: { Authorization: `Bearer ${user.token}` } }
    );
    setIds(data.ids);
  };

  return (
    <WishlistContext.Provider value={{ ids, count: ids.length, has, toggle }}>
      {children}
    </WishlistContext.Provider>
  );
}