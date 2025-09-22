import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { countryApi } from '../services/api';
import { Country } from '../types/country';
import {
  formatCurrency,
  formatPopulation,
  formatLanguages,
  formatArea,
  formatCapital,
  formatContinents,
  formatTimezones
} from '../utils/formatters';
import { handleApiError, logError } from '../utils/errorHandling';
import styles from './CountryDetails.module.css';

const CountryDetails: React.FC = () => {
  const { code } = useParams<{ code: string }>();
  const navigate = useNavigate();
  const [country, setCountry] = useState<Country | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [borderCountries, setBorderCountries] = useState<{[key: string]: string}>({});

  const fetchBorderCountries = useCallback(async (borders: string[]) => {
    try {
      const borderMap = await countryApi.resolveCodes(borders);
      setBorderCountries(borderMap);
    } catch (error) {
      const fallbackMap: {[key: string]: string} = {};
      borders.forEach(code => {
        fallbackMap[code] = code;
      });
      setBorderCountries(fallbackMap);
    }
  }, []);

  const fetchCountry = useCallback(async () => {
    if (!code) {
      setError('Country name is required');
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const decodedCountryName = decodeURIComponent(code);
      const countryData = await countryApi.getCountryByCode(decodedCountryName);
      setCountry(countryData);

      if (countryData.borders && countryData.borders.length > 0) {
        await fetchBorderCountries(countryData.borders);
      }
    } catch (err: any) {
      const errorMessage = handleApiError(err);
      setError(errorMessage);
      logError(err, 'CountryDetails.fetchCountry');
    } finally {
      setLoading(false);
    }
  }, [code, fetchBorderCountries]);

  useEffect(() => {
    fetchCountry();
  }, [fetchCountry]);

  const formatCoordinates = useCallback((latlng?: number[]) => {
    if (!latlng || latlng.length !== 2) return 'N/A';
    const [lat, lng] = latlng;
    const latDir = lat >= 0 ? 'N' : 'S';
    const lngDir = lng >= 0 ? 'E' : 'W';
    return `${Math.abs(lat).toFixed(4)}°${latDir}, ${Math.abs(lng).toFixed(4)}°${lngDir}`;
  }, []);

  const getNativeName = (nativeName?: Record<string, { official: string; common: string }>) => {
    if (!nativeName) return 'N/A';
    const firstNative = Object.values(nativeName)[0];
    return firstNative ? firstNative.common : 'N/A';
  };

  if (loading) {
    return (
      <div className={styles.countryDetailsContainer}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <Link to="/" className={styles.logo}>
              Country Explorer
            </Link>
            <button onClick={() => navigate(-1)} className={styles.backButton}>
              ← Back
            </button>
          </div>
        </header>
        <div className={styles.loadingSpinner}>
          <div className={styles.spinner}></div>
          Loading country details...
        </div>
      </div>
    );
  }

  if (error || !country) {
    return (
      <div className={styles.countryDetailsContainer}>
        <header className={styles.header}>
          <div className={styles.headerContent}>
            <Link to="/" className={styles.logo}>
              Country Explorer
            </Link>
            <button onClick={() => navigate(-1)} className={styles.backButton}>
              ← Back
            </button>
          </div>
        </header>
        <div className={styles.content}>
          <div className={styles.errorMessage}>
            <h3>Country Not Found</h3>
            <p>{error || 'The requested country could not be found.'}</p>
            <Link to="/" className={styles.mapLink}>
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.countryDetailsContainer}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.logo}>
            Country Explorer
          </Link>
          <button onClick={() => navigate(-1)} className={styles.backButton}>
            ← Back
          </button>
        </div>
      </header>

      <main className={styles.content}>
        <div className={styles.countryHeader}>
          <div className={styles.flagContainer}>
            {country.flags?.png ? (
              <img
                src={country.flags.png}
                alt={`Flag of ${country.name.common}`}
                className={styles.flag}
              />
            ) : (
              <div className={styles.flagPlaceholder}>🏳️</div>
            )}
          </div>

          <div className={styles.countryInfo}>
            <h1 className={styles.countryName}>{country.name.common}</h1>
            <p className={styles.officialName}>{country.name.official}</p>

            <div className={styles.quickInfo}>
              <div className={styles.quickInfoItem}>
                <span className={styles.quickInfoLabel}>Region</span>
                <span className={styles.quickInfoValue}>{country.region}</span>
              </div>
              <div className={styles.quickInfoItem}>
                <span className={styles.quickInfoLabel}>Capital</span>
                <span className={styles.quickInfoValue}>
                  {formatCapital(country.capital)}
                </span>
              </div>
              <div className={styles.quickInfoItem}>
                <span className={styles.quickInfoLabel}>Population</span>
                <span className={styles.quickInfoValue}>
                  {formatPopulation(country.population)}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.detailsGrid}>
          <div className={styles.detailCard}>
            <h2 className={styles.cardTitle}>Basic Information</h2>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Native Name:</span>
              <span className={styles.detailValue}>{getNativeName(country.name.nativeName)}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Country Codes:</span>
              <span className={styles.detailValue}>
                {country.cca2} / {country.cca3}
                {country.ccn3 && ` / ${country.ccn3}`}
              </span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Status:</span>
              <span className={styles.detailValue}>{country.status}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>UN Member:</span>
              <span className={styles.detailValue}>{country.unMember ? 'Yes' : 'No'}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Independent:</span>
              <span className={styles.detailValue}>
                {country.independent !== undefined ? (country.independent ? 'Yes' : 'No') : 'N/A'}
              </span>
            </div>
          </div>

          <div className={styles.detailCard}>
            <h2 className={styles.cardTitle}>Geography</h2>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Subregion:</span>
              <span className={styles.detailValue}>{country.subregion || 'N/A'}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Area:</span>
              <span className={styles.detailValue}>{formatArea(country.area)}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Coordinates:</span>
              <span className={styles.detailValue}>{formatCoordinates(country.latlng)}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Landlocked:</span>
              <span className={styles.detailValue}>
                {country.landlocked !== undefined ? (country.landlocked ? 'Yes' : 'No') : 'N/A'}
              </span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Continents:</span>
              <span className={styles.detailValue}>{formatContinents(country.continents)}</span>
            </div>
          </div>

          <div className={styles.detailCard}>
            <h2 className={styles.cardTitle}>Culture & Languages</h2>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Languages:</span>
              <span className={styles.detailValue}>{formatLanguages(country.languages)}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Currencies:</span>
              <span className={styles.detailValue}>{formatCurrency(country.currencies, true)}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Timezones:</span>
              <span className={styles.detailValue}>{formatTimezones(country.timezones)}</span>
            </div>
            <div className={styles.detailItem}>
              <span className={styles.detailLabel}>Week Start:</span>
              <span className={styles.detailValue}>{country.startOfWeek || 'N/A'}</span>
            </div>
            {country.car && (
              <div className={styles.detailItem}>
                <span className={styles.detailLabel}>Driving Side:</span>
                <span className={styles.detailValue}>{country.car.side || 'N/A'}</span>
              </div>
            )}
          </div>

          {country.borders && country.borders.length > 0 && (
            <div className={styles.detailCard}>
              <h2 className={styles.cardTitle}>Neighboring Countries</h2>
              <div className={styles.tags}>
                {country.borders.map((border) => {
                  const countryName = borderCountries[border] || border;
                  const isResolved = borderCountries[border] && borderCountries[border] !== border;

                  return isResolved ? (
                    <Link
                      key={border}
                      to={`/country/${encodeURIComponent(countryName)}`}
                      className={`${styles.tag} ${styles.tagLink}`}
                      title={`View details for ${countryName}`}
                    >
                      {countryName}
                    </Link>
                  ) : (
                    <span key={border} className={styles.tag} title={`Code: ${border}`}>
                      {countryName}
                    </span>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {country.maps && (
          <div className={styles.mapSection}>
            <h2 className={styles.cardTitle}>Maps & External Links</h2>
            <div className={styles.mapLinks}>
              {country.maps.googleMaps && (
                <a
                  href={country.maps.googleMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mapLink}
                >
                  View on Google Maps
                </a>
              )}
              {country.maps.openStreetMaps && (
                <a
                  href={country.maps.openStreetMaps}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={styles.mapLink}
                >
                  View on OpenStreetMap
                </a>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default CountryDetails;