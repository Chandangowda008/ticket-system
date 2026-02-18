import axios from 'axios';

// Determine API URL based on environment
// In browser: use localhost
// In production: use environment variable or current origin
const getApiUrl = () => {
  // If explicitly set in environment, use it
  if (process.env.REACT_APP_API_URL) {
    return process.env.REACT_APP_API_URL;
  }
  
  // Default to localhost:8000/api (for development)
  return 'http://localhost:8000/api';
};

const API_BASE_URL = getApiUrl();

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Ticket endpoints
export const getTickets = async (filters = {}) => {
  try {
    const params = new URLSearchParams();
    if (filters.category) params.append('category', filters.category);
    if (filters.priority) params.append('priority', filters.priority);
    if (filters.status) params.append('status', filters.status);
    if (filters.search) params.append('search', filters.search);
    
    const response = await api.get(`/tickets/?${params.toString()}`);
    return response.data;
  } catch (error) {
    console.error('Error fetching tickets:', error);
    throw error;
  }
};

export const createTicket = async (ticketData) => {
  try {
    const response = await api.post('/tickets/', ticketData);
    return response.data;
  } catch (error) {
    console.error('Error creating ticket:', error);
    throw error;
  }
};

export const patchTicket = async (ticketId, updates) => {
  try {
    const response = await api.patch(`/tickets/${ticketId}/`, updates);
    return response.data;
  } catch (error) {
    console.error('Error updating ticket:', error);
    throw error;
  }
};

export const classifyDescription = async (description) => {
  try {
    const response = await api.post('/tickets/classify/', { description });
    return response.data;
  } catch (error) {
    console.error('Error classifying ticket:', error);
    // Return empty suggestions on error (graceful fallback)
    return { suggested_category: '', suggested_priority: '' };
  }
};

export const getStats = async () => {
  try {
    const response = await api.get('/tickets/stats/');
    return response.data;
  } catch (error) {
    console.error('Error fetching stats:', error);
    throw error;
  }
};

export default api;
