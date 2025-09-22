import axios from 'axios';
import { Country, SearchResult, SearchOptions } from '../types/country';

const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:5002/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'Unknown error occurred',
      status: error.response?.status,
      data: error.response?.data
    };

    return Promise.reject(customError);
  }
);

export const countryApi = {
  async searchCountries(options: SearchOptions): Promise<SearchResult> {
    const params = new URLSearchParams();

    if (options.searchTerm) params.append('q', options.searchTerm);
    if (options.continent) params.append('continent', options.continent);
    if (options.page) params.append('page', options.page.toString());
    if (options.limit) params.append('limit', options.limit.toString());
    if (options.sortBy) params.append('sortBy', options.sortBy);
    if (options.sortOrder) params.append('sortOrder', options.sortOrder);

    const response = await api.get(`/countries/search?${params.toString()}`);
    return response.data;
  },

  async getCountryByCode(code: string): Promise<Country> {
    const response = await api.get(`/countries/${code}`);
    return response.data;
  },

  async getSuggestions(query: string, continent?: string): Promise<string[]> {
    const params = new URLSearchParams();
    params.append('q', query);
    if (continent) params.append('continent', continent);

    const response = await api.get(`/countries/suggestions?${params.toString()}`);
    return response.data;
  },

  async getContinents(): Promise<string[]> {
    const response = await api.get('/countries/continents');
    return response.data;
  },

  async getAllCountries(options: Omit<SearchOptions, 'searchTerm'>): Promise<SearchResult> {
    const params = new URLSearchParams();

    if (options.page) params.append('page', options.page.toString());
    if (options.limit) params.append('limit', options.limit.toString());
    if (options.sortBy) params.append('sortBy', options.sortBy);
    if (options.sortOrder) params.append('sortOrder', options.sortOrder);

    const response = await api.get(`/countries?${params.toString()}`);
    return response.data;
  },

  async populateDatabase(): Promise<void> {
    await api.post('/countries/populate');
  },

  async resolveCodes(codes: string[]): Promise<{[key: string]: string}> {
    const response = await api.post('/countries/resolve-codes', { codes });
    return response.data;
  }
};

export default api;