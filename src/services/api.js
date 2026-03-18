const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

const getHeaders = () => {
  const token = localStorage.getItem('accessToken');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
  };
};

const handleResponse = async (response) => {
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong');
  }
  return data;
};

export const api = {
  // Auth
  login: (credentials) => fetch(`${BASE_URL}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials),
  }).then(handleResponse),

  register: (user) => fetch(`${BASE_URL}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(user),
  }).then(handleResponse),

  getMe: () => fetch(`${BASE_URL}/auth/me`, {
    headers: getHeaders(),
  }).then(handleResponse),

  // Expenses
  getExpenses: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/expenses?${query}`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  addExpense: (expense) => fetch(`${BASE_URL}/expenses`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(expense),
  }).then(handleResponse),

  updateExpense: (id, expense) => fetch(`${BASE_URL}/expenses/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(expense),
  }).then(handleResponse),

  deleteExpense: (id) => fetch(`${BASE_URL}/expenses/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  }).then(handleResponse),

  // Income
  getIncome: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return fetch(`${BASE_URL}/income?${query}`, {
      headers: getHeaders(),
    }).then(handleResponse);
  },

  addIncome: (income) => fetch(`${BASE_URL}/income`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(income),
  }).then(handleResponse),

  updateIncome: (id, income) => fetch(`${BASE_URL}/income/${id}`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(income),
  }).then(handleResponse),

  deleteIncome: (id) => fetch(`${BASE_URL}/income/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  }).then(handleResponse),

  // Budgets
  getBudget: () => fetch(`${BASE_URL}/budget`, {
    headers: getHeaders(),
  }).then(handleResponse),

  updateBudget: (budget) => fetch(`${BASE_URL}/budget`, {
    method: 'PUT',
    headers: getHeaders(),
    body: JSON.stringify(budget),
  }).then(handleResponse),

  // Recurring
  getRecurring: () => fetch(`${BASE_URL}/recurring`, {
    headers: getHeaders(),
  }).then(handleResponse),

  addRecurring: (recurring) => fetch(`${BASE_URL}/recurring`, {
    method: 'POST',
    headers: getHeaders(),
    body: JSON.stringify(recurring),
  }).then(handleResponse),

  deleteRecurring: (id) => fetch(`${BASE_URL}/recurring/${id}`, {
    method: 'DELETE',
    headers: getHeaders(),
  }).then(handleResponse),
};
