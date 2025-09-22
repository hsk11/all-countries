import React, { useState, useEffect, useRef } from 'react';
import { countryApi } from '../services/api';
import useDebounce from '../hooks/useDebounce';
import styles from './SearchBar.module.css';

interface SearchBarProps {
  onSearch: (searchTerm: string, continent: string) => void;
  compact?: boolean;
  initialSearchTerm?: string;
  initialContinent?: string;
  loading?: boolean;
}

const SearchBar: React.FC<SearchBarProps> = ({
  onSearch,
  compact = false,
  initialSearchTerm = '',
  initialContinent = '',
  loading = false
}) => {
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);
  const [continent, setContinent] = useState(initialContinent);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [continents, setContinents] = useState<string[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(-1);

  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchContinents = async () => {
      try {
        const continentList = await countryApi.getContinents();
        setContinents(continentList);
      } catch (error) {
        console.error('Failed to fetch continents:', error);
      }
    };

    fetchContinents();
  }, []);

  useEffect(() => {
    const fetchSuggestions = async () => {
      if (debouncedSearchTerm.trim().length >= 2) {
        try {
          const suggestionList = await countryApi.getSuggestions(
            debouncedSearchTerm,
            continent || undefined
          );
          setSuggestions(suggestionList);
          setShowSuggestions(true);
          setActiveSuggestionIndex(-1);
        } catch (error) {
          setSuggestions([]);
        }
      } else {
        setSuggestions([]);
        setShowSuggestions(false);
      }
    };

    fetchSuggestions();
  }, [debouncedSearchTerm, continent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    onSearch(searchTerm, continent);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setSearchTerm(suggestion);
    setShowSuggestions(false);
    onSearch(suggestion, continent);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault();
        setActiveSuggestionIndex(prev =>
          prev < suggestions.length - 1 ? prev + 1 : 0
        );
        break;
      case 'ArrowUp':
        e.preventDefault();
        setActiveSuggestionIndex(prev =>
          prev > 0 ? prev - 1 : suggestions.length - 1
        );
        break;
      case 'Enter':
        e.preventDefault();
        if (activeSuggestionIndex >= 0) {
          handleSuggestionClick(suggestions[activeSuggestionIndex]);
        } else {
          handleSubmit(e);
        }
        break;
      case 'Escape':
        setShowSuggestions(false);
        setActiveSuggestionIndex(-1);
        break;
    }
  };

  const handleInputBlur = (e: React.FocusEvent) => {
    if (suggestionsRef.current && suggestionsRef.current.contains(e.relatedTarget as Node)) {
      return;
    }
    setTimeout(() => setShowSuggestions(false), 150);
  };

  return (
    <div className={`${styles.searchContainer} ${compact ? styles.compact : ''}`}>
      <form
        onSubmit={handleSubmit}
        className={`${styles.searchForm} ${compact ? styles.horizontal : ''}`}
      >
        <select
          value={continent}
          onChange={(e) => setContinent(e.target.value)}
          className={styles.continentSelect}
          disabled={loading}
        >
          <option value="">All Continents</option>
          {continents.map((cont) => (
            <option key={cont} value={cont}>
              {cont}
            </option>
          ))}
        </select>

        <div className={styles.searchInputContainer}>
          <input
            ref={searchInputRef}
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
            onBlur={handleInputBlur}
            placeholder="Search for a country..."
            className={styles.searchInput}
            disabled={loading}
          />

          {showSuggestions && suggestions.length > 0 && (
            <div ref={suggestionsRef} className={styles.suggestionsDropdown}>
              {suggestions.map((suggestion, index) => (
                <div
                  key={suggestion}
                  className={`${styles.suggestionItem} ${
                    index === activeSuggestionIndex ? styles.active : ''
                  }`}
                  onClick={() => handleSuggestionClick(suggestion)}
                  onMouseEnter={() => setActiveSuggestionIndex(index)}
                >
                  {suggestion}
                </div>
              ))}
            </div>
          )}
        </div>

        <button
          type="submit"
          className={styles.searchButton}
          disabled={loading}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>
    </div>
  );
};

export default SearchBar;