// src/api.js
// One helper for every call to the backend, so we don't repeat fetch() code.
// - adds the backend address in front of the path
// - sends JSON
// - adds the login token if we have one
// - throws an Error with the server's message if something went wrong
import { API_BASE_URL } from './config';

export async function apiFetch(path, options = {}) {
  const token = localStorage.getItem('honda-token');

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
  });

  const data = await response.json().catch(() => ({})); // empty object if no JSON came back
  if (!response.ok) {
    throw new Error(data.message || 'Something went wrong. Please try again.');
  }
  return data;
}
