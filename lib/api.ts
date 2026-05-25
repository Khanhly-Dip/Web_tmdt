const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface ApiResponse<T> {
  data?: T;
  error?: string;
  status?: number;
}

// Module-level token management
function getStoredToken(): string | null {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('auth_token');
  }
  return null;
}

function setStoredToken(token: string) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('auth_token', token);
  }
}

function clearStoredToken() {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
  }
}

// Track refresh state to prevent multiple simultaneous refreshes
let isRefreshing = false;
let refreshSubscribers: Array<(token: string) => void> = [];

function subscribeTokenRefresh(callback: (token: string) => void) {
  refreshSubscribers.push(callback);
}

function onRefreshComplete(newToken: string) {
  refreshSubscribers.forEach(callback => callback(newToken));
  refreshSubscribers = [];
}

async function handle401AndRefresh(baseURL: string, originalFetch: () => Promise<Response>): Promise<Response> {
  if (isRefreshing) {
    return new Promise((resolve) => {
      subscribeTokenRefresh(() => {
        resolve(originalFetch());
      });
    });
  }

  isRefreshing = true;
  
  try {
    const currentToken = getStoredToken();
    if (!currentToken) {
      throw new Error('No token available');
    }

    const refreshResponse = await fetch(`${baseURL}/api/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${currentToken}`,
      },
    });

    if (!refreshResponse.ok) {
      clearStoredToken();
      if (typeof window !== 'undefined') {
        window.location.href = '/auth/login';
      }
      throw new Error('Token refresh failed');
    }

    const refreshData = await refreshResponse.json();
    const newToken = refreshData.access_token;
    
    setStoredToken(newToken);
    onRefreshComplete(newToken);
    
    return originalFetch();
  } finally {
    isRefreshing = false;
  }
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string = API_BASE_URL) {
    this.baseURL = baseURL;
    this.loadToken();
  }

  private loadToken() {
    this.token = getStoredToken();
  }

  setToken(token: string) {
    this.token = token;
    setStoredToken(token);
  }

  getToken(): string | null {
    this.loadToken();
    return this.token;
  }

  clearToken() {
    this.token = null;
    clearStoredToken();
  }

  private getHeaders(): Record<string, string> {
    this.loadToken();
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    if (this.token) {
      headers['Authorization'] = `Bearer ${this.token}`;
    }

    return headers;
  }

  async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    try {
      const url = `${this.baseURL}${endpoint}`;
      
      const fetchWithAuth = async () => {
        return fetch(url, {
          ...options,
          headers: {
            ...this.getHeaders(),
            ...options.headers,
          },
        });
      };

      let response = await fetchWithAuth();

      // Handle 401 with token refresh for authenticated endpoints
      if (response.status === 401 && endpoint.startsWith('/api/')) {
        response = await handle401AndRefresh(this.baseURL, fetchWithAuth);
      }

      let data: any = null;
      try {
        data = await response.json();
      } catch (e) {
        // Ignore JSON parse errors for non-JSON responses
      }

      if (!response.ok) {
        return {
          error: data.detail || data.message || 'An error occurred',
          status: response.status,
        };
      }

      return { data: data as T };
    } catch (error) {
      return {
        error: error instanceof Error ? error.message : 'An error occurred',
      };
    }
  }

  async get<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'GET' });
  }

  async post<T>(
    endpoint: string,
    body?: unknown
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'POST',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async put<T>(
    endpoint: string,
    body?: unknown
  ): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, {
      method: 'PUT',
      body: body ? JSON.stringify(body) : undefined,
    });
  }

  async delete<T>(endpoint: string): Promise<ApiResponse<T>> {
    return this.request<T>(endpoint, { method: 'DELETE' });
  }
}

// Auth API
export const authAPI = {
  register: (data: {
    email: string;
    password: string;
    full_name: string;
    phone?: string;
    address?: string;
  }) => {
    const client = new ApiClient();
    return client.post('/api/auth/register', data);
  },

  login: (data: { email: string; password: string }) => {
    const client = new ApiClient();
    return client.post('/api/auth/login', data);
  },

  getMe: (token: string) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.get('/api/auth/me');
  },

  updateProfile: (token: string, data: unknown) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.put('/api/auth/me', data);
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('auth_token');
      localStorage.removeItem('user');
    }
  },
};

