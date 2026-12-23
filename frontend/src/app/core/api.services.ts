import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  CatalogModel,
  IrrigationStats,
  ModelInfo,
  Overview,
  Parcelle,
  PredictionRecord,
  PredictionRequest,
  PredictionResponse,
  Stats,
  StrategyInfo,
  WeatherRecord,
  ZoneValidation
} from './models';

// -----------------------------------------------------------------------------
// ParcelleService : exploitations agricoles & validation zone Marrakech
// -----------------------------------------------------------------------------
@Injectable({ providedIn: 'root' })
export class ParcelleService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  zoneInfo(): Observable<ZoneValidation> {
    return this.http.get<ZoneValidation>(`${this.base}/parcelles/zone-info`);
  }

  validateLocation(lat: number, lon: number): Observable<ZoneValidation> {
    const params = new HttpParams().set('lat', lat).set('lon', lon);
    return this.http.get<ZoneValidation>(`${this.base}/parcelles/validate-location`, { params });
  }

  list(farmerId?: number): Observable<Parcelle[]> {
    let params = new HttpParams();
    if (farmerId != null) {
      params = params.set('farmerId', farmerId);
    }
    return this.http.get<Parcelle[]>(`${this.base}/parcelles`, { params });
  }

  create(parcelle: Parcelle): Observable<Parcelle> {
    return this.http.post<Parcelle>(`${this.base}/parcelles`, parcelle);
  }

  update(id: number, parcelle: Parcelle): Observable<Parcelle> {
    return this.http.put<Parcelle>(`${this.base}/parcelles/${id}`, parcelle);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/parcelles/${id}`);
  }
}

// -----------------------------------------------------------------------------
// DataService : données météo, statistiques, modèles, prédictions
// -----------------------------------------------------------------------------
@Injectable({ providedIn: 'root' })
export class DataService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  weather(limit = 100): Observable<WeatherRecord[]> {
    const params = new HttpParams().set('limit', limit);
    return this.http.get<WeatherRecord[]>(`${this.base}/data/weather`, { params });
  }

  weatherLatest(days: number): Observable<WeatherRecord[]> {
    const params = new HttpParams().set('days', days);
    return this.http.get<WeatherRecord[]>(`${this.base}/data/weather/latest`, { params });
  }

  stats(): Observable<Stats> {
    return this.http.get<Stats>(`${this.base}/data/stats`);
  }

  models(): Observable<ModelInfo[]> {
    return this.http.get<ModelInfo[]>(`${this.base}/data/models`);
  }

  predictions(limit = 50, farmerId?: number, parcelleId?: number): Observable<PredictionRecord[]> {
    let params = new HttpParams().set('limit', limit);
    if (farmerId != null) {
      params = params.set('farmerId', farmerId);
    }
    if (parcelleId != null) {
      params = params.set('parcelleId', parcelleId);
    }
    return this.http.get<PredictionRecord[]>(`${this.base}/data/predictions`, { params });
  }

  catalogModels(): Observable<CatalogModel[]> {
    return this.http.get<CatalogModel[]>(`${this.base}/catalog/models`);
  }
}

// -----------------------------------------------------------------------------
// PredictionService : prédiction d'irrigation, modèles, stratégies
// -----------------------------------------------------------------------------
@Injectable({ providedIn: 'root' })
export class PredictionService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  predict(request: PredictionRequest): Observable<PredictionResponse> {
    return this.http.post<PredictionResponse>(`${this.base}/predict`, request);
  }

  models(): Observable<ModelInfo[]> {
    return this.http.get<ModelInfo[]>(`${this.base}/predict/models`);
  }

  strategies(): Observable<StrategyInfo[]> {
    return this.http.get<StrategyInfo[]>(`${this.base}/predict/strategies`);
  }
}

// -----------------------------------------------------------------------------
// AnalyticsService : vue d'ensemble REST + irrigation stats + GraphQL
// -----------------------------------------------------------------------------
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private readonly http = inject(HttpClient);
  private readonly base = environment.apiUrl;

  overview(): Observable<Overview> {
    return this.http.get<Overview>(`${this.base}/analytics/overview`);
  }

  irrigationStats(farmerId?: number): Observable<IrrigationStats> {
    let params = new HttpParams();
    if (farmerId != null) {
      params = params.set('farmerId', farmerId);
    }
    return this.http.get<IrrigationStats>(`${this.base}/analytics/irrigation`, { params });
  }

  graphql<T = any>(query: string): Observable<T> {
    return this.http.post<T>(`${this.base}/graphql`, { query });
  }
}
