import React, { useState, useRef, useEffect } from "react";
import axiosInstance from "../../api/axios";
import "./Chatbox.css";

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Types
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

interface Product {
  _id: string;
  name: string;
  price: number;
  description: string;
  tiktokVideoUrl: string;
  thumbnailUrl: string;
  category: string;
  reason: string;
  specs: string;
}

interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  products?: Product[];
  /** If set, renders choice buttons below the message */
  choices?: Choice[];
  /** If true, choices allow multi-select (max 2) */
  multiSelect?: boolean;
  timestamp: Date;
}

interface Choice {
  value: number;
  label: string;
}

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Survey definition
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const SURVEY_QUESTIONS: {
  text: string;
  choices: Choice[];
  multiSelect?: boolean;
}[] = [
  {
    text: "**CÃ¢u 1:** Báº¡n Ä‘á»‹nh dÃ¹ng laptop chá»§ yáº¿u Ä‘á»ƒ lÃ m gÃ¬?\n_(Chá»n má»¥c gáº§n nháº¥t vá»›i báº¡n)_",
    choices: [
      { value: 1, label: "ðŸ“š Há»c táº­p / VÄƒn phÃ²ng" },
      { value: 2, label: "ðŸ’» Láº­p trÃ¬nh / IT" },
      { value: 3, label: "ðŸŽ¨ Thiáº¿t káº¿ / Chá»‰nh áº£nh-video" },
      { value: 4, label: "ðŸŽ® ChÆ¡i game" },
      { value: 5, label: "ðŸ”€ Nhiá»u má»¥c Ä‘Ã­ch khÃ¡c nhau" },
    ],
  },
  {
    text: "**CÃ¢u 2:** NgÃ¢n sÃ¡ch báº¡n dá»± Ä‘á»‹nh dÃ nh cho laptop lÃ  bao nhiÃªu?",
    choices: [
      { value: 1, label: "ðŸ’µ DÆ°á»›i 10 triá»‡u" },
      { value: 2, label: "ðŸ’° 10 â€“ 15 triá»‡u" },
      { value: 3, label: "ðŸ’³ 15 â€“ 20 triá»‡u" },
      { value: 4, label: "ðŸ’Ž 20 â€“ 30 triá»‡u" },
      { value: 5, label: "ðŸ‘‘ TrÃªn 30 triá»‡u" },
    ],
  },
  {
    text: "**CÃ¢u 3:** Báº¡n muá»‘n laptop phá»¥c vá»¥ mÃ¬nh trong khoáº£ng bao lÃ¢u?",
    choices: [
      { value: 1, label: "â±ï¸ Khoáº£ng 1â€“2 nÄƒm" },
      { value: 2, label: "ðŸ“… Khoáº£ng 3â€“4 nÄƒm" },
      { value: 3, label: "â™¾ï¸ CÃ ng lÃ¢u cÃ ng tá»‘t" },
    ],
  },
  {
    text: "**CÃ¢u 4:** Báº¡n Æ°u tiÃªn Ä‘iá»u gÃ¬ nháº¥t á»Ÿ laptop?\n_(Chá»n tá»‘i Ä‘a 2 lá»±a chá»n)_",
    multiSelect: true,
    choices: [
      { value: 1, label: "âš¡ Hiá»‡u nÄƒng máº¡nh" },
      { value: 2, label: "ðŸ”‹ Pin lÃ¢u" },
      { value: 3, label: "ðŸª¶ Nháº¹, dá»… mang Ä‘i" },
      { value: 4, label: "ðŸ–¥ï¸ MÃ n hÃ¬nh Ä‘áº¹p" },
      { value: 5, label: "ðŸ’² GiÃ¡ há»£p lÃ½" },
    ],
  },
];

const POST_SURVEY_CHOICES: Choice[] = [
  { value: 1, label: "ðŸ” So sÃ¡nh cÃ¡c laptop nÃ y" },
  { value: 2, label: "ðŸ† Xem laptop phÃ¹ há»£p nháº¥t" },
  { value: 3, label: "ðŸ’° Xem laptop giÃ¡ ráº» nháº¥t" },
  { value: 4, label: "ðŸ”„ LÃ m láº¡i bá»™ cÃ¢u há»i" },
];

// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
// Component
// â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

const Chatbox: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [productsLoading, setProductsLoading] = useState(true);

  // Survey state
  const [surveyStep, setSurveyStep] = useState<number>(-1); // -1 = not started
  const [surveyAnswers, setSurveyAnswers] = useState<{
    useCase?: number;
    budget?: number;
    duration?: number;
    priorities?: number[];
  }>({});
  const [pendingMultiSelect, setPendingMultiSelect] = useState<number[]>([]);
  // Last recommendations for follow-up actions
  const [lastRecommendations, setLastRecommendations] = useState<Product[]>([]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch all products on mount for showcase
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await axiosInstance.get("/products");
        setFeaturedProducts(res.data?.data || []);
      } catch {
        setFeaturedProducts([]);
      } finally {
        setProductsLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const getUserInitial = (): string => {
    const user = localStorage.getItem("user");
    if (user) {
      try {
        const userData = JSON.parse(user);
        return userData.name?.charAt(0).toUpperCase() || "U";
      } catch {
        return "U";
      }
    }
    return "U";
  };

  const formatPrice = (price: number): string =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);

  const renderMarkdown = (text: string): React.ReactNode =>
    text.split("\n").map((line, lineIdx, arr) => {
      const segments = line.split(/\*\*(.*?)\*\*/g);
      return (
        <React.Fragment key={lineIdx}>
          {segments.map((seg, segIdx) =>
            segIdx % 2 === 1 ? <strong key={segIdx}>{seg}</strong> : seg,
          )}
          {lineIdx < arr.length - 1 && <br />}
        </React.Fragment>
      );
    });

  // â”€â”€ Add a bot message with optional choices â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const addBotMessage = (
    text: string,
    products?: Product[],
    choices?: Choice[],
    multiSelect?: boolean,
  ) => {
    const msg: Message = {
      id: Date.now().toString(),
      text,
      sender: "bot",
      products,
      choices,
      multiSelect,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, msg]);
  };

  const addUserMessage = (text: string) => {
    const msg: Message = {
      id: Date.now().toString(),
      text,
      sender: "user",
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, msg]);
  };

  // â”€â”€ Start the advisor survey â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const startAdvisorSurvey = () => {
    setSurveyStep(0);
    setSurveyAnswers({});
    setPendingMultiSelect([]);
    const q = SURVEY_QUESTIONS[0];
    addBotMessage(q.text, undefined, q.choices, q.multiSelect);
  };

  // â”€â”€ Handle a single-select choice click â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleChoiceClick = async (choice: Choice) => {
    if (isLoading) return;

    // If in post-survey action mode
    if (surveyStep === 99) {
      addUserMessage(choice.label);
      if (choice.value === 4) {
        // Restart survey
        setTimeout(() => {
          startAdvisorSurvey();
        }, 300);
        return;
      }
      // Call advisor action API
      setIsLoading(true);
      try {
        const res = await axiosInstance.post("/chat/advisor/action", {
          action: choice.value,
          previousProducts: lastRecommendations,
        });
        const data = res.data;
        if (data.botMessage === "__RESTART__") {
          startAdvisorSurvey();
        } else {
          addBotMessage(data.botMessage, data.products);
          if (data.products?.length > 0) {
            setLastRecommendations(data.products);
          }
          // Add follow-up options again
          setTimeout(() => {
            addBotMessage(
              "Báº¡n muá»‘n lÃ m gÃ¬ tiáº¿p theo?",
              undefined,
              POST_SURVEY_CHOICES,
            );
          }, 300);
        }
      } catch {
        addBotMessage("ÄÃ£ xáº£y ra lá»—i. Vui lÃ²ng thá»­ láº¡i.");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    const step = surveyStep;
    if (step < 0 || step >= SURVEY_QUESTIONS.length) return;
    const question = SURVEY_QUESTIONS[step];
    if (question.multiSelect) return; // multi-select handled separately

    addUserMessage(choice.label);

    // Store answer
    const newAnswers = { ...surveyAnswers };
    if (step === 0) newAnswers.useCase = choice.value;
    else if (step === 1) newAnswers.budget = choice.value;
    else if (step === 2) newAnswers.duration = choice.value;

    setSurveyAnswers(newAnswers);

    const nextStep = step + 1;

    if (nextStep < SURVEY_QUESTIONS.length) {
      setSurveyStep(nextStep);
      const next = SURVEY_QUESTIONS[nextStep];
      setTimeout(() => {
        addBotMessage(next.text, undefined, next.choices, next.multiSelect);
      }, 300);
    } else {
      // Should not happen without multi-select done, but handle gracefully
      await submitSurvey(newAnswers);
    }
  };

  // â”€â”€ Multi-select: toggle a choice â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const toggleMultiChoice = (value: number) => {
    if (isLoading) return;
    setPendingMultiSelect((prev) => {
      if (prev.includes(value)) return prev.filter((v) => v !== value);
      if (prev.length >= 2) return prev; // max 2
      return [...prev, value];
    });
  };

  // â”€â”€ Confirm multi-select â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const confirmMultiSelect = async () => {
    if (isLoading || pendingMultiSelect.length === 0) return;

    const step = surveyStep;
    const question = SURVEY_QUESTIONS[step];
    const selectedLabels = pendingMultiSelect
      .map((v) => question.choices.find((c) => c.value === v)?.label ?? "")
      .filter(Boolean)
      .join(" + ");

    addUserMessage(selectedLabels);

    const newAnswers = { ...surveyAnswers, priorities: pendingMultiSelect };
    setSurveyAnswers(newAnswers);
    setPendingMultiSelect([]);

    await submitSurvey(newAnswers);
  };

  // â”€â”€ Submit survey to backend â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const submitSurvey = async (answers: typeof surveyAnswers) => {
    if (
      answers.useCase == null ||
      answers.budget == null ||
      answers.duration == null ||
      !answers.priorities?.length
    )
      return;

    setIsLoading(true);
    setSurveyStep(99); // post-survey mode

    try {
      const res = await axiosInstance.post("/chat/advisor", {
        useCase: answers.useCase,
        budget: answers.budget,
        duration: answers.duration,
        priorities: answers.priorities,
      });
      const data = res.data;
      addBotMessage(data.botMessage, data.products);

      if (data.products?.length > 0) {
        setLastRecommendations(data.products);
      }

      // Show follow-up options
      setTimeout(() => {
        addBotMessage(
          "Báº¡n muá»‘n lÃ m gÃ¬ tiáº¿p theo?",
          undefined,
          POST_SURVEY_CHOICES,
        );
      }, 500);
    } catch (err: unknown) {
      const error = err as { response?: { status?: number } };
      let msg = "ÄÃ£ xáº£y ra lá»—i khi láº¥y gá»£i Ã½. Vui lÃ²ng thá»­ láº¡i.";
      if (error.response?.status === 401)
        msg =
          "PhiÃªn Ä‘Äƒng nháº­p Ä‘Ã£ háº¿t háº¡n. Vui lÃ²ng Ä‘Äƒng nháº­p láº¡i.";
      addBotMessage(msg);
      setSurveyStep(-1);
    } finally {
      setIsLoading(false);
    }
  };

  // â”€â”€ Free-text message (chat mode, not survey) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const text = inputValue.trim();
    addUserMessage(text);
    setInputValue("");
    setIsLoading(true);

    try {
      const response = await axiosInstance.post("/chat", { message: text });
      const data = response.data;
      addBotMessage(data.botMessage, data.products);
    } catch (err: unknown) {
      const error = err as { response?: { status?: number } };
      let errorText = "ÄÃ£ xáº£y ra lá»—i. Vui lÃ²ng thá»­ láº¡i.";
      if (error.response?.status === 401)
        errorText =
          "PhiÃªn Ä‘Äƒng nháº­p Ä‘Ã£ háº¿t háº¡n. Vui lÃ²ng Ä‘Äƒng nháº­p láº¡i.";
      else if (error.response?.status === 403)
        errorText = "Báº¡n khÃ´ng cÃ³ quyá»n sá»­ dá»¥ng tÃ­nh nÄƒng nÃ y.";
      addBotMessage(errorText);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const resetChat = () => {
    setMessages([]);
    setSurveyStep(-1);
    setSurveyAnswers({});
    setPendingMultiSelect([]);
    setLastRecommendations([]);
  };

  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  // Render
  // â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

  return (
    <div className="chatbox-container">
      {/* Sidebar */}
      <div className={`chatbox-sidebar ${!sidebarOpen ? "collapsed" : ""}`}>
        <div className="sidebar-header">
          <button className="new-chat-btn" onClick={resetChat}>
            âœï¸ Äoáº¡n chat má»›i
          </button>
        </div>

        <div className="sidebar-menu">
          <button className="menu-item" onClick={startAdvisorSurvey}>
            <span>ðŸ¤–</span> TÆ° váº¥n laptop
          </button>
          <button className="menu-item">
            <span>ðŸ”</span> TÃ¬m kiáº¿m Ä‘oáº¡n chat
          </button>
        </div>

        <div className="sidebar-divider">
          <span>Dá»± Ã¡n</span>
        </div>

        <div className="sidebar-footer">
          <button className="menu-item">
            <span>ðŸ‘¤</span>{" "}
            {localStorage.getItem("user")
              ? JSON.parse(localStorage.getItem("user") || "{}").name
              : "User"}
          </button>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="chatbox-main">
        <div className="chatbox-header">
          <button
            className="toggle-sidebar"
            onClick={() => setSidebarOpen(!sidebarOpen)}
          >
            â˜°
          </button>
          <h2>ðŸ¤– TÆ° váº¥n Laptop</h2>
        </div>

        <div className="chatbox-messages">
          {messages.length === 0 ? (
            /* â”€â”€ Welcome Screen â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
            <div className="welcome-screen">
              <h1>TÃ´i cÃ³ thá»ƒ giÃºp gÃ¬ cho báº¡n?</h1>
              <p className="welcome-subtitle">
                KhÃ¡m phÃ¡ sáº£n pháº©m hoáº·c Ä‘á»ƒ tÃ´i tÆ° váº¥n laptop phÃ¹
                há»£p vá»›i nhu cáº§u cá»§a báº¡n
              </p>

              {/* Advisor CTA */}
              <button
                className="advisor-start-btn"
                onClick={startAdvisorSurvey}
              >
                ðŸ¤– Báº¯t Ä‘áº§u tÆ° váº¥n laptop ngay
              </button>

              {productsLoading ? (
                <div className="showcase-loading">
                  <div className="showcase-spinner"></div>
                  <p>Äang táº£i sáº£n pháº©m...</p>
                </div>
              ) : featuredProducts.length > 0 ? (
                <div className="showcase-section">
                  <h2 className="showcase-title">
                    ðŸ›ï¸ Sáº£n pháº©m ná»•i báº­t
                  </h2>
                  <div className="showcase-grid">
                    {featuredProducts.map((product) => (
                      <div key={product._id} className="showcase-card">
                        {product.thumbnailUrl && (
                          <img
                            src={product.thumbnailUrl}
                            alt={product.name}
                            className="showcase-thumbnail"
                          />
                        )}
                        <div className="showcase-info">
                          <h3 className="showcase-name">{product.name}</h3>
                          <p className="showcase-price">
                            {formatPrice(product.price)}
                          </p>
                          <p className="showcase-desc">{product.description}</p>
                          <span className="showcase-category">
                            {product.category}
                          </span>
                        </div>
                        <div className="showcase-actions">
                          <a
                            href={product.tiktokVideoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-tiktok"
                          >
                            ðŸ“¹ Watch on TikTok
                          </a>
                          <button
                            className="btn-buy"
                            onClick={() =>
                              setInputValue(`TÃ´i muá»‘n mua ${product.name}`)
                            }
                          >
                            ðŸ›’ Buy Now
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          ) : (
            /* â”€â”€ Messages â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€ */
            <>
              {messages.map((message, msgIdx) => {
                const isLastMessage = msgIdx === messages.length - 1;
                return (
                  <div
                    key={message.id}
                    className={`message ${message.sender === "user" ? "message-user" : "message-bot"}`}
                  >
                    <div className="message-wrapper">
                      <div className="message-avatar">
                        {message.sender === "user" ? getUserInitial() : "ðŸ¤–"}
                      </div>
                      <div className="message-content">
                        <p className="message-text">
                          {renderMarkdown(message.text)}
                        </p>

                        {/* Product recommendation table */}
                        {message.products && message.products.length > 0 && (
                          <div className="recommendation-table-wrapper">
                            <table className="recommendation-table">
                              <thead>
                                <tr>
                                  <th>#</th>
                                  <th>TÃªn laptop</th>
                                  <th>ThÃ´ng sá»‘ chÃ­nh</th>
                                  <th>GiÃ¡</th>
                                  <th>LÃ½ do Ä‘á» xuáº¥t</th>
                                  <th>Xem thÃªm</th>
                                </tr>
                              </thead>
                              <tbody>
                                {message.products.map((product, index) => (
                                  <tr key={product._id}>
                                    <td className="rec-index">{index + 1}</td>
                                    <td className="rec-name">
                                      <div className="rec-name-inner">
                                        {product.thumbnailUrl && (
                                          <img
                                            src={product.thumbnailUrl}
                                            alt={product.name}
                                            className="rec-thumbnail"
                                          />
                                        )}
                                        <span>{product.name}</span>
                                      </div>
                                    </td>
                                    <td className="rec-specs">
                                      {product.specs ? (
                                        product.specs
                                          .split(" â€¢ ")
                                          .map((s, i) => (
                                            <span key={i} className="spec-tag">
                                              {s}
                                            </span>
                                          ))
                                      ) : (
                                        <span className="spec-tag">â€”</span>
                                      )}
                                    </td>
                                    <td className="rec-price">
                                      {formatPrice(product.price)}
                                    </td>
                                    <td className="rec-reason">
                                      {product.reason}
                                    </td>
                                    <td className="rec-actions">
                                      <a
                                        href={product.tiktokVideoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="btn-tiktok"
                                      >
                                        ðŸ“¹ TikTok
                                      </a>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}

                        {/* Choice buttons â€” only on the last bot message */}
                        {message.choices &&
                          message.choices.length > 0 &&
                          isLastMessage &&
                          !isLoading && (
                            <div className="choices-container">
                              {message.multiSelect ? (
                                <>
                                  <div className="choices-grid">
                                    {message.choices.map((c) => (
                                      <button
                                        key={c.value}
                                        className={`choice-btn${pendingMultiSelect.includes(c.value) ? " selected" : ""}${pendingMultiSelect.length >= 2 && !pendingMultiSelect.includes(c.value) ? " disabled" : ""}`}
                                        onClick={() =>
                                          toggleMultiChoice(c.value)
                                        }
                                        disabled={
                                          pendingMultiSelect.length >= 2 &&
                                          !pendingMultiSelect.includes(c.value)
                                        }
                                      >
                                        {c.label}
                                      </button>
                                    ))}
                                  </div>
                                  <button
                                    className="confirm-btn"
                                    onClick={confirmMultiSelect}
                                    disabled={pendingMultiSelect.length === 0}
                                  >
                                    âœ… XÃ¡c nháº­n ({pendingMultiSelect.length}
                                    /2)
                                  </button>
                                </>
                              ) : (
                                <div className="choices-grid">
                                  {message.choices.map((c) => (
                                    <button
                                      key={c.value}
                                      className="choice-btn"
                                      onClick={() => handleChoiceClick(c)}
                                    >
                                      {c.label}
                                    </button>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}
                      </div>
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="message message-bot">
                  <div className="message-wrapper">
                    <div className="message-avatar">ðŸ¤–</div>
                    <div className="message-content">
                      <div className="typing-indicator">
                        <span></span>
                        <span></span>
                        <span></span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input â€” only shown when NOT in active survey flow */}
        {surveyStep === -1 && (
          <div className="chatbox-input-wrapper">
            <div className="chatbox-input">
              <button className="input-icon-btn">+</button>
              <input
                type="text"
                placeholder="Há»i báº¥t ká»³ Ä‘iá»u gÃ¬ vá» laptop..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={handleKeyPress}
                disabled={isLoading}
              />
              <button
                className="send-btn"
                onClick={handleSendMessage}
                disabled={isLoading || !inputValue.trim()}
              >
                âž¤
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Chatbox;
