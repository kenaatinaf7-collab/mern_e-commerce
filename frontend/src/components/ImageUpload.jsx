import { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function ImageUpload({ onUploaded }) {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      return setError("Please choose a JPG, PNG or WebP image.");
    }
    if (file.size > 5 * 1024 * 1024) {
      return setError("Image must be smaller than 5MB.");
    }

    setError("");
    setUploading(true);
    try {
      const body = new FormData();
      body.append("image", file);
      const { data } = await axios.post(`${API}/api/upload`, body, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      onUploaded(data.url);
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed.");
    } finally {
      setUploading(false);
      e.target.value = ""; // allow choosing the same file again
    }
  };

  return (
    <div className="upload-box">
      <label className="upload-btn">
        {uploading ? "Uploading..." : "📷 Upload image from device"}
        <input type="file" accept="image/jpeg,image/png,image/webp"
          onChange={handleFile} disabled={uploading} hidden />
      </label>
      <span className="muted small">or paste an image URL below</span>
      {error && <span className="upload-error">{error}</span>}
    </div>
  );
}