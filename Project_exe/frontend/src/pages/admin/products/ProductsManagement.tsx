import React, { useEffect, useState } from "react";
import axiosInstance from "../../../api/axios";
import "./ProductsManagement.css";

interface Product {
  _id: string;
  name: string;
  price: number;
  category: string;
  description: string;
  hashtags: string[];
  useCases: string[];
  tiktokVideoUrl: string;
  thumbnailUrl: string;
  specs: string;
  createdAt: string;
}

/**
 * Products Management Component
 * CRUD operations for product management
 */
const ProductsManagement: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [selectedUseCases, setSelectedUseCases] = useState<string[]>([]);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [imagePreview, setImagePreview] = useState<string>("");
  const [formData, setFormData] = useState({
    name: "",
    price: 0,
    category: "",
    description: "",
    hashtags: "",
    tiktokVideoUrl: "",
    thumbnailUrl: "",
  });
  // Spec dropdowns state
  const [specCpu, setSpecCpu] = useState("");
  const [specGpu, setSpecGpu] = useState("");
  const [specRam, setSpecRam] = useState("");
  const [specSsd, setSpecSsd] = useState("");
  const [specDisplay, setSpecDisplay] = useState("");
  const [specHz, setSpecHz] = useState("");
  const [specScreen, setSpecScreen] = useState("");

  // Category management
  const [managedCategories, setManagedCategories] = useState<string[]>([]);
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatValue, setNewCatValue] = useState("");

  // Assemble spec parts into a single string
  const buildSpecsString = (): string => {
    const parts = [
      specCpu,
      specGpu,
      specRam ? `RAM ${specRam}` : "",
      specSsd ? `SSD ${specSsd}` : "",
      specDisplay,
      specHz,
      specScreen,
    ].filter(Boolean);
    return parts.join(" • ");
  };

  // Parse existing specs string back into individual dropdowns
  const parseSpecsString = (specs: string) => {
    if (!specs) return;
    const parts = specs.split(" • ");
    for (const part of parts) {
      if (/Intel Core i[3579]|AMD Ryzen [579]|Apple M[123]/.test(part))
        setSpecCpu(part);
      else if (/RTX|GTX|Radeon|Iris Xe|Intel Arc/.test(part)) setSpecGpu(part);
      else if (/^RAM \d+(GB)$/.test(part)) setSpecRam(part.replace("RAM ", ""));
      else if (/^SSD \d+(GB|TB)$/.test(part))
        setSpecSsd(part.replace("SSD ", ""));
      else if (/OLED|IPS|Mini-LED|TN/.test(part)) setSpecDisplay(part);
      else if (/\d+Hz/.test(part)) setSpecHz(part);
      else if (/^\d+(\.[0-9]+)?"$/.test(part)) setSpecScreen(part);
    }
  };

  const resetSpecFields = () => {
    setSpecCpu("");
    setSpecGpu("");
    setSpecRam("");
    setSpecSsd("");
    setSpecDisplay("");
    setSpecHz("");
    setSpecScreen("");
    setSelectedUseCases([]);
    setShowNewCatInput(false);
    setNewCatValue("");
  };

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const res = await axiosInstance.get("/categories");
      if (res.data.success) {
        setManagedCategories(
          res.data.data.map((c: { _id: string; name: string }) => c.name),
        );
      }
    } catch {
      /* non-critical */
    }
  };

  const addNewCategory = async () => {
    const trimmed = newCatValue.trim();
    if (!trimmed) return;
    try {
      await axiosInstance.post("/categories", { name: trimmed });
      await fetchCategories();
    } catch {
      if (!managedCategories.includes(trimmed)) {
        setManagedCategories((prev) => [...prev, trimmed]);
      }
    }
    setFormData((prev) => ({ ...prev, category: trimmed }));
    setShowNewCatInput(false);
    setNewCatValue("");
  };

  const fetchProducts = async () => {
    try {
      const response = await axiosInstance.get("/products");
      setProducts(response.data.data || []);
    } catch (error) {
      console.error("Error fetching products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteProduct = async (productId: string) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await axiosInstance.delete(`/products/${productId}`);
        fetchProducts();
      } catch {
        alert("Error deleting product");
      }
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      price: product.price,
      category: product.category,
      description: product.description,
      hashtags: product.hashtags.join(", "),
      tiktokVideoUrl: product.tiktokVideoUrl,
      thumbnailUrl: product.thumbnailUrl,
    });
    setImagePreview(product.thumbnailUrl || "");
    resetSpecFields();
    if (product.specs) parseSpecsString(product.specs);
    setSelectedUseCases(product.useCases || []);
    setShowEditModal(true);
  };

  const handleAddProduct = () => {
    setFormData({
      name: "",
      price: 0,
      category: "",
      description: "",
      hashtags: "",
      tiktokVideoUrl: "",
      thumbnailUrl: "",
    });
    setImagePreview("");
    resetSpecFields();
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setShowEditModal(false);
    setEditingProduct(null);
    setImagePreview("");
    resetSpecFields();
    setFormData({
      name: "",
      price: 0,
      category: "",
      description: "",
      hashtags: "",
      tiktokVideoUrl: "",
      thumbnailUrl: "",
    });
    // Reset file input
    const fileInput = document.getElementById("thumbnail") as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: name === "price" ? parseFloat(value) || 0 : value,
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        alert("Please select an image file");
        return;
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("Image size should be less than 5MB");
        return;
      }

      // Convert to base64
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setImagePreview(base64String);
        setFormData((prev) => ({
          ...prev,
          thumbnailUrl: base64String,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveImage = () => {
    setImagePreview("");
    setFormData((prev) => ({
      ...prev,
      thumbnailUrl: "",
    }));
    // Reset file input to allow selecting new image
    const fileInput = document.getElementById("thumbnail") as HTMLInputElement;
    if (fileInput) {
      fileInput.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate required fields
    if (!formData.name || !formData.tiktokVideoUrl || formData.price <= 0) {
      alert("Please fill in all required fields");
      return;
    }

    const productData = {
      ...formData,
      hashtags: formData.hashtags
        .split(",")
        .map((tag) => tag.trim())
        .filter((tag) => tag),
      useCases: selectedUseCases,
      specs: buildSpecsString(),
    };

    try {
      if (showEditModal && editingProduct) {
        await axiosInstance.put(`/products/${editingProduct._id}`, productData);
        alert("Product updated successfully");
      } else {
        await axiosInstance.post("/products", productData);
        alert("Product added successfully");
      }
      handleCloseModal();
      fetchProducts();
    } catch (error) {
      const err = error as { response?: { data?: { message?: string } } };
      alert(err.response?.data?.message || "Error saving product");
    }
  };

  // Filter products
  const filteredProducts = products.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.category.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  // Get unique categories
  const categories = ["all", ...new Set(products.map((p) => p.category))];

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const paginatedProducts = filteredProducts.slice(
    startIndex,
    startIndex + entriesPerPage,
  );

  if (loading) {
    return <div className="loading">Loading products...</div>;
  }

  return (
    <div className="products-management">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-left">
          <h1>Products</h1>
          <div className="breadcrumb">
            <span>Overview</span>
            <span className="separator">→</span>
            <span className="current">Products</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-label">Total Products</div>
          <div className="stat-value">{products.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Categories</div>
          <div className="stat-value">
            {new Set(products.map((p) => p.category)).size}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Value</div>
          <div className="stat-value">
            ${products.reduce((sum, p) => sum + p.price, 0).toFixed(2)}
          </div>
        </div>
      </div>

      {/* Products List Section */}
      <div className="products-list-section">
        <h2>Products List</h2>

        {/* Controls */}
        <div className="table-controls">
          <div className="left-controls">
            <div className="entries-control">
              <span>Show</span>
              <select
                value={entriesPerPage}
                onChange={(e) => setEntriesPerPage(Number(e.target.value))}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span>entries</span>
            </div>
            <div className="category-filter">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
              >
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "all" ? "All Categories" : cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="right-controls">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search products..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <span className="search-icon">🔍</span>
            </div>
            <button className="add-product-btn" onClick={handleAddProduct}>
              ➕ Add Product
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>PRODUCT</th>
                <th>CATEGORY</th>
                <th>PRICE</th>
                <th>HASHTAGS</th>
                <th>CREATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {paginatedProducts.map((product) => (
                <tr key={product._id}>
                  <td>
                    <div className="product-info-cell">
                      <div className="product-thumbnail">
                        {product.thumbnailUrl ? (
                          <img src={product.thumbnailUrl} alt={product.name} />
                        ) : (
                          <div className="placeholder-thumbnail">📦</div>
                        )}
                      </div>
                      <div className="product-details">
                        <div className="product-name">{product.name}</div>
                        <div className="product-description">
                          {product.description.substring(0, 50)}...
                        </div>
                      </div>
                    </div>
                  </td>
                  <td>
                    <span className="category-badge">{product.category}</span>
                  </td>
                  <td>
                    <span className="price-text">${product.price}</span>
                  </td>
                  <td>
                    <div className="hashtags-cell">
                      {product.hashtags.slice(0, 2).map((tag, idx) => (
                        <span key={idx} className="hashtag">
                          #{tag}
                        </span>
                      ))}
                      {product.hashtags.length > 2 && (
                        <span className="hashtag-more">
                          +{product.hashtags.length - 2}
                        </span>
                      )}
                    </div>
                  </td>
                  <td>
                    <span className="date-text">
                      {new Date(product.createdAt).toLocaleDateString()}
                    </span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="action-icon delete"
                        onClick={() => handleDeleteProduct(product._id)}
                        title="Delete"
                      >
                        🗑️
                      </button>
                      <button
                        className="action-icon edit"
                        onClick={() => handleEditProduct(product)}
                        title="Edit"
                      >
                        ✏️
                      </button>
                      <button
                        className="action-icon view"
                        onClick={() =>
                          window.open(product.tiktokVideoUrl, "_blank")
                        }
                        title="View Video"
                      >
                        🎥
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination">
          <div className="pagination-info">
            Showing {startIndex + 1} to{" "}
            {Math.min(startIndex + entriesPerPage, filteredProducts.length)} of{" "}
            {filteredProducts.length} entries
          </div>
          <div className="pagination-controls">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
            >
              ‹
            </button>
            {[...Array(totalPages)].map((_, i) => (
              <button
                key={i + 1}
                className={currentPage === i + 1 ? "active" : ""}
                onClick={() => setCurrentPage(i + 1)}
              >
                {i + 1}
              </button>
            ))}
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Add/Edit Product Modal */}
      {(showAddModal || showEditModal) && (
        <div className="modal-overlay" onClick={handleCloseModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{showEditModal ? "Edit Product" : "Add New Product"}</h2>
              <button className="close-btn" onClick={handleCloseModal}>
                ✕
              </button>
            </div>
            <form onSubmit={handleSubmit} className="product-form">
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
                  required
                  placeholder="Enter product name"
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="price">
                    Price ($) <span className="required">*</span>
                  </label>
                  <input
                    type="number"
                    id="price"
                    name="price"
                    value={formData.price}
                    onChange={handleInputChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                  />
                </div>

                <div className="form-group">
                  <label>Danh mục</label>
                  <div className="category-select-wrapper">
                    <select
                      value={showNewCatInput ? "__new__" : formData.category}
                      onChange={(e) => {
                        if (e.target.value === "__new__") {
                          setShowNewCatInput(true);
                          setNewCatValue("");
                        } else {
                          setShowNewCatInput(false);
                          setFormData((prev) => ({
                            ...prev,
                            category: e.target.value,
                          }));
                        }
                      }}
                      className="category-select"
                    >
                      <option value="">-- Chọn danh mục --</option>
                      {managedCategories.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                      <option value="__new__">➕ Thêm danh mục mới...</option>
                    </select>
                    {showNewCatInput && (
                      <div className="new-category-row">
                        <input
                          type="text"
                          value={newCatValue}
                          onChange={(e) => setNewCatValue(e.target.value)}
                          placeholder="Nhập tên danh mục mới..."
                          className="new-category-input-field"
                          autoFocus
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              addNewCategory();
                            }
                          }}
                        />
                        <button
                          type="button"
                          className="btn-add-cat"
                          onClick={addNewCategory}
                        >
                          Thêm
                        </button>
                        <button
                          type="button"
                          className="btn-cancel-cat"
                          onClick={() => {
                            setShowNewCatInput(false);
                            setNewCatValue("");
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleInputChange}
                  rows={4}
                  placeholder="Enter product description"
                />
              </div>

              {/* ── Mục đích sử dụng ── */}
              <div className="form-group">
                <label className="specs-label">
                  🎯 Mục đích sử dụng{" "}
                  <span className="specs-preview">
                    {selectedUseCases.length > 0
                      ? selectedUseCases.join(", ")
                      : "Chưa chọn"}
                  </span>
                </label>
                <div className="use-cases-grid">
                  {[
                    { value: "gaming", label: "🎮 Gaming" },
                    { value: "văn phòng", label: "💼 Văn phòng" },
                    { value: "học tập", label: "📚 Học tập" },
                    { value: "lập trình", label: "💻 Lập trình / IT" },
                    { value: "thiết kế", label: "🎨 Thiết kế" },
                    { value: "đồ họa", label: "🖼️ Đồ họa" },
                    { value: "mỏng nhẹ", label: "🪶 Mỏng nhẹ" },
                    { value: "pin lâu", label: "🔋 Pin lâu" },
                    { value: "oled", label: "✨ OLED" },
                    { value: "ips", label: "🖥️ IPS" },
                    { value: "ultrabook", label: "⚡ Ultrabook" },
                  ].map(({ value, label }) => (
                    <label key={value} className="use-case-checkbox">
                      <input
                        type="checkbox"
                        checked={selectedUseCases.includes(value)}
                        onChange={(e) => {
                          setSelectedUseCases((prev) =>
                            e.target.checked
                              ? [...prev, value]
                              : prev.filter((v) => v !== value),
                          );
                        }}
                      />
                      <span>{label}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* ── Thông số cấu hình ── */}
              <div className="form-group specs-builder">
                <div className="specs-header">
                  <label className="specs-label">🖥️ Thông số cấu hình</label>
                  {buildSpecsString() ? (
                    <div className="specs-chips-preview">
                      {buildSpecsString()
                        .split(" • ")
                        .map((s, i) => (
                          <span key={i} className="spec-chip">
                            {s}
                          </span>
                        ))}
                    </div>
                  ) : (
                    <span className="specs-empty-hint">
                      Chưa chọn thông số nào
                    </span>
                  )}
                </div>
                <div className="specs-grid">
                  <div className="spec-field">
                    <span className="spec-field-label">⚙️ CPU</span>
                    <select
                      value={specCpu}
                      onChange={(e) => setSpecCpu(e.target.value)}
                    >
                      <option value="">-- Chọn --</option>
                      <optgroup label="Intel">
                        <option>Intel Core i3</option>
                        <option>Intel Core i5</option>
                        <option>Intel Core i7</option>
                        <option>Intel Core i9</option>
                      </optgroup>
                      <optgroup label="AMD">
                        <option>AMD Ryzen 5</option>
                        <option>AMD Ryzen 7</option>
                        <option>AMD Ryzen 9</option>
                      </optgroup>
                      <optgroup label="Apple">
                        <option>Apple M1</option>
                        <option>Apple M2</option>
                        <option>Apple M2 Pro</option>
                        <option>Apple M2 Max</option>
                        <option>Apple M3</option>
                        <option>Apple M3 Pro</option>
                        <option>Apple M3 Max</option>
                      </optgroup>
                    </select>
                  </div>

                  <div className="spec-field">
                    <span className="spec-field-label">
                      🎮 Card đồ họa (GPU)
                    </span>
                    <select
                      value={specGpu}
                      onChange={(e) => setSpecGpu(e.target.value)}
                    >
                      <option value="">-- Chọn --</option>
                      <option>Intel Iris Xe</option>
                      <option>Intel Arc</option>
                      <optgroup label="NVIDIA GTX">
                        <option>GTX 1650</option>
                        <option>GTX 1660</option>
                      </optgroup>
                      <optgroup label="NVIDIA RTX 30-series">
                        <option>RTX 3050</option>
                        <option>RTX 3060</option>
                        <option>RTX 3070</option>
                        <option>RTX 3080</option>
                      </optgroup>
                      <optgroup label="NVIDIA RTX 40-series">
                        <option>RTX 4050</option>
                        <option>RTX 4060</option>
                        <option>RTX 4070</option>
                        <option>RTX 4080</option>
                        <option>RTX 4090</option>
                      </optgroup>
                      <optgroup label="AMD">
                        <option>AMD Radeon RX</option>
                      </optgroup>
                    </select>
                  </div>

                  <div className="spec-field">
                    <span className="spec-field-label">💾 RAM</span>
                    <select
                      value={specRam}
                      onChange={(e) => setSpecRam(e.target.value)}
                    >
                      <option value="">-- Chọn --</option>
                      <option value="8GB">8 GB</option>
                      <option value="16GB">16 GB</option>
                      <option value="32GB">32 GB</option>
                      <option value="64GB">64 GB</option>
                    </select>
                  </div>

                  <div className="spec-field">
                    <span className="spec-field-label">💿 Ổ cứng (SSD)</span>
                    <select
                      value={specSsd}
                      onChange={(e) => setSpecSsd(e.target.value)}
                    >
                      <option value="">-- Chọn --</option>
                      <option value="256GB">256 GB</option>
                      <option value="512GB">512 GB</option>
                      <option value="1TB">1 TB</option>
                      <option value="2TB">2 TB</option>
                    </select>
                  </div>

                  <div className="spec-field">
                    <span className="spec-field-label">🖥️ Loại màn hình</span>
                    <select
                      value={specDisplay}
                      onChange={(e) => setSpecDisplay(e.target.value)}
                    >
                      <option value="">-- Chọn --</option>
                      <option>IPS</option>
                      <option>OLED</option>
                      <option>Mini-LED</option>
                      <option>TN</option>
                    </select>
                  </div>

                  <div className="spec-field">
                    <span className="spec-field-label">⚡ Tần số quét</span>
                    <select
                      value={specHz}
                      onChange={(e) => setSpecHz(e.target.value)}
                    >
                      <option value="">-- Chọn --</option>
                      <option value="60Hz">60 Hz</option>
                      <option value="120Hz">120 Hz</option>
                      <option value="144Hz">144 Hz</option>
                      <option value="165Hz">165 Hz</option>
                      <option value="240Hz">240 Hz</option>
                    </select>
                  </div>

                  <div className="spec-field">
                    <span className="spec-field-label">
                      📐 Kích thước màn hình
                    </span>
                    <select
                      value={specScreen}
                      onChange={(e) => setSpecScreen(e.target.value)}
                    >
                      <option value="">-- Chọn --</option>
                      <option value='13.3"'>13.3"</option>
                      <option value='14"'>14"</option>
                      <option value='15.6"'>15.6"</option>
                      <option value='16"'>16"</option>
                      <option value='17.3"'>17.3"</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="hashtags">Hashtags (comma separated)</label>
                <input
                  type="text"
                  id="hashtags"
                  name="hashtags"
                  value={formData.hashtags}
                  onChange={handleInputChange}
                  placeholder="e.g., fashion, trending, sale"
                />
              </div>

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
                  required
                  placeholder="https://www.tiktok.com/..."
                />
              </div>

              <div className="form-group">
                <label>Thumbnail Image</label>
                <div className="image-upload-container">
                  {imagePreview ? (
                    <div className="image-preview-wrapper">
                      <img
                        src={imagePreview}
                        alt="Product thumbnail"
                        className="image-preview"
                      />
                      <button
                        type="button"
                        className="remove-image-btn"
                        onClick={handleRemoveImage}
                        title="Remove image"
                      >
                        ✕
                      </button>
                    </div>
                  ) : (
                    <div className="image-upload-placeholder">
                      <input
                        type="file"
                        id="thumbnail"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="file-input"
                      />
                      <label htmlFor="thumbnail" className="upload-label">
                        <div className="upload-icon">📷</div>
                        <div className="upload-text">Click to upload image</div>
                        <div className="upload-hint">
                          PNG, JPG, GIF up to 5MB
                        </div>
                      </label>
                    </div>
                  )}
                </div>
              </div>

              <div className="form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={handleCloseModal}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  {showEditModal ? "Update Product" : "Add Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsManagement;
