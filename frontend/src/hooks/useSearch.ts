import { useState, useCallback } from 'react';
import { countryApi } from '../services/api';
import { SearchResult, SearchOptions } from '../types/country';

interface UseSearchReturn {
  data: SearchResult | null;
  loading: boolean;
  error: string | null;
  search: (options: SearchOptions) => Promise<void>;
}

export const useSearch = (): UseSearchReturn => {
  const [data, setData] = useState<SearchResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const search = useCallback(async (options: SearchOptions) => {
    setLoading(true);
    setError(null);

    try {
      const result = await countryApi.searchCountries(options);
      setData(result);
    } catch (err: any) {
      setError(err.message || 'Failed to search countries');
      setData(null);
    } finally {
      setLoading(false);
    }
  }, []);

  return { data, loading, error, search };
};

export default useSearch;