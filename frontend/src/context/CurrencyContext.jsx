import { createContext, useContext, useState } from "react";

// 1 USD = ? ETB. Update this to the current rate (or set VITE_USD_TO_ETB in .env)
const USD_TO_ETB = Number(import.meta.env.VITE_USD_TO_ETB) || 130;

const CurrencyContext = createContext();
export const useCurrency = () => useContext(CurrencyContext);

const fmt = (n) =>
  n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export function CurrencyProvider({ children }) {
  const [currency, setCurrency] = useState(
    () => localStorage.getItem("currency") || "ETB"
  );

  const changeCurrency = (c) => {
    localStorage.setItem("currency", c);
    setCurrency(c);
  };

  // Prices are stored in USD. Format them in the selected currency
  const format = (usd) =>
    currency === "ETB" ? `Br ${fmt(usd * USD_TO_ETB)}` : `$${fmt(usd)}`;

  // Convert an entered amount (USD or ETB) into USD for storage
  const toUSD = (amount, from) =>
    from === "ETB" ? amount / USD_TO_ETB : amount;

  return (
    <CurrencyContext.Provider
      value={{ currency, changeCurrency, format, toUSD, rate: USD_TO_ETB }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}