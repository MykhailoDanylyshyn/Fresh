import axios from 'axios';

export const API_BASE_URL = 'https://localhost:7154/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});