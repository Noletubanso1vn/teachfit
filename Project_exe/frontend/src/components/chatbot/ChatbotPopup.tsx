import React, { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axios";
import chatbotMascot from "../../3 POSE EXE tách nền/POSE_1 tách nền.png";
import { type Product, type Message, SURVEY_QUESTIONS } from "./surveyData";
import "./ChatbotPopup.css";

// ─────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────

/** RecommendationReason — highlighted reason tag */
const RecommendationReason: React.FC<{ reason: string }> = ({ reason }) => (
  <div className="product-card-reason">
    <span className="reason-icon">💡</span>
    <span>{reason}</span>
  </div>
);

/** ProductCard — single product recommendation */
const ProductCard: React.FC<{ product: Product; rank: number }> = ({
  product,
  rank,
}) => {
  const formatPrice = (p: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(p);

  return (
    <div className="popup-product-card">
      {product.thumbnailUrl ? (
        <img
          src={product.thumbnailUrl}
          alt={product.name}
          className="product-card-img"
        />
      ) : (
        <div className="product-card-img-placeholder">💻</div>
      )}
      <div className="product-card-body">
        <div className="product-card-rank">
          {rank === 1 ? "🥇" : rank === 2 ? "🥈" : "🥉"} Gợi ý #{rank}
        </div>
        <p className="product-card-name">{product.name}</p>
        <p className="product-card-price">{formatPrice(product.price)}</p>
        {product.reason && <RecommendationReason reason={product.reason} />}
        {product.tiktokVideoUrl && (
          <a
            href={product.tiktokVideoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="product-card-tiktok"
          >
            📹 Xem trên TikTok
          </a>
        )}
      </div>
    </div>
  );
};

// ─────────────────────────────────────────────────────────────
// ChatbotPopup — Main Component
// ─────────────────────────────────────────────────────────────

interface ChatbotPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const ChatbotPopup: React.FC<ChatbotPopupProps> = ({ isOpen, onClose }) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputText, setInputText] = useState("");
  const [surveyStep, setSurveyStep] = useState(0); // 0-3 = collecting answers, -1 = free chat
  const [surveyAnswers, setSurveyAnswers] = useState<string[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  // Auto-scroll
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Start survey when popup opens
  useEffect(() => {
    if (isOpen && messages.length === 0) {
      const t = setTimeout(() => startSurvey(), 380);
      return () => clearTimeout(t);
    }
  }, [isOpen]); // eslint-disable-line react-hooks/exhaustive-deps

  // ── helpers ────────────────────────────────────────────────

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

  const startSurvey = () => {
    setMessages([]);
    setSurveyStep(0);
    setSurveyAnswers([]);
    addBot(
      "Xin chào! 👋 Tôi là AI tư vấn laptop của **TECHFIX**.\nHãy trả lời 4 câu hỏi ngắn để tôi gợi ý những laptop phù hợp nhất với bạn!",
    );
    setTimeout(() => addBot(SURVEY_QUESTIONS[0].text), 700);
  };

  // ─────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────

  const handleSendText = async () => {
    const text = inputText.trim();
    if (!text || isLoading) return;

    // ── Survey collection mode ────────────────────────────
    if (surveyStep >= 0 && surveyStep < 4) {
      addUser(text);
      setInputText("");
      const newAnswers = [...surveyAnswers, text];
      setSurveyAnswers(newAnswers);
      if (surveyStep < 3) {
        setSurveyStep(surveyStep + 1);
        setTimeout(() => addBot(SURVEY_QUESTIONS[surveyStep + 1].text), 400);
        return;
      }
      // All 4 answers — submit
      setSurveyStep(-1);
      const query = `Mục đích sử dụng: ${newAnswers[0]}. Ngân sách: ${newAnswers[1]}. Thời gian dùng: ${newAnswers[2]}. Ưu tiên: ${newAnswers[3]}.`;
      const token = localStorage.getItem("token");
      if (!token) {
        addBot(
          "Bạn cần **đăng nhập** để xem kết quả gợi ý sản phẩm! 🔐",
          undefined,
          true,
        );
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
            "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
            undefined,
            true,
          );
        } else {
          addBot("Đã xảy ra lỗi. Vui lòng thử lại.");
        }
      } finally {
        setIsLoading(false);
      }
      return;
    }

    // ── Free chat mode ────────────────────────────────────
    const token = localStorage.getItem("token");
    if (!token) {
      addBot("Bạn cần đăng nhập để nhận tư vấn sản phẩm. 🔐", undefined, true);
      return;
    }
    addUser(text);
    setInputText("");
    setIsLoading(true);
    try {
      const res = await axiosInstance.post("/chat", { message: text });
      addBot(res.data.botMessage, res.data.products);
    } catch (err: unknown) {
      const error = err as { response?: { status?: number } };
      if (error.response?.status === 401) {
        addBot(
          "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại.",
          undefined,
          true,
        );
      } else {
        addBot("Đã xảy ra lỗi. Vui lòng thử lại.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Popup Panel */}
      <div
        className={`chatbot-popup${isOpen ? " popup-open" : ""}`}
        role="dialog"
        aria-label="Chatbot tư vấn laptop"
      >
        {/* Header */}
        <div className="popup-header">
          <div className="popup-header-avatar">
            <img
              src={chatbotMascot}
              alt="TECHFIX mascot"
              className="popup-header-avatar-image"
            />
          </div>
          <div className="popup-header-info">
            <p className="popup-header-title">AI Tư vấn Laptop</p>
            <p className="popup-header-subtitle">
              <span className="popup-online-dot" />
              Powered by TECHFIX
            </p>
          </div>
          <div className="popup-header-actions">
            <button
              className="popup-action-btn"
              onClick={startSurvey}
              title="Bắt đầu lại"
            >
              \u21ba
            </button>
            <button className="popup-action-btn" onClick={onClose} title="Đóng">
              ✕
            </button>
          </div>
        </div>

        {/* Survey Progress */}
        {surveyStep >= 0 && (
          <div className="popup-progress">
            <p className="popup-progress-label">Câu {surveyStep + 1} / 4</p>
            <div className="popup-progress-track">
              <div
                className="popup-progress-fill"
                style={{ width: `${((surveyStep + 1) / 4) * 100}%` }}
              />
            </div>
          </div>
        )}

        {/* Messages */}
        <div className="popup-messages">
          {messages.map((msg, msgIdx) => {
            const isLast = msgIdx === messages.length - 1;

            return (
              <div key={msg.id} className={`popup-msg msg-${msg.sender}`}>
                <div className="msg-avatar">
                  {msg.sender === "bot" ? (
                    <img
                      src={chatbotMascot}
                      alt="TECHFIX mascot"
                      className="msg-avatar-image"
                    />
                  ) : (
                    getUserInitial()
                  )}
                </div>
                <div className="msg-body">
                  <div className="msg-bubble">{renderMarkdown(msg.text)}</div>

                  {/* Product cards */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="popup-products">
                      {msg.products.slice(0, 3).map((p, i) => (
                        <ProductCard key={p._id} product={p} rank={i + 1} />
                      ))}
                    </div>
                  )}

                  {/* Auth Gate */}
                  {msg.isAuthGate && isLast && (
                    <div className="popup-auth-gate">
                      <p className="auth-gate-title">
                        🔐 Đăng nhập để xem kết quả
                      </p>
                      <p className="auth-gate-desc">
                        Câu trả lời của bạn đã được lưu lại. Sau khi đăng nhập,
                        hệ thống sẽ hiển thị gợi ý sản phẩm phù hợp nhất cho
                        bạn!
                      </p>
                      <button
                        className="auth-gate-btn"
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
            <div className="popup-msg msg-bot">
              <div className="msg-avatar">
                <img
                  src={chatbotMascot}
                  alt="TECHFIX mascot"
                  className="msg-avatar-image"
                />
              </div>
              <div className="msg-body">
                <div className="msg-bubble">
                  <div className="typing-dots">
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

        {/* Text Input */}
        <div className="popup-input-area">
          <div className="popup-input-wrap">
            <textarea
              className="popup-text-input"
              placeholder={
                surveyStep === 0
                  ? "Ví dụ: học tập, lập trình, chơi game..."
                  : surveyStep === 1
                    ? "Ví dụ: 15 triệu, dưới 20 triệu..."
                    : surveyStep === 2
                      ? "Ví dụ: 2-3 năm, càng lâu càng tốt..."
                      : surveyStep === 3
                        ? "Ví dụ: pin trâu, màn đẹp, nhẹ..."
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
              className="popup-send-btn"
              onClick={handleSendText}
              disabled={isLoading || !inputText.trim()}
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default ChatbotPopup;
