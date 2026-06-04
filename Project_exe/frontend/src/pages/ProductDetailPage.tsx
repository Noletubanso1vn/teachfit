import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axios";
import logo from "../img/Logo.jpg";
import "../pages/LandingPage.css";
import "./ProductDetailPage.css";

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  specs?: string;
  thumbnailUrl?: string;
  tiktokVideoUrl?: string;
  useCases?: string[];
  hashtags?: string[];
}

const ProductDetailPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;
    axiosInstance
      .get(`/products/${id}`)
      .then((res) => {
        if (res.data.success && res.data.data) {
          setProduct(res.data.data);
        } else {
          setNotFound(true);
        }
      })
      .catch(() => setNotFound(true))
      .finally(() => setLoading(false));
  }, [id]);

  const fmt = (p: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(p);

  // Parse specs string "CPU • GPU • RAM • SSD • Display • Hz • Size"
  const parseSpecs = (specs: string) => {
    const parts = specs.split(" • ").filter(Boolean);
    const labels = [
      "CPU",
      "GPU",
      "RAM",
      "SSD",
      "Màn hình",
      "Tần số quét",
      "Kích thước",
    ];
    return parts.map((val, i) => ({
      label: labels[i] || `Spec ${i + 1}`,
      val,
    }));
  };

  return (
    <div className="pdp-page">
      {/* Navbar */}
      <nav className="landing-nav">
        <div
          className="landing-nav-brand"
          onClick={() => navigate("/")}
          style={{ cursor: "pointer" }}
        >
          <img src={logo} alt="TECHFIX" className="landing-nav-logo" />
          <span className="landing-nav-name">TECHFIX</span>
        </div>

        <ul className="landing-nav-links">
          <li>
            <a
              href="/"
              className="landing-nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigate("/");
              }}
            >
              Home
            </a>
          </li>
          <li>
            <a
              href="/#about"
              className="landing-nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigate("/#about");
              }}
            >
              About Us
            </a>
          </li>
          <li>
            <a
              href="/products"
              className="landing-nav-link active"
              onClick={(e) => {
                e.preventDefault();
                navigate("/products");
              }}
            >
              Products
            </a>
          </li>
          <li>
            <a
              href="/#contacts"
              className="landing-nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigate("/#contacts");
              }}
            >
              Contacts
            </a>
          </li>
          <li>
            <a
              href="/#info"
              className="landing-nav-link"
              onClick={(e) => {
                e.preventDefault();
                navigate("/#info");
              }}
            >
              Info
            </a>
          </li>
        </ul>

        <button
          className="landing-signin-btn"
          onClick={() => navigate(isAuthenticated ? "/chat" : "/login")}
        >
          {isAuthenticated ? "Go to Chat →" : "Sign In"}
        </button>
      </nav>

      {/* Breadcrumb */}
      <div className="pdp-breadcrumb">
        <span className="pdp-bc-link" onClick={() => navigate("/")}>
          Trang chủ
        </span>
        <span className="pdp-bc-sep">›</span>
        <span className="pdp-bc-link" onClick={() => navigate("/products")}>
          Sản phẩm
        </span>
        {product && (
          <>
            <span className="pdp-bc-sep">›</span>
            <span className="pdp-bc-current">{product.name}</span>
          </>
        )}
      </div>

      {loading ? (
        <div className="pdp-loading">
          <div className="pdp-spinner" />
          <p>Đang tải sản phẩm...</p>
        </div>
      ) : notFound || !product ? (
        <div className="pdp-not-found">
          <span className="pdp-nf-icon">🔍</span>
          <h2>Không tìm thấy sản phẩm</h2>
          <p>Sản phẩm này không tồn tại hoặc đã bị xóa.</p>
          <button
            className="pdp-btn-chat"
            onClick={() => navigate("/products")}
          >
            ← Xem tất cả sản phẩm
          </button>
        </div>
      ) : (
        <div className="pdp-content">
          {/* Left: image */}
          <div className="pdp-left">
            <div className="pdp-img-wrap">
              {product.thumbnailUrl ? (
                <img
                  src={product.thumbnailUrl}
                  alt={product.name}
                  className="pdp-img"
                />
              ) : (
                <div className="pdp-img-placeholder">💻</div>
              )}
            </div>

            {product.tiktokVideoUrl && (
              <a
                href={product.tiktokVideoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pdp-tiktok-btn"
                onClick={() =>
                  axiosInstance
                    .post(`/products/${product._id}/tiktok-click`)
                    .catch(() => {})
                }
              >
                📹 Xem video trên TikTok
              </a>
            )}

            <button
              className="pdp-compare-btn"
              onClick={() => navigate(`/compare/${product._id}`)}
            >
              ⚖️ So sánh sản phẩm
            </button>

            <button
              className="pdp-advisor-btn"
              onClick={() => navigate("/chat")}
            >
              🤖 Nhận tư vấn từ AI
            </button>
          </div>

          {/* Right: info */}
          <div className="pdp-right">
            <span className="pdp-cat">{product.category}</span>
            <h1 className="pdp-name">{product.name}</h1>
            <p className="pdp-price">{fmt(product.price)}</p>

            {product.description && (
              <p className="pdp-desc">{product.description}</p>
            )}

            {/* Specs */}
            {product.specs && (
              <div className="pdp-specs-section">
                <h3 className="pdp-section-title">📋 Thông số cấu hình</h3>
                <div className="pdp-specs-grid">
                  {parseSpecs(product.specs).map((s, i) => (
                    <div key={i} className="pdp-spec-item">
                      <span className="pdp-spec-label">{s.label}</span>
                      <span className="pdp-spec-val">{s.val}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Use cases */}
            {product.useCases && product.useCases.length > 0 && (
              <div className="pdp-usecases-section">
                <h3 className="pdp-section-title">🎯 Phù hợp với</h3>
                <div className="pdp-tags">
                  {product.useCases.map((u, i) => (
                    <span key={i} className="pdp-tag">
                      {u}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Hashtags */}
            {product.hashtags && product.hashtags.length > 0 && (
              <div className="pdp-hashtags">
                {product.hashtags.map((h, i) => (
                  <span key={i} className="pdp-hashtag">
                    #{h}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailPage;
