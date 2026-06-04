import React, { useEffect, useState, useCallback } from "react";
import axiosInstance from "../../../api/axios";
import "./CategoryManagement.css";

interface Category {
  _id: string;
  name: string;
  createdAt: string;
}

const CategoryManagement: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Modal state
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<"add" | "edit">("add");
  const [editingCat, setEditingCat] = useState<Category | null>(null);
  const [modalName, setModalName] = useState("");
  const [modalError, setModalError] = useState("");
  const [modalLoading, setModalLoading] = useState(false);

  // Delete confirm
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fetchCategories = useCallback(async () => {
    setLoading(true);
    try {
      const res = await axiosInstance.get("/categories");
      if (res.data.success) setCategories(res.data.data);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const openAddModal = () => {
    setModalMode("add");
    setModalName("");
    setModalError("");
    setEditingCat(null);
    setShowModal(true);
  };

  const openEditModal = (cat: Category) => {
    setModalMode("edit");
    setModalName(cat.name);
    setModalError("");
    setEditingCat(cat);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setModalName("");
    setModalError("");
    setEditingCat(null);
    setModalLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = modalName.trim();
    if (!trimmed) {
      setModalError("Tên danh mục không được để trống");
      return;
    }
    setModalLoading(true);
    setModalError("");
    try {
      if (modalMode === "add") {
        const res = await axiosInstance.post("/categories", { name: trimmed });
        if (!res.data.success) {
          setModalError(res.data.message || "Thêm thất bại");
          return;
        }
      } else if (editingCat) {
        const res = await axiosInstance.put(`/categories/${editingCat._id}`, {
          name: trimmed,
        });
        if (!res.data.success) {
          setModalError(res.data.message || "Cập nhật thất bại");
          return;
        }
      }
      closeModal();
      fetchCategories();
    } catch {
      setModalError("Lỗi kết nối. Vui lòng thử lại.");
    } finally {
      setModalLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await axiosInstance.delete(`/categories/${id}`);
      setDeletingId(null);
      fetchCategories();
    } catch {
      /* ignore */
    }
  };

  // Filter + paginate
  const filtered = categories.filter((c) =>
    c.name.toLowerCase().includes(searchTerm.toLowerCase()),
  );
  const totalPages = Math.ceil(filtered.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const paginated = filtered.slice(startIndex, startIndex + entriesPerPage);

  if (loading) {
    return <div className="loading">Loading categories...</div>;
  }

  return (
    <div className="products-management">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-left">
          <h1>Categories</h1>
          <div className="breadcrumb">
            <span>Overview</span>
            <span className="separator">→</span>
            <span className="current">Categories</span>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-label">Total Categories</div>
          <div className="stat-value">{categories.length}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active</div>
          <div className="stat-value">{categories.length}</div>
        </div>
      </div>

      {/* List Section */}
      <div className="products-list-section">
        <h2>Categories List</h2>

        {/* Controls */}
        <div className="table-controls">
          <div className="left-controls">
            <div className="entries-control">
              <span>Show</span>
              <select
                value={entriesPerPage}
                onChange={(e) => {
                  setEntriesPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
              >
                <option value={10}>10</option>
                <option value={25}>25</option>
                <option value={50}>50</option>
              </select>
              <span>entries</span>
            </div>
          </div>
          <div className="right-controls">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search categories..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
              />
              <span className="search-icon">🔍</span>
            </div>
            <button className="add-product-btn" onClick={openAddModal}>
              ➕ Add Category
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table className="products-table">
            <thead>
              <tr>
                <th>CATEGORY NAME</th>
                <th>CREATED</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {paginated.length === 0 ? (
                <tr>
                  <td
                    colSpan={3}
                    style={{
                      textAlign: "center",
                      color: "#9ca3af",
                      padding: "40px",
                    }}
                  >
                    {searchTerm
                      ? "Không tìm thấy danh mục."
                      : "Chưa có danh mục nào."}
                  </td>
                </tr>
              ) : (
                paginated.map((cat) =>
                  deletingId === cat._id ? (
                    <tr key={cat._id}>
                      <td colSpan={3}>
                        <div className="cat-delete-confirm-inline">
                          <span>
                            Xóa danh mục <strong>&quot;{cat.name}&quot;</strong>
                            ?
                          </span>
                          <button
                            className="btn-submit cat-confirm-del-btn"
                            onClick={() => handleDelete(cat._id)}
                          >
                            Xóa
                          </button>
                          <button
                            className="btn-cancel"
                            onClick={() => setDeletingId(null)}
                          >
                            Hủy
                          </button>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    <tr key={cat._id}>
                      <td>
                        <div className="cat-name-cell">
                          <span className="cat-dot-icon">🏷️</span>
                          <span className="product-name">{cat.name}</span>
                        </div>
                      </td>
                      <td>
                        <span className="date-text">
                          {new Date(cat.createdAt).toLocaleDateString("vi-VN")}
                        </span>
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button
                            className="action-icon delete"
                            onClick={() => setDeletingId(cat._id)}
                            title="Xóa"
                          >
                            🗑️
                          </button>
                          <button
                            className="action-icon edit"
                            onClick={() => openEditModal(cat)}
                            title="Chỉnh sửa"
                          >
                            ✏️
                          </button>
                        </div>
                      </td>
                    </tr>
                  ),
                )
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination">
          <div className="pagination-info">
            Showing {filtered.length === 0 ? 0 : startIndex + 1} to{" "}
            {Math.min(startIndex + entriesPerPage, filtered.length)} of{" "}
            {filtered.length} entries
          </div>
          <div className="pagination-controls">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
            >
              ‹
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={currentPage === page ? "active" : ""}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button
              disabled={currentPage === totalPages || totalPages === 0}
              onClick={() => setCurrentPage((p) => p + 1)}
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>
                {modalMode === "add"
                  ? "➕ Thêm danh mục"
                  : "✏️ Chỉnh sửa danh mục"}
              </h2>
              <button className="close-btn" onClick={closeModal}>
                ×
              </button>
            </div>
            <form className="product-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="cat-name">
                  Tên danh mục <span className="required">*</span>
                </label>
                <input
                  id="cat-name"
                  type="text"
                  placeholder="Nhập tên danh mục..."
                  value={modalName}
                  onChange={(e) => {
                    setModalName(e.target.value);
                    setModalError("");
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Escape") closeModal();
                  }}
                  autoFocus
                  maxLength={100}
                />
                {modalError && (
                  <p style={{ color: "#ef4444", fontSize: 13, marginTop: 6 }}>
                    {modalError}
                  </p>
                )}
              </div>
              <div className="form-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={closeModal}
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="btn-submit"
                  disabled={modalLoading}
                >
                  {modalLoading
                    ? "Đang lưu..."
                    : modalMode === "add"
                      ? "Thêm danh mục"
                      : "Lưu thay đổi"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CategoryManagement;
