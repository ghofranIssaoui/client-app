const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export interface ApiResponse<T = any> {
  message?: string;
  data?: T;
  error?: string;
  token?: string;
  user?: any;
}

class ApiClient {
  private baseURL: string;
  private token: string | null = null;

  constructor(baseURL: string) {
    this.baseURL = baseURL;
    
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('auth_token');
      console.log('API Client initialized, token found:', !!this.token);
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const url = `${this.baseURL}${endpoint}`;
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };

    // Add any additional headers from options
    if (options.headers) {
      if (options.headers instanceof Headers) {
        options.headers.forEach((value, key) => {
          headers[key] = value;
        });
      } else if (Array.isArray(options.headers)) {
        options.headers.forEach(([key, value]) => {
          headers[key] = value;
        });
      } else if (typeof options.headers === 'object') {
        Object.assign(headers, options.headers);
      }
    }

    if (this.token) {
      headers.Authorization = `Bearer ${this.token}`;
      console.log('Adding auth header for:', endpoint);
    } else {
      console.log('No auth token available for:', endpoint);
    }

    try {
      console.log('API Request:', {
        method: options.method || 'GET',
        url,
        headers,
        body: options.body
      })
      
      const response = await fetch(url, {
        ...options,
        headers,
      });

      let data;
      try {
        data = await response.json();
      } catch (jsonError) {
        // If response is not JSON, create a basic error object
        data = { message: response.statusText || 'Unknown error' };
      }

      console.log('API Response:', {
        status: response.status,
        statusText: response.statusText,
        data
      })

      if (!response.ok) {
        // Handle specific authentication errors
        if (response.status === 401) {
          if (data.message === 'Access token required') {
            throw new Error('Please log in to create a client');
          } else if (data.message === 'Invalid token' || data.message === 'Token expired') {
            throw new Error('Your session has expired. Please log in again');
          }
        }
        
        // Handle validation errors (400 status)
        if (response.status === 400) {
          if (data.errors && Array.isArray(data.errors)) {
            // Extract specific validation errors
            const errorMessages = data.errors.map((err: any) => err.msg || err.message).join(', ');
            throw new Error(errorMessages || data.message || 'Validation failed');
          } else if (data.message) {
            throw new Error(data.message);
          }
        }
        
        // Handle other errors
        throw new Error(data.message || `HTTP error! status: ${response.status}`);
      }

      return data;
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('auth_token', token);
      } else {
        localStorage.removeItem('auth_token');
      }
    }
  }

  async login(email: string, password: string) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username: email, password }),
    });

    if (response.token) {
      this.setToken(response.token);
    }

    return response;
  }

  async register(userData: {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
  }) {
    const response = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });

    if (response.token) {
      this.setToken(response.token);
    }

    return response;
  }

  async getProfile() {
    return this.request('/auth/profile');
  }

  async updateProfile(userData: {
    firstName?: string;
    lastName?: string;
    email?: string;
  }) {
    return this.request('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  logout() {
    this.setToken(null);
  }

  // Generic HTTP methods
  async patch(endpoint: string, data?: any) {
    return this.request(endpoint, {
      method: 'PATCH',
      body: data ? JSON.stringify(data) : undefined,
    });
  }

  // Invoice API
  async getInvoices() {
    return this.request('/invoices');
  }

  async getInvoice(id: string) {
    return this.request(`/invoices/${id}`);
  }

  async createInvoice(invoiceData: {
    repairId?: string;
    clientId: string;
    amount: number;
    status?: string;
    date?: string;
    dueDate: string;
    items: Array<{
      description: string;
      quantity: number;
      price: number;
    }>;
  }) {
    return this.request('/invoices', {
      method: 'POST',
      body: JSON.stringify(invoiceData),
    });
  }

  async updateInvoice(id: string, invoiceData: Partial<{
    clientId: string;
    repairId?: string;
    status: string;
    amount: number;
    dueDate: string;
    items: Array<{
      description: string;
      quantity: number;
      price: number;
    }>;
  }>) {
    return this.request(`/invoices/${id}`, {
      method: 'PUT',
      body: JSON.stringify(invoiceData),
    });
  }

  async deleteInvoice(id: string) {
    return this.request(`/invoices/${id}`, {
      method: 'DELETE',
    });
  }

  async getInvoiceStats() {
    return this.request('/invoices/stats');
  }

  async sendInvoiceEmail(invoiceId: string, clientEmail: string, clientName: string) {
    console.log('=== API CALL DEBUG ===');
    console.log('Sending email to:', clientEmail);
    console.log('Invoice ID:', invoiceId);
    console.log('Client Name:', clientName);
    console.log('API endpoint:', `/invoices/${invoiceId}/send`);
    console.log('=== END API DEBUG ===');
    
    try {
      const response = await this.request(`/invoices/${invoiceId}/send`, {
        method: 'POST',
        body: JSON.stringify({ clientEmail, clientName }),
      });
      console.log('API Response:', response);
      return response;
    } catch (error) {
      console.error('API Error Details:', error);
      throw error;
    }
  }

  // Technician API
  async getTechnicians() {
    return this.request('/technicians');
  }

  // Client API
  async getClients() {
    return this.request('/clients');
  }

  async getClient(id: string) {
    return this.request(`/clients/${id}`);
  }

  async createClient(clientData: {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    address?: string;
  }) {
    return this.request('/clients', {
      method: 'POST',
      body: JSON.stringify(clientData),
    });
  }

  async updateClient(id: string, clientData: Partial<{
    name: string;
    email: string;
    phone: string;
    company: string;
    address: string;
  }>) {
    return this.request(`/clients/${id}`, {
      method: 'PUT',
      body: JSON.stringify(clientData),
    });
  }

  async deleteClient(id: string) {
    return this.request(`/clients/${id}`, {
      method: 'DELETE',
    });
  }

  // Repair API
  async getRepairs(filters?: {
    status?: string;
    clientId?: string;
    assignedTo?: string;
  }) {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.clientId) params.append('clientId', filters.clientId);
    if (filters?.assignedTo) params.append('assignedTo', filters.assignedTo);
    
    const query = params.toString();
    return this.request(`/repairs${query ? `?${query}` : ''}`);
  }

  async getRepair(id: string) {
    return this.request(`/repairs/${id}`);
  }

  async createRepair(repairData: {
    clientId: string;
    device: string;
    issue: string;
    estimatedCompletion?: string;
    assignedTo?: string;
    parts?: Array<{name: string, quantity: number, sku: string}> | string[];
    notes?: string;
  }) {
    return this.request('/repairs', {
      method: 'POST',
      body: JSON.stringify(repairData),
    });
  }

  async updateRepair(id: string, repairData: Partial<{
    device: string;
    issue: string;
    status: string;
    estimatedCompletion: string;
    assignedTo: string;
    parts: Array<{name: string, quantity: number, sku: string}> | string[];
    notes: string;
    diagnosis?: string;
    finalDiagnosis?: string;
    repairDuration?: number;
  }>) {
    return this.request(`/repairs/${id}`, {
      method: 'PUT',
      body: JSON.stringify(repairData),
    });
  }

  async assignRepair(id: string, assignedTo: string) {
    return this.request(`/repairs/${id}/assign`, {
      method: 'PATCH',
      body: JSON.stringify({ assignedTo }),
    });
  }

  async completeRepair(id: string) {
    return this.request(`/repairs/${id}/complete`, {
      method: 'PATCH',
    });
  }

  async returnRepair(id: string) {
    return this.request(`/repairs/${id}/return`, {
      method: 'PATCH',
    });
  }

  async deleteRepair(id: string) {
    return this.request(`/repairs/${id}`, {
      method: 'DELETE',
    });
  }

  async getRepairStats() {
    return this.request('/repairs/stats');
  }

  // Inventory API
  async getInventory() {
    return this.request('/inventory');
  }

  async getInventoryStats() {
    return this.request('/inventory/stats');
  }

  async getLowStockItems() {
    return this.request('/inventory/low-stock');
  }

  async getInventoryItem(sku: string) {
    return this.request(`/inventory/${sku}`);
  }

  async createInventoryItem(itemData: {
    name: string;
    sku: string;
    category: string;
    quantity: number;
    minStock: number;
    price: number;
    supplier: string;
  }) {
    return this.request('/inventory', {
      method: 'POST',
      body: JSON.stringify(itemData),
    });
  }

  async updateInventoryItem(sku: string, itemData: Partial<{
    name: string;
    category: string;
    quantity: number;
    minStock: number;
    price: number;
    supplier: string;
  }>) {
    return this.request(`/inventory/${sku}`, {
      method: 'PUT',
      body: JSON.stringify(itemData),
    });
  }

  async deleteInventoryItem(sku: string) {
    return this.request(`/inventory/${sku}`, {
      method: 'DELETE',
    });
  }
  async getUsers() {
    return this.request('/users');
  }

  async getUser(id: string) {
    return this.request(`/users/${id}`);
  }

  async createUser(userData: {
    username: string;
    email: string;
    password: string;
    firstName: string;
    lastName: string;
    role?: string;
  }) {
    return this.request('/users', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async updateUser(id: string, userData: Partial<{
    username: string;
    email: string;
    firstName: string;
    lastName: string;
    role: string;
    isActive: boolean;
  }>) {
    return this.request(`/users/${id}`, {
      method: 'PUT',
      body: JSON.stringify(userData),
    });
  }

  async deleteUser(id: string) {
    return this.request(`/users/${id}`, {
      method: 'DELETE',
    });
  }

  // Settings API methods
  async getCompanySettings() {
    return this.request('/settings/company');
  }

  async updateCompanySettings(settings: {
    companyName: string;
    email: string;
    address: string;
    phone?: string;
  }) {
    return this.request('/settings/company', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  async getSystemSettings() {
    return this.request('/settings/system');
  }

  async updateSystemSettings(settings: {
    autoBackup: boolean;
    emailNotifications: boolean;
    maintenanceMode: boolean;
    maxFileSize?: number;
    sessionTimeout?: number;
  }) {
    return this.request('/settings/system', {
      method: 'PUT',
      body: JSON.stringify(settings),
    });
  }

  async changePassword(passwordData: {
    currentPassword: string;
    newPassword: string;
  }) {
    return this.request('/auth/change-password', {
      method: 'PUT',
      body: JSON.stringify(passwordData),
    });
  }
}

export const api = new ApiClient(API_BASE_URL);
