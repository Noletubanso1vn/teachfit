import React, { useEffect, useState } from "react";
import axiosInstance from "../../../api/axios";
import "./DashboardOverview.css";

interface Stats {
  totalUsers: number;
  activeUsers: number;
  totalProducts: number;
  recentLogs: number;
}

/**
 * Dashboard Overview Component
 * Shows admin statistics and quick overview
 */
const DashboardOverview: React.FC = () => {
  const [stats, setStats] = useState<Stats>({
    totalUsers: 0,
    activeUsers: 0,
    totalProducts: 0,
    recentLogs: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch users
      const usersResponse = await axiosInstance.get("/users");
      const users = usersResponse.data || [];

      // Fetch products
      const productsResponse = await axiosInstance.get("/products");
      const products = productsResponse.data.data || [];

      setStats({
        totalUsers: users.length,
        activeUsers: users.filter((u: any) => u.isActive !== false).length,
        totalProducts: products.length,
        recentLogs: 0, // This would come from logs API
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: "Total Users",
      value: stats.totalUsers,
      icon: "👥",
      color: "#3b82f6",
      bgColor: "#eff6ff",
    },
    {
      title: "Active Users",
      value: stats.activeUsers,
      icon: "✅",
      color: "#10b981",
      bgColor: "#d1fae5",
    },
    {
      title: "Total Products",
      value: stats.totalProducts,
      icon: "📦",
      color: "#f59e0b",
      bgColor: "#fef3c7",
    },
    {
      title: "Recent Logs",
      value: stats.recentLogs,
      icon: "📋",
      color: "#8b5cf6",
      bgColor: "#ede9fe",
    },
  ];

  if (loading) {
    return (
      <div className="dashboard-overview">
        <div className="loading">Loading...</div>
      </div>
    );
  }

  return (
    <div className="dashboard-overview">
      <div className="page-header">
        <h1>Dashboard Overview</h1>
        <p>Welcome to your admin dashboard</p>
      </div>

      <div className="stats-grid">
        {statCards.map((card, index) => (
          <div
            key={index}
            className="stat-card"
            style={{ borderLeftColor: card.color }}
          >
            <div
              className="stat-icon"
              style={{ backgroundColor: card.bgColor, color: card.color }}
            >
              {card.icon}
            </div>
            <div className="stat-details">
              <div className="stat-value">{card.value}</div>
              <div className="stat-title">{card.title}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-grid">
          <button className="action-btn">
            <span>👥</span>
            <span>Manage Users</span>
          </button>
          <button className="action-btn">
            <span>📦</span>
            <span>Add Product</span>
          </button>
          <button className="action-btn">
            <span>📊</span>
            <span>View Reports</span>
          </button>
          <button className="action-btn">
            <span>⚙️</span>
            <span>Settings</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default DashboardOverview;
