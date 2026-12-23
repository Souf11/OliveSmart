import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { AnalyticsService, DataService, ParcelleService } from '../../core/api.services';
import { AuthService } from '../../core/auth.service';
import { IrrigationStats, Parcelle, PredictionRecord } from '../../core/models';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatTableModule],
  template: `
    <div class="page-container">
      <div class="welcome-row">
        <div>
          <h2>Bonjour, {{ auth.farmer()?.fullName || 'Agriculteur' }}</h2>
          <p class="muted">Suivi des besoins en irrigation — Zone étudiée de Marrakech</p>
        </div>
        <div class="quick-actions">
          <a mat-raised-button color="primary" routerLink="/prediction">
            <mat-icon>insights</mat-icon>
            Nouvelle prédiction
          </a>
          <a mat-stroked-button routerLink="/parcelles">
            <mat-icon>agriculture</mat-icon>
            Mes exploitations
          </a>
          <a mat-stroked-button routerLink="/carte">
            <mat-icon>map</mat-icon>
            Carte Marrakech
          </a>
        </div>
      </div>

      <mat-card class="zone-warning-banner">
        <mat-icon>info</mat-icon>
        <span>
          <strong>Domaine de validité :</strong> Le modèle Deep Learning est entraîné sur la région de
          <strong>Marrakech</strong>. Toute localisation extérieure est bloquée sans validation préalable de
          généralisation.
        </span>
      </mat-card>

      @if (stats(); as s) {
        <div class="cards-grid">
          <mat-card class="stat-card">
            <div class="stat-value">{{ s.totalParcelles }}</div>
            <div class="stat-label">Exploitations enregistrées</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ s.totalAreaHectares | number : '1.1-1' }} ha</div>
            <div class="stat-label">Superficie totale suivie</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ s.totalDailyWaterM3 | number : '1.1-1' }} m³/j</div>
            <div class="stat-label">Eau recommandée (dernières prév.)</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ s.avgMmPerDayNet | number : '1.2-2' }} mm/j</div>
            <div class="stat-label">Besoin moyen ({{ s.totalPredictions }} prédictions)</div>
          </mat-card>
        </div>
      }

      @if (chartPoints().length > 1) {
        <mat-card class="chart-card">
          <mat-card-title>Évolution des besoins en irrigation (mm/j)</mat-card-title>
          <mat-card-content>
            <svg viewBox="0 0 700 220" class="svg-chart" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#3f51b5" stop-opacity="0.35" />
                  <stop offset="100%" stop-color="#3f51b5" stop-opacity="0.02" />
                </linearGradient>
              </defs>
              @for (g of [40, 80, 120, 160]; track g) {
                <line x1="45" [attr.y1]="g" x2="680" [attr.y2]="g" stroke="#e0e0e0" stroke-dasharray="4 4" />
              }
              <polygon [attr.points]="areaPolygon()" fill="url(#areaGrad)" />
              <polyline [attr.points]="linePolyline()" fill="none" stroke="#3f51b5" stroke-width="3" />
              @for (pt of chartPoints(); track pt.idx) {
                <circle [attr.cx]="pt.x" [attr.cy]="pt.y" r="5" fill="#3f51b5" stroke="#fff" stroke-width="2" />
                <text [attr.x]="pt.x" [attr.y]="pt.y - 10" text-anchor="middle" font-size="11" fill="#1a237e" font-weight="600">
                  {{ pt.mm | number : '1.2-2' }}
                </text>
                <text [attr.x]="pt.x" y="205" text-anchor="middle" font-size="10" fill="#666">
                  {{ pt.label }}
                </text>
              }
            </svg>
          </mat-card-content>
        </mat-card>
      }

      <div class="two-col-section">
        <mat-card class="section-card">
          <mat-card-title>Exploitations à Marrakech ({{ parcelles().length }})</mat-card-title>
          <mat-card-content>
            @for (p of parcelles(); track p.id) {
              <div class="row-item">
                <div>
                  <strong>{{ p.name }}</strong>
                  <div class="muted">{{ p.locationName }} · {{ p.areaHectares }} ha · {{ p.irrigationSystem }}</div>
                </div>
                <a mat-button color="primary" [routerLink]="['/prediction']" [queryParams]="{ parcelleId: p.id }">
                  Prédire
                </a>
              </div>
            } @empty {
              <p class="muted">Aucune exploitation enregistrée.</p>
            }
          </mat-card-content>
        </mat-card>

        <mat-card class="section-card">
          <mat-card-title>Dernières prédictions</mat-card-title>
          <mat-card-content>
            <table mat-table [dataSource]="recentPredictions()" class="full-width">
              <ng-container matColumnDef="parcelle">
                <th mat-header-cell *matHeaderCellDef>Exploitation</th>
                <td mat-cell *matCellDef="let r">{{ r.parcelleName || 'Marrakech' }}</td>
              </ng-container>
              <ng-container matColumnDef="mm">
                <th mat-header-cell *matHeaderCellDef>mm/j</th>
                <td mat-cell *matCellDef="let r">{{ r.mmPerDayNet | number : '1.2-2' }}</td>
              </ng-container>
              <ng-container matColumnDef="m3">
                <th mat-header-cell *matHeaderCellDef>m³/j</th>
                <td mat-cell *matCellDef="let r">
                  {{ r.waterVolumeM3PerDay != null ? (r.waterVolumeM3PerDay | number : '1.1-1') : '-' }}
                </td>
              </ng-container>
              <tr mat-header-row *matHeaderRowDef="['parcelle', 'mm', 'm3']"></tr>
              <tr mat-row *matRowDef="let row; columns: ['parcelle', 'mm', 'm3']"></tr>
            </table>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
      .welcome-row {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 16px;
      }
      .welcome-row h2 {
        margin: 0;
      }
      .quick-actions {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .zone-warning-banner {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 12px 16px;
        background: #fff8e1;
        color: #5d4037;
        margin-bottom: 16px;
      }
      .chart-card {
        margin-top: 20px;
        padding: 16px;
      }
      .svg-chart {
        width: 100%;
        height: 220px;
        margin-top: 8px;
      }
      .two-col-section {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 16px;
        margin-top: 20px;
      }
      @media (max-width: 900px) {
        .two-col-section {
          grid-template-columns: 1fr;
        }
      }
      .section-card {
        padding: 16px;
      }
      .row-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 0;
        border-bottom: 1px solid #eee;
      }
      .muted {
        font-size: 0.85rem;
        color: rgba(0, 0, 0, 0.6);
        margin: 0;
      }
      .full-width {
        width: 100%;
      }
    `
  ]
})
export class DashboardComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly analytics = inject(AnalyticsService);
  private readonly parcelleService = inject(ParcelleService);
  private readonly dataService = inject(DataService);

  readonly stats = signal<IrrigationStats | null>(null);
  readonly parcelles = signal<Parcelle[]>([]);
  readonly recentPredictions = signal<PredictionRecord[]>([]);

  readonly chartPoints = computed(() => {
    const list = [...this.recentPredictions()].reverse();
    if (list.length === 0) return [];
    const maxMm = Math.max(1, ...list.map((r) => r.mmPerDayNet || 0)) * 1.15;
    const step = list.length > 1 ? 600 / (list.length - 1) : 0;
    return list.map((r, idx) => {
      const x = 60 + idx * step;
      const y = 180 - ((r.mmPerDayNet || 0) / maxMm) * 140;
      const label = (r.parcelleName || 'Marrakech').slice(0, 12);
      return { idx, x, y, mm: r.mmPerDayNet || 0, label };
    });
  });

  readonly linePolyline = computed(() =>
    this.chartPoints()
      .map((p) => `${p.x},${p.y}`)
      .join(' ')
  );

  readonly areaPolygon = computed(() => {
    const pts = this.chartPoints();
    if (pts.length === 0) return '';
    const first = pts[0];
    const last = pts[pts.length - 1];
    return `${first.x},185 ${this.linePolyline()} ${last.x},185`;
  });

  ngOnInit(): void {
    const farmerId = this.auth.farmer()?.id;
    this.analytics.irrigationStats(farmerId).subscribe((s) => this.stats.set(s));
    this.parcelleService.list(farmerId).subscribe((p) => this.parcelles.set(p));
    this.dataService.predictions(8, farmerId).subscribe((rows) => this.recentPredictions.set(rows));
  }
}
