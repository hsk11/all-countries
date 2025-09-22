const JaiServer = require('jai-server');
import mongoose from 'mongoose';
import axios from 'axios';
import Country from './models/Country';

const app = JaiServer();

let inMemoryCountries: { [key: string]: any } = {};
let USE_API = true;
let DB_CONNECTED = false;

const saveNewCountriesToDB = async (countries: any[]) => {
  if (!DB_CONNECTED || countries.length === 0) return;

  try {
    const existingCodes = await Country.find({
      cca3: { $in: countries.map((c: any) => c.cca3) }
    }).select('cca3');

    const existingSet = new Set(existingCodes.map(c => c.cca3));
    const newCountries = countries.filter((country: any) => !existingSet.has(country.cca3));

    if (newCountries.length > 0) {
      await Country.insertMany(newCountries);
    }
  } catch (error) {
    console.log('Error saving countries to database:', error);
  }
};

const init = async () => {
    try {
      await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/countries');
      console.log('Connected to MongoDB');
      DB_CONNECTED = true;
    } catch (error) {
      console.log('MongoDB not available, using in-memory storage', error);
      DB_CONNECTED = false;
    }

  app.use((req: any, res: any, next: any) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    next();
  })
  app.get('/api/countries/continents', async (req: any, res: any) => {
    try {
      if (DB_CONNECTED) {
        const continents = await Country.distinct('continents');
        res.json(continents.flat().filter((c, i, arr) => arr.indexOf(c) === i).sort());
      } else {
        const continents = ['Africa', 'Antarctica', 'Asia', 'Europe', 'North America', 'Oceania', 'South America'];
        res.json(continents);
      }
    } catch (_error) {
      res.status(500).json({ error: 'Failed to fetch continents',  });
    }
  });

  app.get('/api/countries/suggestions', async (req: any, res: any) => {
    const { q, continent, limit = '10' } = req.query;

    if (!q || q.trim().length < 2) {
      return res.json([]);
    }

    try {
      let suggestions: string[] = [];

      if (USE_API) {
        const response = await axios.get(`https://restcountries.com/v3.1/name/${q.trim()}`);
        const data = response.data;

        data.forEach((country: any) => {
          inMemoryCountries[country.name.common] = country;
        });

        await saveNewCountriesToDB(data);

        suggestions = data
          .filter((country: any) =>
            !continent || country.continents?.some((c: string) =>
              c.toLowerCase().includes(continent.toLowerCase())
            )
          )
          .map((country: any) => country.name.common)
          .slice(0, parseInt(limit));

      } else if (DB_CONNECTED) {
        const query: any = {
          $or: [
            { 'name.common': { $regex: q, $options: 'i' } },
            { 'name.official': { $regex: q, $options: 'i' } }
          ]
        };

        if (continent) {
          query.continents = { $regex: continent, $options: 'i' };
        }

        const countries = await Country.find(query)
          .select('name.common')
          .limit(parseInt(limit));

        suggestions = countries.map(c => c.name.common);
      }

      res.json(suggestions);
    } catch (error) {
      console.log('Error fetching suggestions:', error);
      res.json([]);
    }
  });

  app.get('/api/countries/search', async (req: any, res: any) => {
    const { q, continent, page = '1', limit = '12', sortBy = 'name', sortOrder = 'asc' } = req.query;

    try {
      let countries: any[];
      let total: number;

      if (DB_CONNECTED) {
        const query: any = {};

        if (q) {
          query.$or = [
            { 'name.common': { $regex: q, $options: 'i' } },
            { 'name.official': { $regex: q, $options: 'i' } },
            { altSpellings: { $regex: q, $options: 'i' } }
          ];
        }

        if (continent) {
          query.continents = { $regex: continent, $options: 'i' };
        }

        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const skip = (pageNum - 1) * limitNum;

        let sortField = 'name.common';
        if (sortBy === 'capital') sortField = 'capital.0';
        else if (sortBy === 'currency') sortField = 'currencies';
        else if (sortBy === 'population') sortField = 'population';

        const sortDirection = sortOrder === 'desc' ? -1 : 1;

        countries = await Country.find(query)
          .sort({ [sortField]: sortDirection })
          .skip(skip)
          .limit(limitNum);

        total = await Country.countDocuments(query);

        countries.forEach(country => {
          inMemoryCountries[country.name.common] = country;
        });

      } else if (USE_API && q) {
        const response = await axios.get(`https://restcountries.com/v3.1/name/${q.trim()}`);
        let data = response.data;

        if (continent) {
          data = data.filter((country: any) =>
            country.continents?.some((c: string) =>
              c.toLowerCase().includes(continent.toLowerCase())
            )
          );
        }

        data.sort((a: any, b: any) => {
          let aVal: any, bVal: any;

          if (sortBy === 'capital') {
            aVal = a.capital?.[0] || '';
            bVal = b.capital?.[0] || '';
          } else if (sortBy === 'currency') {
            const aCurrency = Object.values(a.currencies || {})[0] as any;
            const bCurrency = Object.values(b.currencies || {})[0] as any;
            aVal = aCurrency?.name || '';
            bVal = bCurrency?.name || '';
          } else if (sortBy === 'population') {
            aVal = a.population || 0;
            bVal = b.population || 0;
          } else {
            aVal = a.name.common;
            bVal = b.name.common;
          }

          if (typeof aVal === 'string') {
            return sortOrder === 'desc' ? bVal.localeCompare(aVal) : aVal.localeCompare(bVal);
          } else {
            return sortOrder === 'desc' ? bVal - aVal : aVal - bVal;
          }
        });

        data.forEach((country: any) => {
          inMemoryCountries[country.name.common] = country;
        });

        await saveNewCountriesToDB(data);

        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const startIndex = (pageNum - 1) * limitNum;
        const endIndex = startIndex + limitNum;

        total = data.length;
        countries = data.slice(startIndex, endIndex);

      } else {
        return res.json({
          countries: [],
          total: 0,
          page: 1,
          totalPages: 0
        });
      }

      res.json({
        countries,
        total,
        page: parseInt(page as string),
        totalPages: Math.ceil(total / parseInt(limit as string))
      });

    } catch (error) {
      console.log('Error in search:', error);
      res.status(500).json({ error: 'Search failed' });
    }
  });

  app.get('/api/countries', async (req: any, res: any) => {
    const { page = '1', limit = '12', sortBy = 'name', sortOrder = 'asc', continent } = req.query;

    try {
      let countries: any[];
      let total: number;

      if (DB_CONNECTED) {
        const query: any = {};

        if (continent) {
          query.continents = { $regex: continent, $options: 'i' };
        }

        const pageNum = parseInt(page as string);
        const limitNum = parseInt(limit as string);
        const skip = (pageNum - 1) * limitNum;

        let sortField = 'name.common';
        if (sortBy === 'capital') sortField = 'capital.0';
        else if (sortBy === 'currency') sortField = 'currencies';
        else if (sortBy === 'population') sortField = 'population';

        const sortDirection = sortOrder === 'desc' ? -1 : 1;

        countries = await Country.find(query)
          .sort({ [sortField]: sortDirection })
          .skip(skip)
          .limit(limitNum);

        total = await Country.countDocuments(query);

        countries.forEach(country => {
          inMemoryCountries[country.name.common] = country;
        });

      } else {
        return res.json({
          countries: [],
          total: 0,
          page: 1,
          totalPages: 0
        });
      }

      res.json({
        countries,
        total,
        page: parseInt(page as string),
        totalPages: Math.ceil(total / parseInt(limit as string))
      });

    } catch (error) {
      console.log('Error fetching countries:', error);
      res.status(500).json({ error: 'Failed to fetch countries' });
    }
  });

  app.post('/api/countries/populate', async (req: any, res: any) => {
    if (!DB_CONNECTED) {
      return res.status(503).json({ error: 'Database not connected' });
    }

    try {
      const response = await axios.get('https://restcountries.com/v3.1/all');
      const allCountries = response.data;

      await Country.deleteMany({});

      await Country.insertMany(allCountries);

      allCountries.forEach((country: any) => {
        inMemoryCountries[country.name.common] = country;
      });

      res.json({
        message: 'Database populated successfully',
        count: allCountries.length
      });

    } catch (error) {
      console.log('Error populating database:', error);
      res.status(500).json({ error: 'Failed to populate database' });
    }
  });

  app.post('/api/countries/resolve-codes', async (req: any, res: any) => {
    const { codes } = req.body;

    if (!codes || !Array.isArray(codes)) {
      return res.status(400).json({ error: 'Codes array is required' });
    }

    try {
      const codeMap: {[key: string]: string} = {};

      if (DB_CONNECTED) {
        const countries = await Country.find({
          cca3: { $in: codes }
        }).select('cca3 name.common');

        countries.forEach(country => {
          codeMap[country.cca3] = country.name.common;
        });
      }

      codes.forEach((code: string) => {
        if (!codeMap[code]) {
          codeMap[code] = code;
        }
      });

      res.json(codeMap);
    } catch (error) {
      console.log('Error resolving country codes:', error);
      res.status(500).json({ error: 'Failed to resolve country codes' });
    }
  });

  app.get('/api/countries/:countryName', async (req: any, res: any) => {
    const { countryName } = req.params;

    let country: any;
    if (inMemoryCountries[countryName]) return res.json(inMemoryCountries[countryName]);

    if (USE_API) {
      const response = await axios.get(`https://restcountries.com/v3.1/name/${countryName.trim()}?fullText=true`);
      const data = response.data;

      data.forEach((country: any) => {
        inMemoryCountries[country.name.common] = country;
      });

      await saveNewCountriesToDB(data);

      country = data[0]

    } else {
      country = await Country.findOne({
        'name.common': countryName

      });
    
    }
    inMemoryCountries[country.name.common] = country
    if (!country) {
      return res.status(404).json({ error: 'Country not found' });
    }

    res.json(country);
  });



  app.listen({ port: parseInt(process.env.PORT || '5001') }, () => {
    console.log(`Server running on port ${process.env.PORT || '5001'}`);
  });
};



process.on('unhandledRejection', (err) => {
  console.log(err);
  process.exit(1);
});

init();