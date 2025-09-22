
import { useState } from 'react';

export interface AppError {
  message: string;
  code?: string;
  details?: any;
}

export const getErrorMessage = (error: any, fallbackMessage = 'An unexpected error occurred'): string => {
  if (typeof error === 'string') {
    return error;
  }

  if (error?.response?.data?.message) {
    return error.response.data.message;
  }

  if (error?.message) {
    return error.message;
  }

  return fallbackMessage;
};

export const createError = (message: string, code?: string, details?: any): AppError => ({
  message,
  code,
  details,
});

export const handleApiError = (error: any): string => {
  if (error.code === 'NETWORK_ERROR' || !navigator.onLine) {
    return 'Network connection failed. Please check your internet connection.';
  }

  if (error.response?.status) {
    const status = error.response.status;

    switch (status) {
      case 400:
        return 'Invalid request. Please check your search parameters.';
      case 404:
        return 'The requested resource was not found.';
      case 429:
        return 'Too many requests. Please wait a moment and try again.';
      case 500:
        return 'Server error. Please try again later.';
      default:
        return getErrorMessage(error, 'Request failed. Please try again.');
    }
  }

  return getErrorMessage(error, 'Something went wrong. Please try again.');
};

export const logError = (error: any, context?: string): void => {
};

export const useAsyncError = () => {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const executeAsync = async <T>(
    asyncOperation: () => Promise<T>,
    onError?: (error: string) => void
  ): Promise<T | null> => {
    try {
      setLoading(true);
      setError(null);
      return await asyncOperation();
    } catch (err) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
      onError?.(errorMessage);
      logError(err, 'useAsyncError');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const clearError = () => setError(null);

  return { executeAsync, error, loading, clearError };
};