import { createContext, useContext, useEffect, useState } from "react";

const CartContext = createContext();
export const useCart = () => useContext(CartContext);

export function CartProvider({ children }) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("cart")) || [];
    } catch {
      return [];
    }
  });

  // Keep the cart after a page refresh
  useEffect(() => {
    localStorage.setItem("cart", JSON.stringify(items));
  }, [items]);

  const addToCart = (product) =>
    setItems((prev) => {
      const found = prev.find((i) => i.product._id === product._id);
      if (found) {
        // Never go above the available stock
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

  const clearCart = () => setItems([]);

  const count = items.reduce((sum, i) => sum + i.qty, 0);
  const total = items.reduce((sum, i) => sum + i.qty * i.product.price, 0);

  return (
    <CartContext.Provider
      value={{ items, count, total, addToCart, updateQty, removeFromCart, clearCart }}
    >
      {children}
    </CartContext.Provider>
  );
}