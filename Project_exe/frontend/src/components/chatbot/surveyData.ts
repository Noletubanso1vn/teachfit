// ─────────────────────────────────────────────────────────────
// Shared survey data — dùng chung cho ChatbotPopup & ChatPage
// ─────────────────────────────────────────────────────────────

export interface Product {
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

export interface Message {
  id: string;
  text: string;
  sender: "user" | "bot";
  products?: Product[];
  choices?: Choice[];
  multiSelect?: boolean;
  isAuthGate?: boolean;
}

export interface Choice {
  value: number;
  label: string;
}

export interface SurveyQuestion {
  text: string;
  choices: Choice[];
  multiSelect?: boolean;
}

export const SURVEY_QUESTIONS: SurveyQuestion[] = [
  {
    text: "Bạn định dùng laptop chủ yếu để làm gì?",
    choices: [
      { value: 1, label: "📚 Học tập / Văn phòng" },
      { value: 2, label: "💻 Lập trình / IT" },
      { value: 3, label: "🎨 Thiết kế / Chỉnh ảnh-video" },
      { value: 4, label: "🎮 Chơi game" },
      { value: 5, label: "📱 Nhiều mục đích khác nhau" },
    ],
  },
  {
    text: "Ngân sách bạn dự định cho laptop là bao nhiêu?",
    choices: [
      { value: 1, label: "💵 Dưới 10 triệu" },
      { value: 2, label: "💰 10 – 15 triệu" },
      { value: 3, label: "💳 15 – 20 triệu" },
      { value: 4, label: "💎 20 – 30 triệu" },
      { value: 5, label: "👑 Trên 30 triệu" },
    ],
  },
  {
    text: "Bạn muốn laptop phục vụ trong bao lâu?",
    choices: [
      { value: 1, label: "⏱️ Khoảng 1 – 2 năm" },
      { value: 2, label: "📅 Khoảng 3 – 4 năm" },
      { value: 3, label: "♾️ Càng lâu càng tốt" },
    ],
  },
  {
    text: "Bạn ưu tiên điều gì nhất?\n(Chọn tối đa 2)",
    multiSelect: true,
    choices: [
      { value: 1, label: "⚡ Hiệu năng mạnh" },
      { value: 2, label: "🔋 Pin lâu" },
      { value: 3, label: "🪶 Nhẹ, dễ mang đi" },
      { value: 4, label: "🖥️ Màn hình đẹp" },
      { value: 5, label: "💲 Giá hợp lý" },
    ],
  },
];

export const POST_SURVEY_CHOICES: Choice[] = [
  { value: 1, label: "🔍 So sánh các laptop này" },
  { value: 2, label: "🏆 Laptop phù hợp nhất" },
  { value: 3, label: "💰 Laptop giá rẻ nhất" },
  { value: 4, label: "🔄 Làm lại từ đầu" },
];
