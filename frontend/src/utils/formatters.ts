type Currency = {
  name: string;
  symbol: string;
};

type Currencies = Record<string, Currency>;

export const formatCurrency = (currencies?: Currencies, multiple = false): string => {
  if (!currencies || Object.keys(currencies).length === 0) return 'N/A';

  const entries = Object.entries(currencies);

  if (multiple) {
    return entries
      .map(([code, currency]) => `${currency.name} (${currency.symbol})`)
      .join(', ');
  }

  const [, currency] = entries[0];
  return currency ? `${currency.name} (${currency.symbol})` : 'N/A';
};

export const formatPopulation = (population?: number): string => {
  if (!population || population <= 0) return 'N/A';
  return new Intl.NumberFormat().format(population);
};

export const formatLanguages = (languages?: Record<string, string>): string => {
  if (!languages || Object.keys(languages).length === 0) return 'N/A';
  return Object.values(languages).join(', ');
};

export const formatArea = (area?: number): string => {
  if (!area || area <= 0) return 'N/A';
  return `${new Intl.NumberFormat().format(area)} km²`;
};

export const getCountryName = (name?: { common?: string; official?: string }): string => {
  if (!name) return 'Unknown';
  return name.common || name.official || 'Unknown';
};

export const formatCapital = (capital?: string[]): string => {
  if (!capital || capital.length === 0) return 'N/A';
  return capital.join(', ');
};

export const formatContinents = (continents?: string[]): string => {
  if (!continents || continents.length === 0) return 'N/A';
  return continents.join(', ');
};

export const formatTimezones = (timezones?: string[], maxShow = 3): string => {
  if (!timezones || timezones.length === 0) return 'N/A';

  if (timezones.length <= maxShow) {
    return timezones.join(', ');
  }

  return `${timezones.slice(0, maxShow).join(', ')} (+${timezones.length - maxShow} more)`;
};