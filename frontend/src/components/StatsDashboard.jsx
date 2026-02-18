import React, { useState, useEffect } from 'react';
import { getStats } from '../services/api';
import './StatsDashboard.css';

const StatsDashboard = ({ refreshTrigger }) => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getStats();
      setStats(data);
    } catch (err) {
      setError('Failed to load statistics');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, [refreshTrigger]);

  if (loading) {
    return <div className="stats-container loading">Loading statistics...</div>;
  }

  if (error) {
    return <div className="stats-container error">{error}</div>;
  }

  if (!stats) {
    return null;
  }

  return (
    <div className="stats-container">
      <h2>Dashboard Statistics</h2>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Total Tickets</div>
          <div className="stat-value">{stats.total_tickets}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Open Tickets</div>
          <div className="stat-value">{stats.open_tickets}</div>
        </div>

        <div className="stat-card">
          <div className="stat-label">Avg Tickets/Day</div>
          <div className="stat-value">{stats.avg_tickets_per_day?.toFixed(2)}</div>
        </div>
      </div>

      <div className="breakdown-grid">
        <div className="breakdown-card">
          <h3>Priority Breakdown</h3>
          <div className="breakdown-list">
            {stats.priority_breakdown &&
              Object.entries(stats.priority_breakdown).map(([priority, count]) => (
                <div key={priority} className="breakdown-item">
                  <span className="priority-label">{priority}</span>
                  <span className="count">{count}</span>
                </div>
              ))}
          </div>
        </div>

        <div className="breakdown-card">
          <h3>Category Breakdown</h3>
          <div className="breakdown-list">
            {stats.category_breakdown &&
              Object.entries(stats.category_breakdown).map(([category, count]) => (
                <div key={category} className="breakdown-item">
                  <span className="category-label">{category}</span>
                  <span className="count">{count}</span>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatsDashboard;
