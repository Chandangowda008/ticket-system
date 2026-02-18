import React, { useState, useEffect, useCallback } from 'react';
import { getTickets, patchTicket } from '../services/api';
import './TicketList.css';

const TicketList = ({ refreshTrigger }) => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [updating, setUpdating] = useState(null);

  const fetchTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const filters = {};
      if (category) filters.category = category;
      if (priority) filters.priority = priority;
      if (status) filters.status = status;
      if (search) filters.search = search;

      const response = await getTickets(filters);
      setTickets(Array.isArray(response) ? response : response.results || []);
    } catch (err) {
      setError('Failed to load tickets');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [category, priority, status, search]);

  useEffect(() => {
    fetchTickets();
  }, [category, priority, status, search, refreshTrigger, fetchTickets]);

  const handleStatusChange = async (ticketId, newStatus) => {
    setUpdating(ticketId);
    try {
      const updated = await patchTicket(ticketId, { status: newStatus });
      setTickets(tickets.map((t) => (t.id === ticketId ? updated : t)));
    } catch (err) {
      setError('Failed to update ticket status');
      console.error(err);
    } finally {
      setUpdating(null);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'critical':
        return '#d32f2f';
      case 'high':
        return '#f57c00';
      case 'medium':
        return '#fbc02d';
      case 'low':
        return '#388e3c';
      default:
        return '#666';
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return '#1976d2';
      case 'in_progress':
        return '#f57c00';
      case 'resolved':
        return '#388e3c';
      case 'closed':
        return '#666';
      default:
        return '#999';
    }
  };

  return (
    <div className="ticket-list-container">
      <h2>Support Tickets</h2>

      <div className="filters">
        <input
          type="text"
          placeholder="Search by title or description..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="search-input"
        />

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="filter-select"
        >
          <option value="">All Categories</option>
          <option value="billing">Billing</option>
          <option value="technical">Technical</option>
          <option value="account">Account</option>
          <option value="general">General</option>
        </select>

        <select
          value={priority}
          onChange={(e) => setPriority(e.target.value)}
          className="filter-select"
        >
          <option value="">All Priorities</option>
          <option value="low">Low</option>
          <option value="medium">Medium</option>
          <option value="high">High</option>
          <option value="critical">Critical</option>
        </select>

        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="filter-select"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="in_progress">In Progress</option>
          <option value="resolved">Resolved</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <div className="loading">Loading tickets...</div>
      ) : tickets.length === 0 ? (
        <div className="no-tickets">No tickets found</div>
      ) : (
        <div className="tickets-table">
          <table>
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Created</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((ticket) => (
                <tr key={ticket.id} className="ticket-row">
                  <td className="title-cell">
                    <div className="ticket-title">{ticket.title}</div>
                    <div className="ticket-description">{ticket.description.substring(0, 100)}...</div>
                  </td>
                  <td>{ticket.category}</td>
                  <td>
                    <span
                      className="priority-badge"
                      style={{ backgroundColor: getPriorityColor(ticket.priority) }}
                    >
                      {ticket.priority}
                    </span>
                  </td>
                  <td>
                    <select
                      value={ticket.status}
                      onChange={(e) => handleStatusChange(ticket.id, e.target.value)}
                      disabled={updating === ticket.id}
                      className="status-select"
                      style={{ borderColor: getStatusColor(ticket.status) }}
                    >
                      <option value="open">Open</option>
                      <option value="in_progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>
                  </td>
                  <td className="date-cell">
                    {new Date(ticket.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default TicketList;
