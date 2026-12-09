import { Link } from "react-router-dom";

// TODO: replace the placeholder details (email, phone, address, return window)
// with your real business information before going live.
const STORE = {
  name: "ShopNest",
  email: "support@yourstore.com",
  phone: "+251 900 000 000",
  address: "Addis Ababa, Ethiopia",
  returnDays: 7,
};

function Page({ title, children }) {
  return (
    <section className="info-page">
      <Link to="/" className="back-link">← Back to Home</Link>
      <h1 className="section-title">{title}</h1>
      <div className="info-body">{children}</div>
    </section>
  );
}

export function About() {
  return (
    <Page title={`About ${STORE.name}`}>
      <p>
        {STORE.name} is an online electronics store. We sell laptops, smartphones,
        tablets, monitors and accessories at fair prices.
      </p>
      <p>
        Every product is described with its real specifications so you can compare
        before you buy. You can pay in US dollars or Ethiopian birr and see prices in
        either currency.
      </p>
      <h2>Why shop with us</h2>
      <ul>
        <li>Clear specifications on every product</li>
        <li>Cash on delivery</li>
        <li>Friendly support if something goes wrong</li>
      </ul>
    </Page>
  );
}

export function ReturnPolicy() {
  return (
    <Page title="Return Policy">
      <p>
        You can return most items within <strong>{STORE.returnDays} days</strong> of
        delivery.
      </p>
      <h2>Conditions</h2>
      <ul>
        <li>The item must be unused and in its original packaging.</li>
        <li>Include all accessories, manuals and the receipt or order number.</li>
        <li>Items damaged by the customer cannot be returned.</li>
      </ul>
      <h2>Faulty or wrong items</h2>
      <p>
        If you received a faulty or wrong item, contact us right away at{" "}
        <a href={`mailto:${STORE.email}`}>{STORE.email}</a> and we will arrange a
        replacement or refund.
      </p>
    </Page>
  );
}

export function Disclaimer() {
  return (
    <Page title="Disclaimer">
      <p>
        We try to keep product information, prices and stock levels accurate, but
        errors can happen. We may correct them or cancel an order affected by a
        pricing or stock error.
      </p>
      <p>
        Prices shown in Ethiopian birr are converted from US dollars at an
        approximate rate and may differ slightly from the rate on the day of
        delivery.
      </p>
      <p>
        Product images are for illustration. Colors and packaging may vary
        slightly.
      </p>
    </Page>
  );
}

export function Contact() {
  return (
    <Page title="Contact Us">
      <p>Questions about an order or a product? Reach us here:</p>
      <ul>
        <li>Email: <a href={`mailto:${STORE.email}`}>{STORE.email}</a></li>
        <li>Phone: {STORE.phone}</li>
        <li>Address: {STORE.address}</li>
      </ul>
    </Page>
  );
}

export function NotFound() {
  return (
    <section className="info-page not-found">
      <h1>404</h1>
      <p className="muted">This page doesn't exist.</p>
      <Link to="/" className="btn cart-btn">Back to Home</Link>
    </section>
  );
}