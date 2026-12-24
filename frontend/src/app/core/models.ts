// Interfaces partagées de la plateforme OliveSmart (Zone étudiée : Marrakech)

export interface FarmerProfile {
  id: number;
  fullName: string;
  email: string;
  phone?: string;
  region?: string;
  role?: string;
}

export interface AuthResponse {
  token: string;
  farmer: FarmerProfile;
}

export interface ZoneValidation {
  inStudiedZone: boolean;
  distanceKm: number;
  zoneName: string;
  centerLat: number;
  centerLon: number;
  radiusKm: number;
  message: string;
  generalizationWarning: string;
}

export interface Parcelle {
  id?: number;
  farmerId?: number;
  name: string;
  locationName: string;
  latitude: number;
  longitude: number;
  areaHectares: number;
  oliveVariety: string;
  treeCount: number;
  irrigationSystem: string;
  orchardKc: number;
  inStudiedZone?: boolean;
  distanceFromCenterKm?: number;
}

export interface WeatherRecord {
  date: string;
  tmin: number;
  tmax: number;
  dew: number;
  wind: number;
  solar: number;
  rain: number;
  pressure: number;
}

export interface PredictionRecord {
  id: number;
  createdAt: string;
  model: string;
  mmPerDayNet: number;
  fao56MmPerDayNet: number;
  orchardKc: number;
  depletionStart: number;
  intervalLow: number;
  intervalHigh: number;
  inTrainingDomain: boolean;
  requestedBy: string;
  farmerId?: number;
  parcelleId?: number;
  parcelleName?: string;
  latitude?: number;
  longitude?: number;
  areaHectares?: number;
  waterVolumeM3PerDay?: number;
  litersPerTreePerDay?: number;
  distanceFromCenterKm?: number;
}

export interface ModelInfo {
  name: string;
  family: string;
  selected: boolean;
  mae: number;
  rmse: number;
  r2: number;
  wape: number;
  bias: number;
}

export interface PredictionRequest {
  model: string;
  kc: number;
  initial: number;
  days: number;
  parcelleId?: number;
  farmerId?: number;
  latitude?: number;
  longitude?: number;
  areaHectares?: number;
  treeCount?: number;
}

export interface PredictionResponse {
  date: string;
  model: string;
  mmPerDayNet: number;
  fao56MmPerDayNet: number;
  inTrainingDomain: boolean;
  intervalLow: number;
  intervalHigh: number;
  strategyUsed: string;
  family: string;
  parcelleId?: number;
  parcelleName?: string;
  areaHectares?: number;
  waterVolumeM3PerDay?: number;
  litersPerTreePerDay?: number;
  latitude?: number;
  longitude?: number;
  distanceFromCenterKm?: number;
  zoneName?: string;
}

export interface ParcelleStats {
  parcelleId: number;
  parcelleName: string;
  areaHectares: number;
  predictionCount: number;
  avgMmPerDayNet: number;
  avgWaterVolumeM3PerDay: number;
  latestMmPerDayNet: number;
  latestWaterVolumeM3PerDay: number;
}

export interface IrrigationStats {
  totalParcelles: number;
  totalAreaHectares: number;
  totalPredictions: number;
  avgMmPerDayNet: number;
  maxMmPerDayNet: number;
  minMmPerDayNet: number;
  totalDailyWaterM3: number;
  avgDailyWaterM3: number;
  byParcelle: ParcelleStats[];
}

export interface Overview {
  selectedModel: string;
  weatherRecords: number;
  predictions: number;
  models: ModelInfo[];
}

export interface StrategyInfo {
  family: string;
  beanName: string;
  className: string;
}

export interface Stats {
  weatherCount: number;
  predictionCount: number;
  modelCount: number;
  weatherMinDate: string;
  weatherMaxDate: string;
}

export interface CatalogModel {
  name: string;
  family: string;
  selected: boolean;
}
