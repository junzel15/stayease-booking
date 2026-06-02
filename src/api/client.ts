import axios, { AxiosInstance } from 'axios';

/**
 * Mock API base. In a real build this would be configured per environment.
 * The properties module short-circuits actual network calls and returns
 * local mock data with a small simulated delay.
 */
export const API_BASE_URL = 'https://api.stayease.example.com/v1';

export const apiClient: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

apiClient.interceptors.request.use((config) => {
  // In real use this is where we'd attach auth tokens from the auth slice.
  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Centralised error normalisation point.
    return Promise.reject(error);
  },
);

export const delay = (ms: number): Promise<void> =>
  new Promise((resolve) => setTimeout(resolve, ms));
