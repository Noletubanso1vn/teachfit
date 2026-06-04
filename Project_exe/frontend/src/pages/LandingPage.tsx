import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axios";
import ChatbotPopup from "../components/chatbot/ChatbotPopup";
import chatbotMascot from "../3 POSE EXE tách nền/POSE_1 tách nền.png";
import logo from "../img/Logo.jpg";
import "./LandingPage.css";

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  specs?: string;
  thumbnailUrl?: string;
  tiktokVideoUrl?: string;
}

// ─────────────────────────────────────────────────────────────
// LandingPage Component
// ─────────────────────────────────────────────────────────────
const BUBBLE_MESSAGES = [
  "Em rất sẵn lòng hỗ trợ Anh/Chị 😊",
  "Laptop nào phù hợp với sinh viên?",
  "Laptop gaming tầm 20 triệu?",
  "Tôi cần laptop cho thiết kế đồ hoạ?",
  "So sánh MacBook và Windows?",
];

const LandingPage = () => {
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [bubbleVisible, setBubbleVisible] = useState(true);
  const [bubbleMsgIdx, setBubbleMsgIdx] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [topProducts, setTopProducts] = useState<Product[]>([]);
  const [activeSection, setActiveSection] = useState("home");
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const openChatbot = () => setChatbotOpen(true);
  const goToAuth = () => navigate(isAuthenticated ? "/chat" : "/login");
  const topMonthLabel = new Date().toLocaleDateString("vi-VN", {
    month: "2-digit",
    year: "numeric",
  });

  useEffect(() => {
    if (!bubbleVisible) return;
    const timer = setInterval(() => {
      setBubbleMsgIdx((prev) => (prev + 1) % BUBBLE_MESSAGES.length);
    }, 10000);
    return () => clearInterval(timer);
  }, [bubbleVisible]);

  // Track active section on scroll
  useEffect(() => {
    const sectionIds = ["home", "products", "contacts"];
    const observers: IntersectionObserver[] = [];

    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { threshold: 0.35 },
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  useEffect(() => {
    axiosInstance
      .get("/products/top/tiktok")
      .then((res) => setTopProducts(res.data.data || []))
      .catch(() => {});
  }, []);

  return (
    <div className="landing-page">
      {/* ── Navbar ──────────────────────────────────────────── */}
      <nav className="landing-nav">
        <div className="landing-nav-brand">
          <img src={logo} alt="TECHFIX logo" className="landing-nav-logo" />
          <span className="landing-nav-name">TECHFIX</span>
        </div>

        <ul className="landing-nav-links">
          <li>
            <a
              href="#home"
              className={`landing-nav-link${activeSection === "home" ? " active" : ""}`}
              onClick={() => setActiveSection("home")}
            >
              Home
            </a>
          </li>
          <li>
            <a
              href="#about"
              className={`landing-nav-link${activeSection === "about" ? " active" : ""}`}
              onClick={() => setActiveSection("about")}
            >
              About Us
            </a>
          </li>
          <li>
            <a
              href="/products"
              className={`landing-nav-link${activeSection === "products-page" ? " active" : ""}`}
              onClick={(e) => {
                e.preventDefault();
                setActiveSection("products-page");
                navigate("/products");
              }}
            >
              Products
            </a>
          </li>
          <li>
            <a
              href="#contacts"
              className={`landing-nav-link${activeSection === "contacts" ? " active" : ""}`}
              onClick={() => setActiveSection("contacts")}
            >
              Contacts
            </a>
          </li>
          <li>
            <a
              href="#info"
              className={`landing-nav-link${activeSection === "info" ? " active" : ""}`}
              onClick={() => setActiveSection("info")}
            >
              Info
            </a>
          </li>
        </ul>

        <div className="landing-nav-actions">
          <button
            className="landing-cart-btn"
            onClick={() => navigate("/cart")}
          >
            🧺 Giỏ hàng
          </button>
          <button className="landing-signin-btn" onClick={goToAuth}>
            {isAuthenticated ? "Go to Chat →" : "Sign In"}
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          className="nav-hamburger"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          {menuOpen ? "✕" : "☰"}
        </button>
      </nav>

      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="landing-hero" id="home">
        <div className="hero-text-col">
          <span className="hero-badge">🤖 AI-Powered Advisor</span>

          <h1 className="hero-title">
            <span className="hero-accent">
              Tìm chiếc Laptop{" "}
              <span className="hero-highlight-word">phù hợp</span> trong 30{" "}
              <span className="hero-underlined">giây</span>
            </span>
          </h1>

          <p className="hero-subtitle">
            Công nghệ AI thế hệ mới giúp bạn lựa chọn laptop phù hợp nhất với
            nhu cầu và ngân sách và sở thích cá nhân.
          </p>

          <div className="hero-cta-row">
            <button className="hero-run-btn" onClick={openChatbot}>
              <span className="run-btn-icon">▶</span>
              <span>Run Chatbot</span>
            </button>
            <button className="hero-explore-btn" onClick={goToAuth}>
              Khám phá thêm →
            </button>
          </div>
        </div>

        <div className="hero-image-col">
          <div className="hero-glow-ring">
            <div className="hero-mascot-wrap">
              <img
                src={chatbotMascot}
                alt="TECHFIX mascot"
                className="hero-mascot-image"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Audience Section ───────────────────────────────── */}
      <section className="landing-audience" id="about">
        <h2 className="audience-title">BẠN LÀ AI TRONG THẾ GIỚI TECH?</h2>
        <p className="audience-subtitle">
          Chọn nhóm phù hợp để AI gợi ý laptop chính xác hơn
        </p>

        <div className="audience-grid">
          <article
            className="audience-card"
            onClick={() => navigate("/products?q=sinh+vi%C3%AAn")}
          >
            <div className="audience-icon audience-icon--blue">📘</div>
            <h3>Sinh viên</h3>
            <p>Mỏng nhẹ, pin trâu, giá tốt</p>
            <span className="audience-explore">KHÁM PHÁ &rsaquo;</span>
          </article>

          <article
            className="audience-card"
            onClick={() => navigate("/products?q=l%E1%BA%ADp+tr%C3%ACnh")}
          >
            <div className="audience-icon audience-icon--purple">💻</div>
            <h3>Lập trình viên</h3>
            <p>RAM khủng, màn hình sắc nét</p>
            <span className="audience-explore">KHÁM PHÁ &rsaquo;</span>
          </article>

          <article
            className="audience-card"
            onClick={() => navigate("/products?q=gaming")}
          >
            <div className="audience-icon audience-icon--red">🎮</div>
            <h3>Gaming</h3>
            <p>Tần số quét cao, tản nhiệt tốt</p>
            <span className="audience-explore">KHÁM PHÁ &rsaquo;</span>
          </article>

          <article
            className="audience-card"
            onClick={() => navigate("/products?q=doanh+nh%C3%A2n")}
          >
            <div className="audience-icon audience-icon--dark">🛡️</div>
            <h3>Doanh nhân</h3>
            <p>Bảo mật, sang trọng, bền bỉ</p>
            <span className="audience-explore">KHÁM PHÁ &rsaquo;</span>
          </article>
        </div>
      </section>
      {/* ── Top of the Month ─────────────────────────────── */}
      {topProducts.length > 0 && (
        <section className="landing-top" id="top-month">
          <div className="landing-top-head">
            <div>
              <h2 className="landing-top-title">LAPTOP TOP OF THE MONTH</h2>
              <p className="landing-top-sub">
                Những siêu phẩm được người dùng tin chọn nhất tháng này.
              </p>
            </div>
            <span className="landing-top-month">THÁNG {topMonthLabel}</span>
          </div>

          <div className="top-grid">
            {topProducts.slice(0, 2).map((p) => (
              <div
                key={p._id}
                className="top-card"
                onClick={() => navigate(`/products/${p._id}`)}
              >
                <div className="top-card-media">
                  <span className="top-rank">BESTSELLER</span>
                  {p.thumbnailUrl ? (
                    <img
                      src={p.thumbnailUrl}
                      alt={p.name}
                      className="top-card-img"
                    />
                  ) : (
                    <div className="top-card-img-placeholder">💻</div>
                  )}
                </div>
                <div className="top-card-info">
                  <p className="top-card-name">{p.name}</p>
                  <p className="top-card-price">
                    {p.price.toLocaleString("vi-VN")}₫
                  </p>
                  <p className="top-card-meta">
                    {(p.specs || "")
                      .split(" • ")
                      .filter(Boolean)
                      .slice(0, 2)
                      .join(" • ")}
                  </p>
                  <button className="top-card-btn" type="button">
                    THÊM VÀO GIỎ
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* ── Call to Action Banner ────────────────────────────── */}
      <div className="landing-cta-banner" id="contacts">
        <h2 className="cta-banner-title">Sẵn sàng tìm laptop của bạn?</h2>
        <p className="cta-banner-sub">
          Chỉ mất 2 phút — AI sẽ gợi ý những laptop phù hợp nhất với bạn ngay
          bây giờ
        </p>
        <button className="cta-banner-btn" onClick={openChatbot}>
          🚀 Bắt đầu tư vấn ngay
        </button>
      </div>

      {/* ── ChatbotPopup ─────────────────────────────────────── */}
      <ChatbotPopup
        isOpen={chatbotOpen}
        onClose={() => setChatbotOpen(false)}
      />

      {/* ── Floating Action Button (when popup is closed) ────── */}
      {!chatbotOpen && (
        <div className="chatbot-fab-wrapper">
          {bubbleVisible && (
            <div className="chatbot-preview-bubble">
              <button
                className="bubble-close"
                onClick={(e) => {
                  e.stopPropagation();
                  setBubbleVisible(false);
                }}
                aria-label="Đóng"
              >
                ✕
              </button>
              <div className="bubble-header">
                <div className="bubble-avatar">
                  <img
                    src={chatbotMascot}
                    alt="TECHFIX mascot"
                    className="bubble-avatar-image"
                  />
                </div>
                <span className="bubble-brand">AI Tư vấn TECHFIX</span>
              </div>
              <p className="bubble-message" key={bubbleMsgIdx}>
                {BUBBLE_MESSAGES[bubbleMsgIdx]}
              </p>
            </div>
          )}
          <button
            className="chatbot-fab"
            onClick={openChatbot}
            aria-label="Mở tư vấn laptop"
            title="AI Tư vấn Laptop"
          >
            <img
              src={chatbotMascot}
              alt="TECHFIX mascot"
              className="chatbot-fab-image"
            />
          </button>
        </div>
      )}
    </div>
  );
};

export default LandingPage;
