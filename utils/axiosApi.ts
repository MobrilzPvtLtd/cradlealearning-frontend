// lib/authApi.ts
import axios, { AxiosInstance, AxiosRequestConfig, AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import Cookies from 'universal-cookie';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

// console.log('API_BASE_URL:', API_BASE_URL)
const api: AxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interface for our queue items
interface QueueItem {
  resolve: (value?: unknown) => void;
  reject: (reason?: any) => void;
}

let isRefreshing: boolean = false;
let failedQueue: QueueItem[] = [];
const cookies = new Cookies();

// Function to process the failed queue - either retry or reject based on refresh success
const processQueue = (
  error: AxiosError | null,
  token: string | null = null
): void => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });

  failedQueue = [];
};

// Add a custom property to the AxiosRequestConfig type
declare module "axios" {
  interface AxiosRequestConfig {
    _retry?: boolean;
  }
}

// List of endpoints that should not trigger token refresh on 401
const noRefreshEndpoints = [
  "/auth/login",
  "/auth/register",
  "/auth/refresh",
  "/auth/password-reset/request",
  "/auth/password-reset"
];

// Request interceptor to add access token
api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const authToken = cookies.get('authToken');
    if (authToken) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${authToken}`;
    }
    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response: AxiosResponse): AxiosResponse => {
    return response;
  },
  async (error: AxiosError): Promise<unknown> => {
    if (!error.config) {
      return Promise.reject(error);
    }

    const originalRequest: AxiosRequestConfig = error.config;
    const requestUrl = originalRequest.url || "";

    // Check if the current request URL is in the noRefreshEndpoints list
    const isAuthEndpoint = noRefreshEndpoints.some((endpoint) =>
      requestUrl.includes(endpoint)
    );

    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !isAuthEndpoint
    ) {
      // Mark this request as retried to prevent infinite loops
      originalRequest._retry = true;

      // If we're not already refreshing the token
      if (!isRefreshing) {
        isRefreshing = true;
        try {
          const refreshToken = cookies.get('refreshToken');
          if (!refreshToken) {
            throw new Error("No refresh token found.");
          }
          // Send refresh token in body, as per backend expectation
          const refreshResponse = await api.post(
            '/auth/refresh',
            { refreshToken }
          );

          // Update tokens in cookies
          const { accessToken, user } = refreshResponse.data;
          cookies.set('authToken', accessToken, {
            path: '/',
            maxAge: 24 * 60 * 60, // 24 hours for access token
            sameSite: 'strict',
          });
          cookies.set('refreshToken', refreshToken, {
            path: '/',
            maxAge: 7 * 24 * 60 * 60, // 7 days for refresh token
            sameSite: 'strict',
          });
          cookies.set('user', JSON.stringify(user), {
            path: '/',
            maxAge: 7 * 24 * 60 * 60,
            sameSite: 'strict',
          });

          processQueue(null, accessToken);
          isRefreshing = false;

          // Retry the original request with the new token
          originalRequest.headers = {
            ...originalRequest.headers,
            Authorization: `Bearer ${accessToken}`,
          };
          return api(originalRequest);
        } catch (refreshError) {
          processQueue(refreshError as AxiosError);
          isRefreshing = false;

          console.error("Token refresh failed", refreshError);
          // Check if refresh error is 401 or 403, then redirect to login
          const status = (refreshError as AxiosError)?.response?.status;
          if (status === 401 || status === 403) {
            cookies.remove('authToken', { path: '/' });
            cookies.remove('refreshToken', { path: '/' });
            cookies.remove('user', { path: '/' });
            sessionStorage.clear();
            setTimeout(() => {
              if (typeof window !== 'undefined') {
                window.location.href = '/login';
              }
            }, 100);
          }
          return Promise.reject(refreshError);
        }
      } else {
        // If we're already refreshing, add this request to the queue
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (token && typeof token === "string") {
              originalRequest.headers = {
                ...originalRequest.headers,
                Authorization: `Bearer ${token}`,
              };
            }
            return api(originalRequest);
          })
          .catch((err: unknown) => {
            return Promise.reject(err);
          });
      }
    }

    // For other errors or auth endpoints with 401, just reject the promise
    return Promise.reject(error);
  }
);

export default api;