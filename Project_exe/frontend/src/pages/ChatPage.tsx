import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../api/axios";
import chatbotMascot from "../3 POSE EXE tách nền/POSE_1 tách nền.png";
import logo from "../img/Logo.jpg";
import {
  type Product,
  type Message,
  SURVEY_QUESTIONS,
} from "../components/chatbot/surveyData";
import "../pages/LandingPage.css";
import "./ChatPage.css";

// ─────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────

const ProductCard: React.FC<{ product: Product; rank: number }> = ({
  product,
  rank,
}) => {
  const fmt = (p: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(p);

  return (
    <div className="cp-product-card">
      {product.thumbnailUrl ? (
        <img
          src={product.thumbnailUrl}
          alt={product.name}
          className="cp-product-img"
        />
      ) : (
        <div className="cp-product-img-placeholder">💻</div>
      )}
      <div className="cp-product-body">
        <div className="cp-product-rank">
          {rank === 1 ? "🥇" : rank === 2 ? "🥈" : "🥉"} Gợi ý #{rank}
        </div>
        <p className="cp-product-name">{product.name}</p>
        <p className="cp-product-price">{fmt(product.price)}</p>
        {product.reason && (
          <div className="cp-product-reason">
            <span>💡</span>
            <span>{product.reason}</span>
          </div>
        )}
        {product.tiktokVideoUrl && (
          <a
            href={product.tiktokVideoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="cp-product-tiktok"
          >
            📹 Xem trên TikTok
          </a>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// ChatPage — Main Component
// ─────────────────────────────────────────────────────────────

const ChatPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputText, setInputText] = useState("");
  const [surveyStep, setSurveyStep] = useState(0); // 0-3 = collecting answers, -1 = free chat
  const [surveyAnswers, setSurveyAnswers] = useState<string[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Start survey on mount
  useEffect(() => {
    const t = setTimeout(() => startSurvey(), 400);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── helpers ───────────────────────────────────────────────

  const addBot = (text: string, products?: Product[], isAuthGate?: boolean) => {
    setMessages((prev) => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        text,
        sender: "bot",
        products,
        isAuthGate,
      },
    ]);
  };

  const addUser = (text: string) => {
    setMessages((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, text, sender: "user" },
    ]);
  };

  const renderMarkdown = (text: string): React.ReactNode =>
    text.split("\n").map((line, li, arr) => {
      const parts = line.split(/\*\*(.*?)\*\*/g);
      return (
        <React.Fragment key={li}>
          {parts.map((p, pi) =>
            pi % 2 === 1 ? <strong key={pi}>{p}</strong> : p,
          )}
          {li < arr.length - 1 && <br />}
        </React.Fragment>
      );
    });

  const getUserInitial = () => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      return u.name?.charAt(0).toUpperCase() || "U";
    } catch {
      return "U";
    }
  };

  const getUserName = () => {
    try {
      const u = JSON.parse(localStorage.getItem("user") || "{}");
      return u.name || u.email || "Người dùng";
    } catch {
      return "Người dùng";
    }
  };

  const startSurvey = () => {
    setMessages([]);
    setSurveyStep(0);
    setSurveyAnswers([]);
    addBot(
      "Xin ch\u00e0o! \ud83d\udc4b T\u00f4i l\u00e0 AI t\u01b0 v\u1ea5n laptop c\u1ee7a **TECHFIX**.\nH\u00e3y tr\u1ea3 l\u1eddi 4 c\u00e2u h\u1ecfi ng\u1eafn \u0111\u1ec3 t\u00f4i g\u1ee3i \u00fd nh\u1eefng laptop ph\u00f9 h\u1ee3p nh\u1ea5t v\u1edbi b\u1ea1n!",
    );
    setTimeout(() => addBot(SURVEY_QUESTIONS[0].text), 700);
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  const handleSendText = async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;
    addUser(text);
    setInputText("");

    // \u2500\u2500 Survey collection mode \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
    if (surveyStep >= 0 && surveyStep < 4) {
      const newAnswers = [...surveyAnswers, text];
      setSurveyAnswers(newAnswers);
      if (surveyStep < 3) {
        setSurveyStep(surveyStep + 1);
        setTimeout(() => addBot(SURVEY_QUESTIONS[surveyStep + 1].text), 400);
        return;
      }
      // All 4 answers collected \u2014 build combined query
      setSurveyStep(-1);
      const query = `M\u1ee5c \u0111\u00edch s\u1eed d\u1ee5ng: ${newAnswers[0]}. Ng\u00e2n s\u00e1ch: ${newAnswers[1]}. Th\u1eddi gian d\u00f9ng: ${newAnswers[2]}. \u01afu ti\u00ean: ${newAnswers[3]}.`;
      const token = localStorage.getItem("token");
      if (!token) {
        addBot(
          "B\u1ea1n c\u1ea7n **\u0111\u0103ng nh\u1eadp** \u0111\u1ec3 xem k\u1ebft qu\u1ea3 g\u1ee3i \u00fd s\u1ea3n ph\u1ea9m! \ud83d\udd10",
          undefined,
          true,
        );
        sessionStorage.setItem("pendingQuery", query);
        return;
      }
      setIsLoading(true);
      try {
        const res = await axiosInstance.post("/chat", { message: query });
        addBot(res.data.botMessage, res.data.products);
      } catch (err: unknown) {
        const error = err as { response?: { status?: number } };
        if (error.response?.status === 401) {
          addBot(
            "Phi\u00ean \u0111\u0103ng nh\u1eadp \u0111\u00e3 h\u1ebft h\u1ea1n. Vui l\u00f2ng \u0111\u0103ng nh\u1eadp l\u1ea1i.",
          );
          navigate("/login");
        } else {
          addBot(
            "\u0110\u00e3 x\u1ea3y ra l\u1ed7i. Vui l\u00f2ng th\u1eed l\u1ea1i.",
          );
        }
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // \u2500\u2500 Free chat mode \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500
    setIsLoading(true);
    try {
      const res = await axiosInstance.post("/chat", { message: text });
      addBot(res.data.botMessage, res.data.products);
    } catch (err: unknown) {
      const error = err as { response?: { status?: number } };
      if (error.response?.status === 401) {
        addBot(
          "Phi\u00ean \u0111\u0103ng nh\u1eadp \u0111\u00e3 h\u1ebft h\u1ea1n. Vui l\u00f2ng \u0111\u0103ng nh\u1eadp l\u1ea1i.",
        );
        navigate("/login");
      } else {
        addBot(
          "\u0110\u00e3 x\u1ea3y ra l\u1ed7i. Vui l\u00f2ng th\u1eed l\u1ea1i.",
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ─────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────

  return (
    <div className="chat-page">
      {/* Page Header */}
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
              className="landing-nav-link"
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

        <div className="cp-nav-actions">
          <span className="cp-user-name">{getUserName()}</span>
          <button
            className="cp-restart-btn"
            onClick={startSurvey}
            title="Làm lại"
          >
            ↺ Làm lại
          </button>
          <button className="cp-logout-btn" onClick={handleLogout}>
            Đăng xuất
          </button>
        </div>
      </nav>

      {/* Survey Progress */}
      {surveyStep >= 0 && (
        <div className="cp-progress">
          <span className="cp-progress-label">
            C\u00e2u {surveyStep + 1} / 4
          </span>
          <div className="cp-progress-track">
            <div
              className="cp-progress-fill"
              style={{ width: `${((surveyStep + 1) / 4) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="cp-messages">
        <div className="cp-messages-inner">
          {messages.map((msg, msgIdx) => {
            const isLast = msgIdx === messages.length - 1;
            return (
              <div key={msg.id} className={`cp-msg msg-${msg.sender}`}>
                <div className="cp-msg-avatar">
                  {msg.sender === "bot" ? (
                    <img
                      src={chatbotMascot}
                      alt="TECHFIX mascot"
                      className="cp-msg-avatar-image"
                    />
                  ) : (
                    getUserInitial()
                  )}
                </div>
                <div className="cp-msg-body">
                  <div className="cp-msg-bubble">
                    {renderMarkdown(msg.text)}
                  </div>

                  {/* Product cards */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="cp-products">
                      {msg.products.slice(0, 3).map((p, i) => (
                        <ProductCard key={p._id} product={p} rank={i + 1} />
                      ))}
                    </div>
                  )}

                  {/* Auth Gate */}
                  {msg.isAuthGate && isLast && (
                    <div className="cp-auth-gate">
                      <p className="cp-auth-gate-title">
                        🔐 Đăng nhập để xem kết quả
                      </p>
                      <p className="cp-auth-gate-desc">
                        Câu trả lời của bạn đã được lưu lại. Sau khi đăng nhập,
                        hệ thống sẽ hiển thị gợi ý sản phẩm phù hợp nhất!
                      </p>
                      <button
                        className="cp-auth-gate-btn"
                        onClick={() => navigate("/login")}
                      >
                        🔑 Đăng nhập ngay
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {/* Typing indicator */}
          {isLoading && (
            <div className="cp-msg msg-bot">
              <div className="cp-msg-avatar">
                <img
                  src={chatbotMascot}
                  alt="TECHFIX mascot"
                  className="cp-msg-avatar-image"
                />
              </div>
              <div className="cp-msg-body">
                <div className="cp-msg-bubble">
                  <div className="cp-typing-dots">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Text Input */}
      <div className="cp-input-area">
        <div className="cp-input-wrap">
          <textarea
            className="cp-text-input"
            placeholder={
              surveyStep === 0
                ? "Ví dụ: học tập, lập trình, chơi game..."
                : surveyStep === 1
                  ? "Ví dụ: 15 triệu, dưới 20 triệu, trên 30 triệu..."
                  : surveyStep === 2
                    ? "Ví dụ: 2-3 năm, càng lâu càng tốt..."
                    : surveyStep === 3
                      ? "Ví dụ: pin trâu, màn đẹp, nhẹ, hiệu năng mạnh..."
                      : "💬 Nhập câu hỏi hoặc mô tả thêm nhu cầu..."
            }
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                handleSendText();
              }
            }}
            rows={1}
            disabled={isLoading}
          />
          <button
            className="cp-send-btn"
            onClick={handleSendText}
            disabled={isLoading || !inputText.trim()}
          >
            ➤
          </button>
        </div>
        <p className="cp-input-hint">
          Nhấn Enter để gửi · Shift+Enter để xuống dòng
        </p>
      </div>
    </div>
  );
};

export default ChatPage;
