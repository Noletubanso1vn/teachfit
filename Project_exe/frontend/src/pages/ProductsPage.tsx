import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axios";
import logo from "../img/Logo.jpg";
import "../pages/LandingPage.css";
import "./ProductsPage.css";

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
}

interface CartItem {
  _id: string;
  name: string;
  price: number;
  thumbnailUrl?: string;
  tiktokVideoUrl?: string;
  quantity: number;
}

const ProductsPage = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { isAuthenticated } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [cartCount, setCartCount] = useState(0);

  const [search, setSearch] = useState(() => searchParams.get("q") ?? "");
  const [selectedCat, setSelectedCat] = useState("all");
  const [sortBy, setSortBy] = useState("default");

  useEffect(() => {
    Promise.all([
      axiosInstance.get("/products"),
      axiosInstance.get("/categories"),
    ])
      .then(([prodRes, catRes]) => {
        const prods: Product[] = prodRes.data.data || [];
        setProducts(prods);
        if (catRes.data.success) {
          setCategories(catRes.data.data.map((c: { name: string }) => c.name));
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const syncCartCount = () => {
      const current: CartItem[] = JSON.parse(
        localStorage.getItem("teckfit_cart") || "[]",
      );
      const count = current.reduce((sum, item) => sum + item.quantity, 0);
      setCartCount(count);
    };

    syncCartCount();
    window.addEventListener("storage", syncCartCount);

    return () => window.removeEventListener("storage", syncCartCount);
  }, []);

  const filtered = useMemo(() => {
    let result = [...products];

    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.category?.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.useCases?.some((u) => u.toLowerCase().includes(q)),
      );
    }

    if (selectedCat !== "all") {
      result = result.filter((p) => p.category === selectedCat);
    }

    if (sortBy === "price-asc") result.sort((a, b) => a.price - b.price);
    else if (sortBy === "price-desc") result.sort((a, b) => b.price - a.price);
    else if (sortBy === "name")
      result.sort((a, b) => a.name.localeCompare(b.name));

    return result;
  }, [products, search, selectedCat, sortBy]);

  const fmt = (p: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(p);

  const showNotice = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 1800);
  };

  const handleAddToCart = (
    product: Product,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    const cartKey = "teckfit_cart";
    const current: CartItem[] = JSON.parse(
      localStorage.getItem(cartKey) || "[]",
    );

    const existingIndex = current.findIndex((item) => item._id === product._id);

    if (existingIndex >= 0) {
      current[existingIndex].quantity += 1;
    } else {
      current.push({
        _id: product._id,
        name: product.name,
        price: product.price,
        thumbnailUrl: product.thumbnailUrl,
        tiktokVideoUrl: product.tiktokVideoUrl,
        quantity: 1,
      });
    }

    localStorage.setItem(cartKey, JSON.stringify(current));
    const count = current.reduce((sum, item) => sum + item.quantity, 0);
    setCartCount(count);
    showNotice("Đã thêm vào giỏ hàng");
  };

  const handleCompare = (
    productId: string,
    event: React.MouseEvent<HTMLButtonElement>,
  ) => {
    event.stopPropagation();
    navigate(`/compare/${productId}`);
  };

  return (
    <div className="pp-page">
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
            <a href="/products" className="landing-nav-link active">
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

      {/* Hero */}
      <div className="pp-hero">
        <h1 className="pp-hero-title">🛒 Tất cả sản phẩm</h1>
        <p className="pp-hero-sub">
          Khám phá bộ sưu tập laptop được tuyển chọn bởi TECHFIX
        </p>
      </div>

      {/* Filters */}
      <div className="pp-filters">
        <input
          className="pp-search"
          type="text"
          placeholder="🔍 Tìm kiếm sản phẩm..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="pp-select"
          value={selectedCat}
          onChange={(e) => setSelectedCat(e.target.value)}
        >
          <option value="all">Tất cả danh mục</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select
          className="pp-select"
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value)}
        >
          <option value="default">Sắp xếp mặc định</option>
          <option value="price-asc">Giá: Thấp → Cao</option>
          <option value="price-desc">Giá: Cao → Thấp</option>
          <option value="name">Tên A → Z</option>
        </select>
        <span className="pp-count">{filtered.length} sản phẩm</span>
        <button className="pp-cart-link" onClick={() => navigate("/cart")}>
          🧺 Giỏ hàng ({cartCount})
        </button>
      </div>

      {notice && <div className="pp-notice">{notice}</div>}

      {/* Grid */}
      {loading ? (
        <div className="pp-loading">
          <div className="pp-spinner" />
          <p>Đang tải sản phẩm...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="pp-empty">
          <span className="pp-empty-icon">💻</span>
          <p>Không tìm thấy sản phẩm phù hợp</p>
        </div>
      ) : (
        <div className="pp-grid">
          {filtered.map((p) => (
            <div
              key={p._id}
              className="pp-card"
              onClick={() => navigate(`/products/${p._id}`)}
            >
              <div className="pp-card-thumb">
                {p.thumbnailUrl ? (
                  <img src={p.thumbnailUrl} alt={p.name} />
                ) : (
                  <span className="pp-card-no-img">💻</span>
                )}
              </div>
              <div className="pp-card-body">
                <span className="pp-card-cat">{p.category}</span>
                <h3 className="pp-card-name">{p.name}</h3>
                {p.specs && <p className="pp-card-specs">{p.specs}</p>}
                <div className="pp-card-actions">
                  <button
                    type="button"
                    className="pp-card-btn pp-card-btn-cart"
                    onClick={(e) => handleAddToCart(p, e)}
                  >
                    🛒 Giỏ hàng
                  </button>
                  <button
                    type="button"
                    className="pp-card-btn pp-card-btn-compare"
                    onClick={(e) => handleCompare(p._id, e)}
                  >
                    ⚖️ Chọn so sánh
                  </button>
                </div>
                <div className="pp-card-footer">
                  <span className="pp-card-price">{fmt(p.price)}</span>
                  <span className="pp-card-detail">Xem chi tiết →</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CTA */}
      <div className="pp-cta">
        <p className="pp-cta-text">Chưa biết chọn laptop nào?</p>
        <button className="pp-cta-btn" onClick={() => navigate("/chat")}>
          🤖 Nhận tư vấn AI ngay
        </button>
      </div>
    </div>
  );
};

export default ProductsPage;
