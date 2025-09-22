import React from 'react';
import { useNavigate } from 'react-router-dom';
import SearchBar from '../components/SearchBar';
import styles from './Home.module.css';

const Home: React.FC = () => {
  const navigate = useNavigate();

  const handleSearch = (searchTerm: string, continent: string) => {
    const params = new URLSearchParams();
    if (searchTerm) params.append('q', searchTerm);
    if (continent) params.append('continent', continent);

    navigate(`/search?${params.toString()}`);
  };

  return (
    <div className={styles.homeContainer}>
      <div className={styles.overlay}></div>
      <div className={styles.content}>
        <h1 className={styles.title}>Country Explorer</h1>
        <p className={styles.subtitle}>
          Discover countries around the world. Search by name, filter by continent,
          and explore detailed information about every nation on Earth.
        </p>

        <div className={styles.searchSection}>
          <h2 className={styles.searchTitle}>Start Your Journey</h2>
          <SearchBar onSearch={handleSearch} />
        </div>

       
      </div>
    </div>
  );
};

export default Home;