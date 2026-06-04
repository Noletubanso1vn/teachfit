import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axiosInstance from "../api/axios";
import logo from "../img/Logo.jpg";
import "./ComparePage.css";

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  description?: string;
  specs?: string;
  thumbnailUrl?: string;
  tiktokVideoUrl?: string;
  useCases?: string[];
  hashtags?: string[];
}

const SPEC_LABELS = [
  "CPU",
  "GPU",
  "RAM",
  "SSD",
  "Màn hình",
  "Tần số quét",
  "Kích thước",
];

function parseSpecs(specs?: string): Record<string, string> {
  if (!specs) return {};
  const parts = specs.split(" • ").filter(Boolean);
  const result: Record<string, string> = {};
  parts.forEach((val, i) => {
    const label = SPEC_LABELS[i] || `Spec ${i + 1}`;
    result[label] = val;
  });
  return result;
}

function fmt(p: number) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
  }).format(p);
}

// ── Product card in the compare header ───────────────────────
const ProductPanel = ({
  product,
  label,
  isAiWinner,
}: {
  product: Product;
  label: string;
  isAiWinner?: boolean;
}) => (
  <div className="cmp-panel">
    <span className="cmp-panel-label">{label}</span>
    <span
      className={`cmp-ai-winner-tag ${isAiWinner ? "" : "cmp-ai-winner-tag--placeholder"}`}
    >
      🏆 AI đề xuất
    </span>
    <div className="cmp-panel-thumb">
      {product.thumbnailUrl ? (
        <img
          src={product.thumbnailUrl}
          alt={product.name}
          className="cmp-thumb-img"
        />
      ) : (
        <span className="cmp-thumb-icon">💻</span>
      )}
    </div>
    <span className="cmp-panel-cat">{product.category}</span>
    <h2 className="cmp-panel-name">{product.name}</h2>
    <p className="cmp-panel-price">{fmt(product.price)}</p>
  </div>
);

// ── Comparison row ────────────────────────────────────────────
const CmpRow = ({
  label,
  a,
  b,
  highlight,
}: {
  label: string;
  a: string;
  b: string;
  highlight?: "a" | "b" | "none";
}) => (
  <tr className="cmp-row">
    <td className="cmp-cell-label">{label}</td>
    <td className={`cmp-cell ${highlight === "a" ? "cmp-cell--win" : ""}`}>
      {a || <span className="cmp-na">—</span>}
    </td>
    <td className={`cmp-cell ${highlight === "b" ? "cmp-cell--win" : ""}`}>
      {b || <span className="cmp-na">—</span>}
    </td>
  </tr>
);

// ── Determine which product wins on price ─────────────────────
function priceWinner(a: number, b: number): "a" | "b" | "none" {
  if (a < b) return "a";
  if (b < a) return "b";
  return "none";
}

