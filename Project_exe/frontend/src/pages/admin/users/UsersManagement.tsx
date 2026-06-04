import React, { useEffect, useState } from "react";
import axiosInstance from "../../../api/axios";
import "./UsersManagement.css";

interface User {
  _id: string;
  username: string;
  email: string;
  role: string;
  createdAt: string;
  isActive?: boolean;
}

/**
 * Users Management Component
 * CRUD operations for user management
 */
const UsersManagement: React.FC = () => {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [setShowAddModal] = useState(false);
  const [entriesPerPage, setEntriesPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const response = await axiosInstance.get("/users");
      setUsers(response.data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId: string) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await axiosInstance.delete(`/users/${userId}`);
        fetchUsers();
      } catch (error) {
        alert("Error deleting user");
      }
    }
  };

  const handleEditUser = (userId: string) => {
    // TODO: Implement edit functionality
    console.log("Edit user:", userId);
  };

  const exportToCSV = () => {
    const headers = ["Username", "Email", "Role", "Status", "Created At"];
    const data = filteredUsers.map((user) => [
      user.username,
      user.email,
      user.role,
      user.isActive !== false ? "Active" : "Inactive",
      new Date(user.createdAt).toLocaleDateString(),
    ]);

    const csvContent = [
      headers.join(","),
      ...data.map((row) => row.join(",")),
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "users.csv";
    a.click();
  };

  // Filter users based on search
  const filteredUsers = users.filter(
    (user) =>
      user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.role.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Pagination
  const totalPages = Math.ceil(filteredUsers.length / entriesPerPage);
  const startIndex = (currentPage - 1) * entriesPerPage;
  const paginatedUsers = filteredUsers.slice(
    startIndex,
    startIndex + entriesPerPage,
  );

  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.isActive !== false).length;
  const draftUsers = users.filter((u) => u.isActive === false).length;

  if (loading) {
    return <div className="loading">Loading users...</div>;
  }

  return (
    <div className="users-management">
      {/* Page Header */}
      <div className="page-header">
        <div className="header-left">
          <h1>Users</h1>
          <div className="breadcrumb">
            <span>Overview</span>
            <span className="separator">→</span>
            <span className="current">Users</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="stats-cards">
        <div className="stat-card">
          <div className="stat-label">Total Users</div>
          <div className="stat-value">{totalUsers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Active Total Users</div>
          <div className="stat-value">{activeUsers}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total Draft Users</div>
          <div className="stat-value">{draftUsers}</div>
        </div>
      </div>

      {/* Users List Section */}
      <div className="users-list-section">
        <h2>Users List</h2>

        {/* Controls */}
        <div className="table-controls">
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

          <div className="right-controls">
            <div className="search-box">
              <input
                type="text"
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <span className="search-icon">🔍</span>
            </div>
            <button className="export-btn" onClick={exportToCSV}>
              📥 Export CSV
            </button>
            <button
              className="add-user-btn"
              onClick={() => setShowAddModal(true)}
            >
              ➕ Add User
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="table-wrapper">
          <table className="users-table">
            <thead>
              <tr>
                <th>USER INFORMATION</th>
                <th>ROLE</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {paginatedUsers.map((user) => {
                const initial = user.username.charAt(0).toUpperCase();
                const avatarColors = [
                  "#3b82f6",
                  "#10b981",
                  "#f59e0b",
                  "#8b5cf6",
                  "#ef4444",
                ];
                const colorIndex =
                  user.username.charCodeAt(0) % avatarColors.length;
                const avatarColor = avatarColors[colorIndex];

                return (
                  <tr key={user._id}>
                    <td>
                      <div className="user-info-cell">
                        <div
                          className="user-avatar"
                          style={{ backgroundColor: avatarColor }}
                        >
                          {initial}
                        </div>
                        <div className="user-details">
                          <div className="user-name">{user.username}</div>
                          <div className="user-email">{user.email}</div>
                          <div className="user-date">
                            Thêm:{" "}
                            {new Date(user.createdAt).toLocaleDateString(
                              "vi-VN",
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="role-badge">{user.role}</span>
                    </td>
                    <td>
                      <span
                        className={`status-badge ${user.isActive !== false ? "active" : "inactive"}`}
                      >
                        {user.isActive !== false
                          ? "🟢 Hoạt động"
                          : "⚪ Inactive"}
                      </span>
                    </td>
                    <td>
                      <div className="action-buttons">
                        <button
                          className="action-icon delete"
                          onClick={() => handleDeleteUser(user._id)}
                          title="Delete"
                        >
                          🗑️
                        </button>
                        <button
                          className="action-icon edit"
                          onClick={() => handleEditUser(user._id)}
                          title="Edit"
                        >
                          ✏️
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="pagination">
          <div className="pagination-info">
            Showing {startIndex + 1} to{" "}
            {Math.min(startIndex + entriesPerPage, filteredUsers.length)} of{" "}
            {filteredUsers.length} entries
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
    </div>
  );
};

export default UsersManagement;
