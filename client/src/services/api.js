import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const getAccounts = () => api.get('/accounts');
export const addMoney = (data) => api.post('/add-money', data);
export const pay = (data) => api.post('/pay', data);
export const getTransactions = () => api.get('/transactions');
export const updateTransaction = (id, data) => api.put(`/update-transaction/${id}`, data);
export const deleteTransaction = (id) => api.delete(`/delete-transaction/${id}`);

export default api;

