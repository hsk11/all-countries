import React, { memo, useCallback } from 'react';
import { Country } from '../types/country';
import { formatCurrency, formatPopulation, formatCapital } from '../utils/formatters';
import styles from './CountryCard.module.css';

interface CountryCardProps {
  country: Country;
  onClick: (country: Country) => void;
  loading?: boolean;
}

const CountryCard: React.FC<CountryCardProps> = ({ country, onClick, loading = false }) => {
  const getLanguages = useCallback((languages?: Record<string, string>) => {
    if (!languages) return 'N/A';
    const languageNames = Object.values(languages);
    return languageNames.length > 2
      ? `${languageNames.slice(0, 2).join(', ')} +${languageNames.length - 2} more`
      : languageNames.join(', ');
  }, []);

  const handleClick = useCallback(() => {
    if (!loading) {
      onClick(country);
    }
  }, [loading, onClick, country]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleClick();
    }
  }, [handleClick]);

  return (
    <div
      className={`${styles.countryCard} ${loading ? styles.loading : ''}`}
      onClick={handleClick}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="button"
      aria-label={`View details for ${country.name.common}`}
    >
      <div className={styles.flagContainer}>
        {country.flags?.png ? (
          <img
            src={country.flags.png}
            alt={`Flag of ${country.name.common}`}
            className={styles.flag}
            loading="lazy"
            onError={(e) => {
              const target = e.target as HTMLImageElement;
              target.style.display = 'none';
              const placeholder = target.nextElementSibling as HTMLDivElement;
              if (placeholder) {
                placeholder.style.display = 'flex';
              }
            }}
          />
        ) : (
          <div className={styles.flagPlaceholder}>
            🏳️
          </div>
        )}
        <div className={styles.flagPlaceholder} style={{ display: 'none' }}>
          🏳️
        </div>
      </div>

      <div className={styles.content}>
        <h3 className={styles.countryName}>{country.name.common}</h3>

        <div className={styles.countryInfo}>
          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Capital:</span>
            <span className={styles.infoValue}>
              {formatCapital(country.capital)}
            </span>
          </div>

          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Currency:</span>
            <span className={styles.infoValue}>
              {formatCurrency(country.currencies)}
            </span>
          </div>

          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Population:</span>
            <span className={styles.infoValue}>
              {formatPopulation(country.population)}
            </span>
          </div>

          <div className={styles.infoItem}>
            <span className={styles.infoLabel}>Languages:</span>
            <span className={styles.infoValue}>
              {getLanguages(country.languages)}
            </span>
          </div>
        </div>

        <span className={styles.region}>
          {country.region}
          {country.subregion && ` • ${country.subregion}`}
        </span>
      </div>
    </div>
  );
};

export default memo(CountryCard);