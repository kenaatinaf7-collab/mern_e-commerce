import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export function Stars({ value, size = "1rem" }) {
  return (
    <span className="stars" style={{ fontSize: size }} aria-label={`${value} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className={n <= Math.round(value) ? "star on" : "star"}>★</span>
      ))}
    </span>
  );
}

export default function Reviews({ productId }) {
  const { user } = useAuth();
  const [data, setData] = useState({ reviews: [], average: 0, count: 0 });
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(() => {
    axios
      .get(`${API}/api/reviews/${productId}`)
      .then((res) => setData(res.data))
      .catch(() => {});
  }, [productId]);

  useEffect(() => {
    load();
  }, [load]);

  // Pre-fill the form with the user's existing review
  const mine = user ? data.reviews.find((r) => String(r.userId) === String(user._id)) : null;
  useEffect(() => {
    if (mine) {
      setRating(mine.rating);
      setComment(mine.comment || "");
    }
  }, [mine?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  const headers = { headers: { Authorization: `Bearer ${user?.token}` } };

  const submit = async (e) => {
    e.preventDefault();
    if (rating < 1) return setError("Please choose a star rating.");
    setSaving(true);
    setError("");
    try {
      await axios.post(`${API}/api/reviews/${productId}`, { rating, comment }, headers);
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not save your review.");
    } finally {
      setSaving(false);
    }
  };

  const remove = async (id) => {
    if (!window.confirm("Delete this review?")) return;
    await axios.delete(`${API}/api/reviews/${id}`, headers);
    if (mine && mine._id === id) {
      setRating(0);
      setComment("");
    }
    load();
  };

  return (
    <section className="reviews">
      <h2>Customer Reviews</h2>

      <div className="review-summary">
        <strong className="review-avg">{data.count ? data.average.toFixed(1) : "–"}</strong>
        <div>
          <Stars value={data.average} size="1.3rem" />
          <p className="muted small">
            {data.count} {data.count === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>

      {user ? (
        <form className="review-form" onSubmit={submit}>
          <h3>{mine ? "Edit your review" : "Write a review"}</h3>
          {error && <div className="alert error">{error}</div>}

          <div className="star-input" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                type="button"
                key={n}
                className={n <= rating ? "star on" : "star"}
                onClick={() => setRating(n)}
                aria-label={`${n} star${n > 1 ? "s" : ""}`}
              >
                ★
              </button>
            ))}
          </div>

          <textarea
            rows="3"
            maxLength={1000}
            placeholder="Share what you think about this product (optional)"
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
          <button className="submit-btn" disabled={saving}>
            {saving ? "Saving..." : mine ? "Update review" : "Submit review"}
          </button>
        </form>
      ) : (
        <p className="muted">
          <Link to="/login" className="review-link">Log in</Link> to write a review.
        </p>
      )}

      <div className="review-list">
        {data.reviews.length === 0 && <p className="muted">No reviews yet. Be the first!</p>}
        {data.reviews.map((r) => (
          <article className="review" key={r._id}>
            <header>
              <strong>{r.name}</strong>
              {r.verified && <span className="verified">✓ Verified purchase</span>}
              <span className="muted small">{new Date(r.createdAt).toLocaleDateString()}</span>
            </header>
            <Stars value={r.rating} />
            {r.comment && <p>{r.comment}</p>}
            {user && (String(r.userId) === String(user._id) || user.role === "admin") && (
              <button className="review-delete" onClick={() => remove(r._id)}>Delete</button>
            )}
          </article>
        ))}
      </div>
    </section>
  );
}