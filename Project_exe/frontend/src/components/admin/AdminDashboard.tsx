import React, { useState, useEffect } from "react";
import axiosInstance from "../../api/axios";
import "./AdminDashboard.css";

/**
 * Product interface
 */
interface Product {
  _id?: string;
  name: string;
  price: number;
  category: string;
  description: string;
  hashtags: string[];
  tiktokVideoUrl: string;
  thumbnailUrl: string;
  createdAt?: Date;
}

/**
 * Admin Dashboard Component
 * For manual product input (Manual Sync)
 */
const AdminDashboard: React.FC = () => {
  const [formData, setFormData] = useState<Product>({
    name: "",
    price: 0,
    category: "",
    description: "",
    hashtags: [],
    tiktokVideoUrl: "",
    thumbnailUrl: "",
  });

  const [hashtagInput, setHashtagInput] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: "success" | "error";
  }>({ show: false, message: "", type: "success" });

  /**
   * Load existing products on component mount
   */
  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /**
   * Fetch all products from backend
   */
  const fetchProducts = async () => {
    try {
      const response = await axiosInstance.get("/products");
      const data = response.data;
      if (data.success) {
        setProducts(data.data);
      }
    } catch (error) {
      console.error("Error fetching products:", error);
      showNotification("Failed to load products", "error");
    }
  };

  /**
   * Handle form input changes
   */
  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" ? parseFloat(value) || 0 : value,
    }));
  };

  /**
   * Add hashtag to the list
   */
  const handleAddHashtag = () => {
    if (hashtagInput.trim()) {
      setFormData((prev) => ({
        ...prev,
        hashtags: [...prev.hashtags, hashtagInput.trim()],
      }));
      setHashtagInput("");
    }
  };

  /**
   * Remove hashtag from the list
   */
  const handleRemoveHashtag = (index: number) => {
    setFormData((prev) => ({
      ...prev,
      hashtags: prev.hashtags.filter((_, i) => i !== index),
    }));
  };

  /**
   * Show notification message
   */
  const showNotification = (message: string, type: "success" | "error") => {
    setNotification({ show: true, message, type });
    setTimeout(() => {
      setNotification({ show: false, message: "", type: "success" });
    }, 3000);
  };

  /**
   * Submit form to create new product
   */
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    if (!formData.name || !formData.price || !formData.tiktokVideoUrl) {
      showNotification("Please fill in all required fields!", "error");
      return;
    }

    setIsLoading(true);

    try {
      // Call backend API with axios (JWT token automatically attached)
      const response = await axiosInstance.post("/products", formData);
      const data = response.data;

      if (data.success) {
        showNotification("Product created successfully! 🎉", "success");

        // Reset form
        setFormData({
          name: "",
          price: 0,
          category: "",
          description: "",
          hashtags: [],
          tiktokVideoUrl: "",
          thumbnailUrl: "",
        });

        // Refresh product list
        fetchProducts();
      } else {
        showNotification(data.message || "Failed to create product", "error");
      }
    } catch (err: unknown) {
      console.error("Error creating product:", err);
      const error = err as {
        response?: { data?: { message?: string }; status?: number };
      };

      let errorMessage = "Error creating product. Please try again.";

      // Handle specific error cases
      if (error.response?.status === 401) {
        errorMessage = "Your session has expired. Please log in again.";
      } else if (error.response?.status === 403) {
        errorMessage = "You don't have permission to create products.";
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      showNotification(errorMessage, "error");
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Format price to VND currency
   */
  const formatPrice = (price: number): string => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(price);
  };

  return (
    <div className="admin-dashboard">
      {/* Notification */}
      {notification.show && (
        <div className={`notification notification-${notification.type}`}>
          {notification.message}
        </div>
      )}

      <div className="dashboard-container">
        {/* Left Panel - Form */}
        <div className="dashboard-form-panel">
          <div className="panel-header">
            <h1>⚙️ Admin Dashboard</h1>
            <p>Manual Sync - Add products from TikTok videos</p>
          </div>

          <form onSubmit={handleSubmit} className="product-form">
            {/* Product Name */}
            <div className="form-group">
              <label htmlFor="name">
                Product Name <span className="required">*</span>
              </label>
              <input
                type="text"
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="e.g., Gaming Laptop ASUS ROG"
                required
              />
            </div>

            {/* Price */}
            <div className="form-group">
              <label htmlFor="price">
                Price (VND) <span className="required">*</span>
              </label>
              <input
                type="number"
                id="price"
                name="price"
                value={formData.price || ""}
                onChange={handleInputChange}
                placeholder="e.g., 20000000"
                required
              />
            </div>

            {/* Category */}
            <div className="form-group">
              <label htmlFor="category">Category</label>
              <select
                id="category"
                name="category"
                value={formData.category}
                onChange={handleInputChange}
              >
                <option value="">Select category</option>
                <option value="gaming">Gaming</option>
                <option value="laptop">Laptop</option>
                <option value="lipstick">Lipstick</option>
                <option value="skincare">Skincare</option>
                <option value="phone">Phone</option>
                <option value="fashion">Fashion</option>
                <option value="shoes">Shoes</option>
                <option value="watch">Watch</option>
                <option value="headphone">Headphone</option>
                <option value="camera">Camera</option>
              </select>
            </div>

            {/* Description */}
            <div className="form-group">
              <label htmlFor="description">Description</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Product description..."
                rows={4}
              />
            </div>

            {/* Hashtags */}
            <div className="form-group">
              <label htmlFor="hashtags">Hashtags</label>
              <div className="hashtag-input-group">
                <input
                  type="text"
                  value={hashtagInput}
                  onChange={(e) => setHashtagInput(e.target.value)}
                  placeholder="Add hashtag"
                  onKeyPress={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddHashtag();
                    }
                  }}
                />
                <button
                  type="button"
                  onClick={handleAddHashtag}
                  className="btn-add-tag"
                >
                  Add
                </button>
              </div>
              <div className="hashtag-list">
                {formData.hashtags.map((tag, index) => (
                  <span key={index} className="hashtag-item">
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveHashtag(index)}
                      className="btn-remove-tag"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* TikTok Video URL */}
            <div className="form-group">
              <label htmlFor="tiktokVideoUrl">
                TikTok Video URL <span className="required">*</span>
              </label>
              <input
                type="url"
                id="tiktokVideoUrl"
                name="tiktokVideoUrl"
                value={formData.tiktokVideoUrl}
                onChange={handleInputChange}
                placeholder="https://www.tiktok.com/@username/video/..."
                required
              />
            </div>

            {/* Thumbnail URL */}
            <div className="form-group">
              <label htmlFor="thumbnailUrl">Thumbnail URL</label>
              <input
                type="url"
                id="thumbnailUrl"
                name="thumbnailUrl"
                value={formData.thumbnailUrl}
                onChange={handleInputChange}
                placeholder="https://example.com/image.jpg"
              />
            </div>

            {/* Submit Button */}
            <button type="submit" className="btn-submit" disabled={isLoading}>
              {isLoading ? "⏳ Creating..." : "✨ Create Product"}
            </button>
          </form>
        </div>

        {/* Right Panel - Product List */}
        <div className="dashboard-list-panel">
          <div className="panel-header">
            <h2>📦 Products ({products.length})</h2>
          </div>

          <div className="product-list">
            {products.length === 0 ? (
              <div className="empty-state">
                <p>No products yet. Add your first product!</p>
              </div>
            ) : (
              products.map((product) => (
                <div key={product._id} className="product-item">
                  {product.thumbnailUrl && (
                    <img
                      src={product.thumbnailUrl}
                      alt={product.name}
                      className="product-item-thumbnail"
                    />
                  )}
                  <div className="product-item-info">
                    <h3>{product.name}</h3>
                    <p className="price">{formatPrice(product.price)}</p>
                    <span className="category-badge">{product.category}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