// Products API
export const productsAPI = {
  getCategories: () => {
    const client = new ApiClient();
    return client.get('/api/categories');
  },

  getProducts: (params?: {
    category_id?: string | number;
    collection_id?: number;
    search?: string;
    skip?: number;
    limit?: number;
  }) => {
    const client = new ApiClient();
    const query = new URLSearchParams();
    if (params?.category_id) query.append('category_id', params.category_id.toString());
    if (params?.collection_id) query.append('collection_id', params.collection_id.toString());
    if (params?.search) query.append('search', params.search);
    if (params?.skip) query.append('skip', params.skip.toString());
    if (params?.limit) query.append('limit', params.limit.toString());

    const endpoint = `/api/products${query.toString() ? `?${query.toString()}` : ''}`;
    return client.get(endpoint);
  },

  getTrendingProducts: (params?: { skip?: number; limit?: number }) => {
    const client = new ApiClient();
    const query = new URLSearchParams();
    if (params?.skip) query.append('skip', params.skip.toString());
    if (params?.limit) query.append('limit', params.limit.toString());

    const endpoint = `/api/products/trending${query.toString() ? `?${query.toString()}` : ''}`;
    return client.get(endpoint);
  },

  getProduct: (id: string | number) => {
    const client = new ApiClient();
    return client.get(`/api/products/${id}`);
  },
};

// Cart API
export const cartAPI = {
  getCart: (token: string) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.get('/api/cart');
  },

  addToCart: (token: string, data: { product_id: string | number; quantity: number }) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.post('/api/cart', data);
  },

  updateItem: (token: string, productId: string | number, data: { quantity: number }) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.put(`/api/cart/${productId}`, data);
  },

  removeItem: (token: string, productId: string | number) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.delete(`/api/cart/${productId}`);
  },

  clearCart: (token: string) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.delete('/api/cart');
  },
};

// Orders API
export const ordersAPI = {
  createOrder: (token: string, data: { address_id?: number; shipping_address?: string }) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.post('/api/orders', data);
  },

  getOrders: (token: string, params?: { skip?: number; limit?: number }) => {
    const client = new ApiClient();
    client.setToken(token);
    const query = new URLSearchParams();
    if (params?.skip) query.append('skip', params.skip.toString());
    if (params?.limit) query.append('limit', params.limit.toString());

    const endpoint = `/api/orders${query.toString() ? `?${query.toString()}` : ''}`;
    return client.get(endpoint);
  },

  getOrder: (token: string, orderId: string | number) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.get(`/api/orders/${orderId}`);
  },

  cancelOrder: (token: string, orderId: string | number) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.post(`/api/orders/${orderId}/cancel`, {});
  },
};

// Addresses API
export const addressesAPI = {
  getAddresses: (token: string) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.get('/api/addresses');
  },

  createAddress: (token: string, data: {
    fullName: string;
    phoneNumber: string;
    city: string;
    tower: string;
    villages: string;
    is_default?: boolean;
  }) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.post('/api/addresses', data);
  },

  updateAddress: (token: string, addressId: number, data: unknown) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.put(`/api/addresses/${addressId}`, data);
  },

  deleteAddress: (token: string, addressId: number) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.delete(`/api/addresses/${addressId}`);
  },

  setDefaultAddress: (token: string, addressId: number) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.put(`/api/addresses/${addressId}/default`, {});
  },
};

// Payments API
export const paymentsAPI = {
  getPaymentUrl: (
    token: string,
    orderId: string | number,
    data: { payment_method: string; amount: number }
  ) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.post(`/api/payments/orders/${orderId}/payment-url`, data);
  },

  getPaymentStatus: (token: string, orderId: string | number) => {
    const client = new ApiClient();
    client.setToken(token);
    return client.get(`/api/payments/orders/${orderId}`);
  },
};

// Export singleton instance for shared state across requests
export const apiClient = new ApiClient();

// Recommendations API
export const recommendationsAPI = {
  getFrequentlyBoughtTogether: (productId: string, limit: number = 4) => {
    const client = new ApiClient();
    return client.get(`/api/recommendations/frequently-bought-together/${productId}?limit=${limit}`);
  },

  getSameCategory: (productId: string, limit: number = 4) => {
    const client = new ApiClient();
    return client.get(`/api/recommendations/same-category/${productId}?limit=${limit}`);
  },

  getTrending: (days: number = 30, limit: number = 5) => {
    const client = new ApiClient();
    return client.get(`/api/recommendations/trending?days=${days}&limit=${limit}`);
  },

  getPersonalized: (userId: string, limit: number = 5) => {
    const client = new ApiClient();
    return client.get(`/api/recommendations/personalized?user_id=${encodeURIComponent(userId)}&limit=${limit}`);
  },
};
