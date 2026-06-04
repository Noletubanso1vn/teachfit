import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axiosInstance from "../api/axios";
import logo from "../img/Logo.jpg";
import "./LandingPage.css";
import "./CartPage.css";

interface CartItem {
  _id: string;
  name: string;
  price: number;
  thumbnailUrl?: string;
  tiktokVideoUrl?: string;
  quantity: number;
}

const CART_KEY = "teckfit_cart";

const CartPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [items, setItems] = useState<CartItem[]>([]);

  useEffect(() => {
    const current: CartItem[] = JSON.parse(
      localStorage.getItem(CART_KEY) || "[]",
    );
    setItems(current);
  }, []);

  const persistItems = (nextItems: CartItem[]) => {
    setItems(nextItems);
    localStorage.setItem(CART_KEY, JSON.stringify(nextItems));
  };

  const increaseQty = (id: string) => {
    const next = items.map((item) =>
      item._id === id ? { ...item, quantity: item.quantity + 1 } : item,
    );
    persistItems(next);
  };

  const decreaseQty = (id: string) => {
    const next = items
      .map((item) =>
        item._id === id
          ? { ...item, quantity: Math.max(1, item.quantity - 1) }
          : item,
      )
      .filter((item) => item.quantity > 0);
    persistItems(next);
  };

  const removeItem = (id: string) => {
    persistItems(items.filter((item) => item._id !== id));
  };

  const clearCart = () => {
    persistItems([]);
  };

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items],
  );

  const fmt = (price: number) =>
    new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);

  return (
    <div className="cart-page">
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
            <a href="/cart" className="landing-nav-link active">
              Cart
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

      <div className="cart-hero">
        <h1 className="cart-title">🧺 Giỏ hàng của bạn</h1>
        <p className="cart-sub">
          Quản lý sản phẩm và số lượng trước khi đặt mua
        </p>
      </div>

      {items.length === 0 ? (
        <div className="cart-empty">
          <span className="cart-empty-icon">🛒</span>
          <h2>Giỏ hàng đang trống</h2>
          <p>Thêm sản phẩm từ trang danh sách để bắt đầu mua sắm.</p>
          <button className="cart-go-btn" onClick={() => navigate("/products")}>
            ← Xem sản phẩm
          </button>
        </div>
      ) : (
        <div className="cart-content">
          <div className="cart-list">
            {items.map((item) => (
              <div key={item._id} className="cart-item">
                <div
                  className="cart-thumb"
                  onClick={() => navigate(`/products/${item._id}`)}
                >
                  {item.thumbnailUrl ? (
                    <img src={item.thumbnailUrl} alt={item.name} />
                  ) : (
                    <span>💻</span>
                  )}
                </div>

                <div className="cart-item-info">
                  <h3 onClick={() => navigate(`/products/${item._id}`)}>
                    {item.name}
                  </h3>
                  <p>{fmt(item.price)}</p>
                </div>

                <div className="cart-qty">
                  <button onClick={() => decreaseQty(item._id)}>-</button>
                  <span>{item.quantity}</span>
                  <button onClick={() => increaseQty(item._id)}>+</button>
                </div>

                <div className="cart-line-total">
                  {fmt(item.price * item.quantity)}
                </div>

                <div className="cart-item-actions">
                  {item.tiktokVideoUrl ? (
                    <a
                      className="cart-tiktok"
                      href={item.tiktokVideoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        axiosInstance
                          .post(`/products/${item._id}/tiktok-click`)
                          .catch(() => {})
                      }
                    >
                      TikTok
                    </a>
                  ) : (
                    <button
                      className="cart-tiktok cart-tiktok-disabled"
                      disabled
                    >
                      TikTok
                    </button>
                  )}

                  <button
                    className="cart-remove"
                    onClick={() => removeItem(item._id)}
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <h3>Tóm tắt đơn hàng</h3>
            <div className="cart-row">
              <span>Tổng sản phẩm</span>
              <strong>
                {items.reduce((sum, item) => sum + item.quantity, 0)}
              </strong>
            </div>
            <div className="cart-row cart-row-total">
              <span>Tạm tính</span>
              <strong>{fmt(subtotal)}</strong>
            </div>

            <button className="cart-checkout" onClick={() => navigate("/chat")}>
              🤖 Nhờ AI tư vấn đơn hàng
            </button>
            <button className="cart-clear" onClick={clearCart}>
              Xóa toàn bộ giỏ hàng
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default CartPage;
