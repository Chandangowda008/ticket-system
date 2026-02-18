import React, { useState } from 'react';
import { classifyDescription, createTicket } from '../services/api';
import './TicketForm.css';

const TicketForm = ({ onTicketCreated }) => {
  const [description, setDescription] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleClassify = async () => {
    if (!description.trim()) {
      setError('Please enter a description to classify');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      const result = await classifyDescription(description);
      if (result.suggested_category) {
        setCategory(result.suggested_category);
      }
      if (result.suggested_priority) {
        setPriority(result.suggested_priority);
      }
      if (result.suggested_category || result.suggested_priority) {
        setSuccess('Classification complete! You can override the suggestions.');
      }
    } catch (err) {
      setError('Failed to classify ticket');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!title.trim() || !description.trim() || !category || !priority) {
      setError('All fields are required');
      return;
    }

    setLoading(true);

    try {
      const newTicket = await createTicket({
        title,
        description,
        category,
        priority,
        status: 'open',
      });

      setSuccess('Ticket created successfully!');
      setTitle('');
      setDescription('');
      setCategory('');
      setPriority('');

      if (onTicketCreated) {
        onTicketCreated(newTicket);
      }

      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError('Failed to create ticket. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ticket-form-container">
      <h2>Create New Ticket</h2>
      <form onSubmit={handleSubmit} className="ticket-form">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input
            id="title"
            type="text"
            placeholder="Briefly describe the issue"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description *</label>
          <textarea
            id="description"
            placeholder="Provide detailed information about your issue..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={loading}
            rows="5"
          />
        </div>

        <button
          type="button"
          onClick={handleClassify}
          disabled={loading || !description.trim()}
          className="btn btn-secondary"
        >
          {loading ? 'Classifying...' : 'AI Classify'}
        </button>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="category">Category *</label>
            <select
              id="category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              disabled={loading}
            >
              <option value="">-- Select Category --</option>
              <option value="billing">Billing</option>
              <option value="technical">Technical</option>
              <option value="account">Account</option>
              <option value="general">General</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="priority">Priority *</label>
            <select
              id="priority"
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              disabled={loading}
            >
              <option value="">-- Select Priority --</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="btn btn-primary"
        >
          {loading ? 'Creating...' : 'Create Ticket'}
        </button>
      </form>
    </div>
  );
};

export default TicketForm;
