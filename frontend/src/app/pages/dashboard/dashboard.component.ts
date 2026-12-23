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
      <div class="page-header">
        <div>
          <h2>Bonjour, {{ auth.farmer()?.fullName || 'Agriculteur' }} 👋</h2>
          <p>Tableau de bord de vos besoins en irrigation — Zone étudiée de Marrakech</p>
        </div>
        <div class="quick-actions">
          <a mat-raised-button color="primary" routerLink="/prediction">
            <mat-icon>water_drop</mat-icon>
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

      <div class="validity-banner">
        <div class="vb-icon"><mat-icon>shield</mat-icon></div>
        <div>
          <strong>Domaine de validité garanti :</strong> Le modèle Deep Learning est entraîné uniquement sur
          la zone de <strong>Marrakech–Haouz (rayon 30 km)</strong>. Toute localisation extérieure est bloquée
          sans validation préalable de généralisation.
        </div>
      </div>

      @if (stats(); as s) {
        <div class="cards-grid">
          <mat-card class="stat-card">
            <div class="stat-header">
              <div class="stat-icon"><mat-icon>agriculture</mat-icon></div>
              <span class="kpi-tag">Actives</span>
            </div>
            <div class="stat-value">{{ s.totalParcelles }}</div>
            <div class="stat-label">Exploitations enregistrées</div>
          </mat-card>

          <mat-card class="stat-card">
            <div class="stat-header">
              <div class="stat-icon gold"><mat-icon>landscape</mat-icon></div>
              <span class="kpi-tag gold">Surface</span>
            </div>
            <div class="stat-value">{{ s.totalAreaHectares | number : '1.1-1' }} ha</div>
            <div class="stat-label">Superficie totale suivie</div>
          </mat-card>

          <mat-card class="stat-card">
            <div class="stat-header">
              <div class="stat-icon blue"><mat-icon>water_drop</mat-icon></div>
              <span class="kpi-tag blue">Journalier</span>
            </div>
            <div class="stat-value">{{ s.totalDailyWaterM3 | number : '1.1-1' }} m³/j</div>
            <div class="stat-label">Volume recommandé (dernières prév.)</div>
          </mat-card>

          <mat-card class="stat-card">
            <div class="stat-header">
              <div class="stat-icon teal"><mat-icon>analytics</mat-icon></div>
              <span class="kpi-tag">{{ s.totalPredictions }} prév.</span>
            </div>
            <div class="stat-value">{{ s.avgMmPerDayNet | number : '1.2-2' }} mm/j</div>
            <div class="stat-label">Besoin net moyen observé</div>
          </mat-card>
        </div>
      }

      @if (chartPoints().length > 1) {
        <mat-card class="chart-card">
          <div class="card-head">
            <div>
              <mat-card-title>Évolution des besoins en irrigation (mm/j)</mat-card-title>
              <span class="muted">Historique récent de vos parcelles à Marrakech</span>
            </div>
            <span class="chart-pill">FAO-56 · hybrid_xgboost</span>
          </div>
          <svg viewBox="0 0 760 230" class="svg-chart" preserveAspectRatio="xMidYMid meet">
            <defs>
              <linearGradient id="emeraldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stop-color="#2d6a4f" stop-opacity="0.32" />
                <stop offset="100%" stop-color="#52b788" stop-opacity="0.02" />
              </linearGradient>
            </defs>
            @for (g of [40, 85, 130, 175]; track g) {
              <line x1="40" [attr.y1]="g" x2="730" [attr.y2]="g" stroke="#e4ece7" stroke-dasharray="5 5" />
            }
            <polygon [attr.points]="areaPolygon()" fill="url(#emeraldGrad)" />
            <polyline
              [attr.points]="linePolyline()"
              fill="none"
              stroke="#2d6a4f"
              stroke-width="3.5"
              stroke-linecap="round"
              stroke-linejoin="round"
            />
            @for (pt of chartPoints(); track pt.idx) {
              <circle [attr.cx]="pt.x" [attr.cy]="pt.y" r="6" fill="#2d6a4f" stroke="#ffffff" stroke-width="2.5" />
              <text [attr.x]="pt.x" [attr.y]="pt.y - 12" text-anchor="middle" font-size="11.5" fill="#1b4332" font-weight="700">
                {{ pt.mm | number : '1.2-2' }}
              </text>
              <text [attr.x]="pt.x" y="212" text-anchor="middle" font-size="10.5" fill="#5b7268" font-weight="500">
                {{ pt.label }}
              </text>
            }
          </svg>
        </mat-card>
      }

      <div class="two-col-section">
        <mat-card class="section-card">
          <div class="card-head">
            <mat-card-title>Exploitations à Marrakech ({{ parcelles().length }})</mat-card-title>
            <a mat-button color="primary" routerLink="/parcelles">Voir tout</a>
          </div>
          <div class="parcelle-list">
            @for (p of parcelles(); track p.id) {
              <div class="row-item">
                <div class="row-left">
                  <div class="row-avatar"><mat-icon>park</mat-icon></div>
                  <div>
                    <strong>{{ p.name }}</strong>
                    <div class="muted">{{ p.locationName }} · {{ p.areaHectares }} ha · {{ p.irrigationSystem }}</div>
                  </div>
                </div>
                <a mat-stroked-button color="primary" [routerLink]="['/prediction']" [queryParams]="{ parcelleId: p.id }">
                  Prédire
                </a>
              </div>
            } @empty {
              <p class="muted">Aucune exploitation enregistrée.</p>
            }
          </div>
        </mat-card>

        <mat-card class="section-card">
          <div class="card-head">
            <mat-card-title>Dernières prédictions</mat-card-title>
            <a mat-button color="primary" routerLink="/prediction">Historique</a>
          </div>
          <table mat-table [dataSource]="recentPredictions()" class="full-width">
            <ng-container matColumnDef="parcelle">
              <th mat-header-cell *matHeaderCellDef>Exploitation</th>
              <td mat-cell *matCellDef="let r"><strong>{{ r.parcelleName || 'Marrakech' }}</strong></td>
            </ng-container>
            <ng-container matColumnDef="mm">
              <th mat-header-cell *matHeaderCellDef>Besoin</th>
              <td mat-cell *matCellDef="let r">
                <span class="val-chip">{{ r.mmPerDayNet | number : '1.2-2' }} mm/j</span>
              </td>
            </ng-container>
            <ng-container matColumnDef="m3">
              <th mat-header-cell *matHeaderCellDef>Volume</th>
              <td mat-cell *matCellDef="let r">
                {{ r.waterVolumeM3PerDay != null ? (r.waterVolumeM3PerDay | number : '1.1-1') + ' m³/j' : '-' }}
              </td>
            </ng-container>
            <tr mat-header-row *matHeaderRowDef="['parcelle', 'mm', 'm3']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['parcelle', 'mm', 'm3']"></tr>
          </table>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
      .quick-actions {
        display: flex;
        gap: 10px;
        flex-wrap: wrap;
      }
      .validity-banner {
        display: flex;
        align-items: center;
        gap: 14px;
        padding: 14px 18px;
        border-radius: 14px;
        background: linear-gradient(90deg, #fdf6e7 0%, #fffbf0 100%);
        border: 1px solid #f0dcaa;
        color: #5c4316;
        font-size: 0.88rem;
        margin-bottom: 22px;
      }
      .vb-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: #f6e6be;
        color: #9a6c16;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .kpi-tag {
        font-size: 0.72rem;
        font-weight: 700;
        padding: 3px 9px;
        border-radius: 999px;
        background: var(--os-accent-soft);
        color: var(--os-primary-mid);
      }
      .kpi-tag.blue {
        background: #e3f2fd;
        color: #1565c0;
      }
      .kpi-tag.gold {
        background: var(--os-gold-soft);
        color: #9a6c16;
      }
      .chart-card {
        margin-top: 22px;
        padding: 22px !important;
      }
      .card-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        margin-bottom: 12px;
      }
      .chart-pill {
        background: var(--os-accent-soft);
        color: var(--os-primary-mid);
        font-size: 0.75rem;
        font-weight: 700;
        padding: 5px 12px;
        border-radius: 999px;
      }
      .svg-chart {
        width: 100%;
        height: 230px;
      }
      .two-col-section {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 20px;
        margin-top: 22px;
      }
      @media (max-width: 960px) {
        .two-col-section {
          grid-template-columns: 1fr;
        }
      }
      .section-card {
        padding: 20px !important;
      }
      .row-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 12px;
        padding: 12px 0;
        border-bottom: 1px solid #edf2ef;
      }
      .row-item:last-child {
        border-bottom: none;
      }
      .row-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .row-avatar {
        width: 38px;
        height: 38px;
        border-radius: 10px;
        background: var(--os-accent-soft);
        color: var(--os-primary-mid);
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .val-chip {
        background: var(--os-accent-soft);
        color: var(--os-primary);
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 600;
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
    const maxMm = Math.max(1, ...list.map((r) => r.mmPerDayNet || 0)) * 1.18;
    const step = list.length > 1 ? 640 / (list.length - 1) : 0;
    return list.map((r, idx) => {
      const x = 60 + idx * step;
      const y = 185 - ((r.mmPerDayNet || 0) / maxMm) * 140;
      const label = (r.parcelleName || 'Marrakech').slice(0, 14);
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
    return `${first.x},190 ${this.linePolyline()} ${last.x},190`;
  });

  ngOnInit(): void {
    const farmerId = this.auth.farmer()?.id;
    this.analytics.irrigationStats(farmerId).subscribe((s) => this.stats.set(s));
    this.parcelleService.list(farmerId).subscribe((p) => this.parcelles.set(p));
    this.dataService.predictions(8, farmerId).subscribe((rows) => this.recentPredictions.set(rows));
  }
}