// ════════════════════════════════════════════════════════════
const ComparePage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [productA, setProductA] = useState<Product | null>(null);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [productB, setProductB] = useState<Product | null>(null);
  const [userNeeds, setUserNeeds] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiMessage, setAiMessage] = useState("");
  const [aiWinnerId, setAiWinnerId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load product A + all products list
  useEffect(() => {
    if (!id) return;
    Promise.all([
      axiosInstance.get(`/products/${id}`),
      axiosInstance.get("/products"),
    ])
      .then(([resA, resAll]) => {
        if (resA.data.success) setProductA(resA.data.data);
        if (resAll.data.success) {
          // Exclude product A from selection list
          setAllProducts(resAll.data.data.filter((p: Product) => p._id !== id));
        }
      })
      .finally(() => setLoading(false));
  }, [id]);

  // Load product B when user selects
  useEffect(() => {
    if (!selectedId) {
      setProductB(null);
      setAiMessage("");
      setAiWinnerId(null);
      return;
    }
    axiosInstance.get(`/products/${selectedId}`).then((res) => {
      if (res.data.success) setProductB(res.data.data);
    });
  }, [selectedId]);

  const handleAiCompare = async () => {
    if (!productA || !productB || !userNeeds.trim()) return;
    if (!localStorage.getItem("token")) {
      navigate("/login");
      return;
    }

    setAiLoading(true);
    setAiMessage("");
    setAiWinnerId(null);

    try {
      const res = await axiosInstance.post("/chat/compare-needs", {
        needs: userNeeds.trim(),
        productIds: [productA._id, productB._id],
      });

      const products: Product[] = res.data.products ?? [];
      setAiMessage(res.data.botMessage || "");
      if (products[0]?._id) setAiWinnerId(products[0]._id);
    } catch {
      setAiMessage("Đã xảy ra lỗi khi AI phân tích nhu cầu. Vui lòng thử lại.");
    } finally {
      setAiLoading(false);
    }
  };

  const specsA = parseSpecs(productA?.specs);
  const specsB = parseSpecs(productB?.specs);

  const allSpecKeys = Array.from(
    new Set([...Object.keys(specsA), ...Object.keys(specsB)]),
  );

  return (
    <div className="cmp-page">
      {/* ── Navbar ─────────────────────────────────────────── */}
      <nav className="cmp-nav">
        <div
          className="cmp-nav-brand"
          onClick={() => navigate("/")}
          style={{ cursor: "pointer" }}
        >
          <img src={logo} alt="TECHFIX" className="cmp-nav-logo" />
          <span className="cmp-nav-name">TECHFIX</span>
        </div>
        <div className="cmp-nav-actions">
          {productA && (
            <button
              className="cmp-btn-back"
              onClick={() => navigate(`/products/${productA._id}`)}
            >
              ← Quay lại sản phẩm
            </button>
          )}
          <button className="cmp-btn-chat" onClick={() => navigate("/chat")}>
            🤖 Tư vấn AI
          </button>
        </div>
      </nav>

      {/* ── Hero ───────────────────────────────────────────── */}
      <div className="cmp-hero">
        <h1 className="cmp-hero-title">⚖️ So sánh sản phẩm</h1>
        <p className="cmp-hero-sub">
          Chọn hai laptop để xem sự khác biệt chi tiết
        </p>
      </div>

      {loading ? (
        <div className="cmp-loading">
          <div className="cmp-spinner" />
          <p>Đang tải dữ liệu...</p>
        </div>
      ) : !productA ? (
        <div className="cmp-not-found">
          <span>🔍</span>
          <p>Không tìm thấy sản phẩm gốc.</p>
          <button onClick={() => navigate("/products")}>← Xem tất cả</button>
        </div>
      ) : (
        <>
          {/* ── Product Panels ────────────────────────────── */}
          <div className="cmp-panels">
            {/* Panel A – fixed */}
            <div className="cmp-panel-col">
              <ProductPanel
                product={productA}
                label="Sản phẩm A"
                isAiWinner={aiWinnerId === productA._id}
              />
            </div>

            <div className="cmp-vs">VS</div>

            {/* Panel B – selector */}
            {!productB ? (
              <div className="cmp-panel-col">
                <div className="cmp-panel cmp-panel--select">
                  <span className="cmp-panel-label">Sản phẩm B</span>
                  <div className="cmp-select-icon">🔍</div>
                  <p className="cmp-select-hint">
                    Chọn sản phẩm muốn so sánh bên dưới
                  </p>
                  <select
                    className="cmp-select"
                    value={selectedId}
                    onChange={(e) => setSelectedId(e.target.value)}
                  >
                    <option value="">-- Chọn laptop --</option>
                    {allProducts.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name} — {fmt(p.price)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="cmp-panel-col">
                <ProductPanel
                  product={productB}
                  label="Sản phẩm B"
                  isAiWinner={aiWinnerId === productB._id}
                />
                <button
                  className="cmp-change-btn"
                  onClick={() => {
                    setSelectedId("");
                    setProductB(null);
                    setAiMessage("");
                    setAiWinnerId(null);
                  }}
                >
                  ↩ Đổi sản phẩm
                </button>
              </div>
            )}
          </div>

          {/* ── Selector below panels when B not yet chosen ── */}
          {!productB && allProducts.length > 0 && (
            <div className="cmp-picker-grid">
              {allProducts.map((p) => (
                <div
                  key={p._id}
                  className={`cmp-pick-card ${selectedId === p._id ? "cmp-pick-card--active" : ""}`}
                  onClick={() => setSelectedId(p._id)}
                >
                  <div className="cmp-pick-thumb">
                    {p.thumbnailUrl ? (
                      <img src={p.thumbnailUrl} alt={p.name} />
                    ) : (
                      <span>💻</span>
                    )}
                  </div>
                  <div className="cmp-pick-info">
                    <span className="cmp-pick-name">{p.name}</span>
                    <span className="cmp-pick-price">{fmt(p.price)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* ── Confirm button when card selected but not yet B ── */}
          {selectedId && !productB && (
            <div className="cmp-confirm-row">
              <button
                className="cmp-confirm-btn"
                onClick={() => {
                  const found = allProducts.find((p) => p._id === selectedId);
                  if (found) setProductB(found);
                }}
              >
                ✅ So sánh ngay
              </button>
            </div>
          )}

          {/* ── Comparison Table ──────────────────────────── */}
          {productB && (
            <div className="cmp-table-wrap">
              <h2 className="cmp-table-title">📊 Bảng so sánh chi tiết</h2>
              <table className="cmp-table">
                <thead>
                  <tr>
                    <th className="cmp-th-label">Tiêu chí</th>
                    <th className="cmp-th-prod">
                      <span className="cmp-th-a">A</span> {productA.name}
                    </th>
                    <th className="cmp-th-prod">
                      <span className="cmp-th-b">B</span> {productB.name}
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {/* Price */}
                  <CmpRow
                    label="💰 Giá bán"
                    a={fmt(productA.price)}
                    b={fmt(productB.price)}
                    highlight={priceWinner(productA.price, productB.price)}
                  />

                  {/* Category */}
                  <CmpRow
                    label="🏷️ Danh mục"
                    a={productA.category ?? ""}
                    b={productB.category ?? ""}
                  />

                  {/* Specs */}
                  {allSpecKeys.map((key) => (
                    <CmpRow
                      key={key}
                      label={`🔧 ${key}`}
                      a={specsA[key] ?? ""}
                      b={specsB[key] ?? ""}
                    />
                  ))}

                  {/* Use cases */}
                  <CmpRow
                    label="🎯 Phù hợp với"
                    a={(productA.useCases ?? []).join(", ")}
                    b={(productB.useCases ?? []).join(", ")}
                  />

                  {/* Description */}
                  <CmpRow
                    label="📝 Mô tả"
                    a={productA.description ?? ""}
                    b={productB.description ?? ""}
                  />
                </tbody>
              </table>

              <div className="cmp-ai-needs-box">
                <h3>🧠 AI đề xuất theo nhu cầu của bạn</h3>
                <p>
                  Mô tả ngắn nhu cầu (ví dụ: gaming dưới 30 triệu, ưu tiên pin
                  lâu và màn hình đẹp)
                </p>
                <textarea
                  className="cmp-ai-needs-input"
                  value={userNeeds}
                  onChange={(e) => setUserNeeds(e.target.value)}
                  placeholder="Nhập nhu cầu của bạn..."
                  rows={3}
                />
                <button
                  className="cmp-ai-needs-btn"
                  onClick={handleAiCompare}
                  disabled={aiLoading || !userNeeds.trim()}
                >
                  {aiLoading
                    ? "Đang phân tích nhu cầu..."
                    : "✨ AI chọn sản phẩm phù hợp"}
                </button>

                {aiMessage && (
                  <div className="cmp-ai-result">
                    {aiMessage.split("\n").map((line, idx) => (
                      <p key={`${line}-${idx}`}>{line}</p>
                    ))}
                  </div>
                )}
              </div>

              {/* AI CTA */}
              <div className="cmp-ai-cta">
                <p>Cần tư vấn thêm nhiều lựa chọn khác?</p>
                <button
                  className="cmp-ai-btn"
                  onClick={() => navigate("/chat")}
                >
                  🤖 Để AI tư vấn giúp bạn
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default ComparePage;
