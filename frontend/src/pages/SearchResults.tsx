import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import CountryCard from '../components/CountryCard';
import Pagination from '../components/Pagination';
import { useSearch } from '../hooks/useSearch';
import { Country, SearchOptions } from '../types/country';
import styles from './SearchResults.module.css';

const SearchResults: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const { data, loading, error, search } = useSearch();

  const [sortBy, setSortBy] = useState<'name' | 'capital' | 'currency' | 'population'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [currentPage, setCurrentPage] = useState(1);

  const searchTerm = searchParams.get('q') || '';
  const continent = searchParams.get('continent') || '';

  useEffect(() => {
    const page = parseInt(searchParams.get('page') || '1');
    setCurrentPage(page);

    const options: SearchOptions = {
      searchTerm: searchTerm || undefined,
      continent: continent || undefined,
      page,
      limit: 12,
      sortBy,
      sortOrder
    };

    search(options);
  }, [searchParams, sortBy, sortOrder, search, searchTerm, continent]);

  const handleSearch = (newSearchTerm: string, newContinent: string) => {
    const params = new URLSearchParams();
    if (newSearchTerm) params.append('q', newSearchTerm);
    if (newContinent) params.append('continent', newContinent);
    params.append('page', '1');

    setSearchParams(params);
    setCurrentPage(1);
  };

  const handleSortChange = (newSortBy: string) => {
    setSortBy(newSortBy as 'name' | 'capital' | 'currency' | 'population');
  };

  const handleSortOrderToggle = () => {
    setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc');
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams);
    params.set('page', page.toString());
    setSearchParams(params);
  };

  const handleCountryClick = (country: Country) => {
    navigate(`/country/${encodeURIComponent(country.name.common)}`);
  };

  const getResultsTitle = () => {
    if (searchTerm && continent) {
      return `Results for "${searchTerm}" in ${continent}`;
    } else if (searchTerm) {
      return `Results for "${searchTerm}"`;
    } else if (continent) {
      return `Countries in ${continent}`;
    } else {
      return 'All Countries';
    }
  };

  return (
    <div className={styles.searchResultsContainer}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.logo}>
            Country Explorer
          </Link>
          <div className={styles.searchSection}>
            <SearchBar
              onSearch={handleSearch}
              compact
              initialSearchTerm={searchTerm}
              initialContinent={continent}
              loading={loading}
            />
          </div>
        </div>
      </header>

      <main className={styles.content}>
        {error && (
          <div className={styles.errorMessage}>
            {error}
          </div>
        )}

        {data && (
          <>
            <div className={styles.resultsHeader}>
              <div className={styles.resultsInfo}>
                <h1 className={styles.resultsTitle}>{getResultsTitle()}</h1>
                <p className={styles.resultsCount}>
                  {data.total} {data.total === 1 ? 'country' : 'countries'} found
                </p>
              </div>

              <div className={styles.sortControls}>
                <span className={styles.sortLabel}>Sort by:</span>
                <select
                  value={sortBy}
                  onChange={(e) => handleSortChange(e.target.value)}
                  className={styles.sortSelect}
                  disabled={loading}
                >
                  <option value="name">Country Name</option>
                  <option value="capital">Capital City</option>
                  <option value="currency">Currency</option>
                  <option value="population">Population</option>
                </select>
                <button
                  onClick={handleSortOrderToggle}
                  className={styles.sortToggle}
                  disabled={loading}
                  aria-label={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
                  title={`Sort ${sortOrder === 'asc' ? 'descending' : 'ascending'}`}
                >
                  {sortOrder === 'asc' ? '↑' : '↓'}
                </button>
              </div>
            </div>

            {loading && (
              <div className={styles.loadingSpinner}>
                <div className={styles.spinner}></div>
                Loading countries...
              </div>
            )}

            {!loading && data.countries.length === 0 && (
              <div className={styles.noResults}>
                <h3>No countries found</h3>
                <p>
                  Try adjusting your search terms or removing filters to see more results.
                  You can also browse all countries by clearing your search.
                </p>
                <Link to="/" className={styles.backToHome}>
                  Back to Home
                </Link>
              </div>
            )}

            {!loading && data.countries.length > 0 && (
              <>
                <div className={styles.countriesGrid}>
                  {data.countries.map((country) => (
                    <CountryCard
                      key={country.cca3}
                      country={country}
                      onClick={handleCountryClick}
                      loading={loading}
                    />
                  ))}
                </div>

                <Pagination
                  currentPage={currentPage}
                  totalPages={data.totalPages}
                  totalItems={data.total}
                  itemsPerPage={12}
                  onPageChange={handlePageChange}
                  loading={loading}
                />
              </>
            )}
          </>
        )}

        {!data && !loading && !error && (
          <div className={styles.loadingSpinner}>
            <div className={styles.spinner}></div>
            Loading countries...
          </div>
        )}
      </main>
    </div>
  );
};

export default SearchResults;