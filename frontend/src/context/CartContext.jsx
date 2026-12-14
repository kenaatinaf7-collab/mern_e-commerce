import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

const read = (key, fallback) => {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
};

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => read("cart", []));
  const [coupon, setCoupon] = useState(() => read("coupon", null)); // { code, percent }

  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  useEffect(() => {
    localStorage.setItem("coupon", JSON.stringify(coupon));
  }, [coupon]);

  const addToCart = (product) =>
    setItems((prev) => {
      const found = prev.find((i) => i.product._id === product._id);
      if (found) {
        return prev.map((i) =>
          i.product._id === product._id
            ? { ...i, qty: Math.min(i.qty + 1, product.countInStock || i.qty + 1) }
            : i
        );
      }
      return [...prev, { product, qty: 1 }];
    });

  const updateQty = (id, qty) =>
    setItems((prev) =>
      prev.map((i) =>
        i.product._id === id
          ? { ...i, qty: Math.max(1, Math.min(qty, i.product.countInStock || qty)) }
          : i
      )
    );

  const removeFromCart = (id) =>
    setItems((prev) => prev.filter((i) => i.product._id !== id));

  const clearCart = () => {
    setItems([]);
    setCoupon(null);
  };

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.qty * i.product.price, 0);
  const discount = coupon ? Math.round(total * coupon.percent) / 100 : 0;
  const finalTotal = total - discount;

  return (
    <CartContext.Provider
      value={{
        items, count, total, discount, finalTotal, coupon, setCoupon,
        addToCart, updateQty, removeFromCart, clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}