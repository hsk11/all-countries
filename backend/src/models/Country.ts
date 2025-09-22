import mongoose, { Schema, Document } from 'mongoose';

export interface ICountry extends Document {
  name: {
    common: string;
    official: string;
    nativeName?: Record<string, { official: string; common: string }>;
  };
  tld?: string[];
  cca2: string;
  ccn3?: string;
  cca3: string;
  cioc?: string;
  independent?: boolean;
  status: string;
  unMember: boolean;
  currencies?: Record<string, { name: string; symbol: string }>;
  idd?: {
    root?: string;
    suffixes?: string[];
  };
  capital?: string[];
  altSpellings: string[];
  region: string;
  subregion?: string;
  languages?: Record<string, string>;
  translations?: Record<string, { official: string; common: string }>;
  latlng?: number[];
  landlocked?: boolean;
  borders?: string[];
  area?: number;
  demonyms?: Record<string, { f: string; m: string }>;
  flag?: string;
  maps?: {
    googleMaps?: string;
    openStreetMaps?: string;
  };
  population?: number;
  gini?: Record<string, number>;
  fifa?: string;
  car?: {
    signs?: string[];
    side?: string;
  };
  timezones?: string[];
  continents: string[];
  flags: {
    png: string;
    svg: string;
    alt?: string;
  };
  coatOfArms?: {
    png?: string;
    svg?: string;
  };
  startOfWeek?: string;
  capitalInfo?: {
    latlng?: number[];
  };
  postalCode?: {
    format?: string;
    regex?: string;
  };
}

const CountrySchema: Schema = new Schema({
  name: {
    common: { type: String, required: true, index: true },
    official: { type: String, required: true },
    nativeName: { type: Schema.Types.Mixed }
  },
  tld: [String],
  cca2: { type: String, required: true, unique: true },
  ccn3: String,
  cca3: { type: String, required: true, unique: true },
  cioc: String,
  independent: Boolean,
  status: { type: String, required: true },
  unMember: { type: Boolean, required: true },
  currencies: { type: Schema.Types.Mixed },
  idd: {
    root: String,
    suffixes: [String]
  },
  capital: [String],
  altSpellings: { type: [String], required: true },
  region: { type: String, required: true, index: true },
  subregion: { type: String, index: true },
  languages: { type: Schema.Types.Mixed },
  translations: { type: Schema.Types.Mixed },
  latlng: [Number],
  landlocked: Boolean,
  borders: [String],
  area: Number,
  demonyms: { type: Schema.Types.Mixed },
  flag: String,
  maps: {
    googleMaps: String,
    openStreetMaps: String
  },
  population: Number,
  gini: { type: Schema.Types.Mixed },
  fifa: String,
  car: {
    signs: [String],
    side: String
  },
  timezones: [String],
  continents: { type: [String], required: true, index: true },
  flags: {
    png: { type: String, required: true },
    svg: { type: String, required: true },
    alt: String
  },
  coatOfArms: {
    png: String,
    svg: String
  },
  startOfWeek: String,
  capitalInfo: {
    latlng: [Number]
  },
  postalCode: {
    format: String,
    regex: String
  }
}, {
  timestamps: true
});

CountrySchema.index({ 'name.common': 'text', 'name.official': 'text', altSpellings: 'text' });

export default mongoose.model<ICountry>('Country', CountrySchema);