import axios from 'axios';
import { API_URL } from '../utils/env';

/**
 * withCredentials pairs with the backend's CORS policy (WithOrigins("http://localhost:5173")
 * + AllowCredentials()) — that pairing only works with an exact origin, never a wildcard,
 * so this client must keep talking to a single known API origin, not a configurable list.
 */
export const apiClient = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});
