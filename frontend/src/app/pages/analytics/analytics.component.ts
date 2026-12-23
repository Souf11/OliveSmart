import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { AnalyticsService } from '../../core/api.services';
import { AuthService } from '../../core/auth.service';
import { IrrigationStats, ModelInfo, ParcelleStats } from '../../core/models';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTableModule, MatProgressBarModule, MatIconModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h2>Statistiques sur les besoins en irrigation</h2>
          <p>Agrégations REST &amp; comparaison de modèles GraphQL</p>
        </div>
      </div>

      @if (irrigationStats(); as s) {
        <div class="cards-grid">
          <mat-card class="stat-card">
            <div class="stat-header">
              <div class="stat-icon"><mat-icon>water</mat-icon></div>
            </div>
            <div class="stat-value">{{ s.avgMmPerDayNet | number : '1.2-2' }} mm/j</div>
            <div class="stat-label">Moyenne globale</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-header">
              <div class="stat-icon gold"><mat-icon>swap_vert</mat-icon></div>
            </div>
            <div class="stat-value">{{ s.minMmPerDayNet | number : '1.2-2' }} – {{ s.maxMmPerDayNet | number : '1.2-2' }}</div>
            <div class="stat-label">Min / Max (mm/j)</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-header">
              <div class="stat-icon blue"><mat-icon>opacity</mat-icon></div>
            </div>
            <div class="stat-value">{{ s.avgDailyWaterM3 | number : '1.1-1' }} m³/j</div>
            <div class="stat-label">Volume moyen par prédiction</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-header">
              <div class="stat-icon teal"><mat-icon>waves</mat-icon></div>
            </div>
            <div class="stat-value">{{ s.totalDailyWaterM3 | number : '1.1-1' }} m³/j</div>
            <div class="stat-label">Total journalier actuel</div>
          </mat-card>
        </div>

        @if (barItems().length > 0) {
          <mat-card class="section-card">
            <div class="card-head">
              <div>
                <mat-card-title>Volume d'eau recommandé par exploitation (m³/jour)</mat-card-title>
                <span class="muted">Comparaison visuelle de vos parcelles de Marrakech</span>
              </div>
              <span class="pill-tag">m³ / jour</span>
            </div>
            <svg viewBox="0 0 740 250" class="bar-svg">
              <defs>
                <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stop-color="#40916c" />
                  <stop offset="100%" stop-color="#1b4332" />
                </linearGradient>
              </defs>
              @for (g of [40, 80, 120, 160, 195]; track g) {
                <line x1="40" [attr.y1]="g" x2="700" [attr.y2]="g" stroke="#e5eee8" stroke-dasharray="4 4" />
              }
              @for (b of barItems(); track b.name) {
                <rect
                  [attr.x]="b.x"
                  [attr.y]="b.y"
                  [attr.width]="b.w"
                  [attr.height]="b.h"
                  rx="8"
                  fill="url(#barGrad)"
                />
                <text [attr.x]="b.x + b.w / 2" [attr.y]="b.y - 9" text-anchor="middle" font-size="12" font-weight="700" fill="#1b4332">
                  {{ b.m3 | number : '1.1-1' }} m³
                </text>
                <text [attr.x]="b.x + b.w / 2" y="218" text-anchor="middle" font-size="11.5" font-weight="600" fill="#102a21">
                  {{ b.name }}
                </text>
                <text [attr.x]="b.x + b.w / 2" y="234" text-anchor="middle" font-size="10" fill="#5b7268">
                  {{ b.ha }} ha · {{ b.mm | number : '1.2-2' }} mm/j
                </text>
              }
            </svg>
          </mat-card>
        }

        <mat-card class="section-card">
          <mat-card-title class="mb-title">Répartition des besoins par exploitation</mat-card-title>
          <table mat-table [dataSource]="s.byParcelle" class="full-width">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Exploitation</th>
              <td mat-cell *matCellDef="let p">
                <strong>{{ p.parcelleName }}</strong>
                <div class="muted">{{ p.areaHectares }} ha</div>
              </td>
            </ng-container>
            <ng-container matColumnDef="count">
              <th mat-header-cell *matHeaderCellDef>Prédictions</th>
              <td mat-cell *matCellDef="let p">{{ p.predictionCount }}</td>
            </ng-container>
            <ng-container matColumnDef="avgMm">
              <th mat-header-cell *matHeaderCellDef>Moyenne (mm/j)</th>
              <td mat-cell *matCellDef="let p">{{ p.avgMmPerDayNet | number : '1.2-2' }}</td>
            </ng-container>
            <ng-container matColumnDef="latestM3">
              <th mat-header-cell *matHeaderCellDef>Dernier volume (m³/j)</th>
              <td mat-cell *matCellDef="let p">
                <div class="bar-cell">
                  <span class="vol-label">{{ p.latestWaterVolumeM3PerDay | number : '1.1-1' }} m³/j</span>
                  <mat-progress-bar mode="determinate" [value]="barPercent(p)"></mat-progress-bar>
                </div>
              </td>
            </ng-container>

            <tr mat-header-row *matHeaderRowDef="['name', 'count', 'avgMm', 'latestM3']"></tr>
            <tr mat-row *matRowDef="let row; columns: ['name', 'count', 'avgMm', 'latestM3']"></tr>
          </table>
        </mat-card>
      }

      <mat-card class="section-card">
        <div class="card-head">
          <mat-card-title>Performance des modèles (GraphQL)</mat-card-title>
          <span class="pill-tag">analytics-service</span>
        </div>
        <table mat-table [dataSource]="models()" class="full-width">
          <ng-container matColumnDef="name">
            <th mat-header-cell *matHeaderCellDef>Modèle</th>
            <td mat-cell *matCellDef="let m">
              <strong>{{ m.name }}</strong>
              @if (m.selected) { <span class="badge">Sélectionné</span> }
            </td>
          </ng-container>
          <ng-container matColumnDef="r2">
            <th mat-header-cell *matHeaderCellDef>R²</th>
            <td mat-cell *matCellDef="let m">{{ m.r2 | number : '1.4-4' }}</td>
          </ng-container>
          <ng-container matColumnDef="rmse">
            <th mat-header-cell *matHeaderCellDef>RMSE</th>
            <td mat-cell *matCellDef="let m">{{ m.rmse | number : '1.3-3' }}</td>
          </ng-container>
          <ng-container matColumnDef="mae">
            <th mat-header-cell *matHeaderCellDef>MAE</th>
            <td mat-cell *matCellDef="let m">{{ m.mae | number : '1.3-3' }}</td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="['name', 'r2', 'rmse', 'mae']"></tr>
          <tr mat-row *matRowDef="let row; columns: ['name', 'r2', 'rmse', 'mae']"></tr>
        </table>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .section-card {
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
      .mb-title {
        display: block;
        margin-bottom: 14px;
      }
      .pill-tag {
        background: var(--os-accent-soft);
        color: var(--os-primary-mid);
        font-size: 0.74rem;
        font-weight: 700;
        padding: 4px 11px;
        border-radius: 999px;
      }
      .bar-svg {
        width: 100%;
        height: 250px;
      }
      .full-width {
        width: 100%;
      }
      .bar-cell {
        display: flex;
        flex-direction: column;
        gap: 5px;
        min-width: 150px;
      }
      .vol-label {
        font-weight: 600;
        color: var(--os-primary);
      }
      .badge {
        background: var(--os-accent-soft);
        color: var(--os-primary-mid);
        padding: 3px 8px;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 700;
        margin-left: 8px;
      }
    `
  ]
})
export class AnalyticsComponent implements OnInit {
  private readonly analytics = inject(AnalyticsService);
  private readonly auth = inject(AuthService);

  readonly irrigationStats = signal<IrrigationStats | null>(null);
  readonly models = signal<ModelInfo[]>([]);

  private maxM3 = 1;

  readonly barItems = computed(() => {
    const list = this.irrigationStats()?.byParcelle ?? [];
    if (list.length === 0) return [];
    const maxVal = Math.max(1, ...list.map((p) => p.latestWaterVolumeM3PerDay || 0)) * 1.18;
    const slot = 640 / list.length;
    const w = Math.min(86, slot * 0.55);
    return list.map((p, idx) => {
      const m3 = p.latestWaterVolumeM3PerDay || 0;
      const h = Math.max(6, (m3 / maxVal) * 150);
      const x = 50 + idx * slot + (slot - w) / 2;
      const y = 198 - h;
      return {
        name: p.parcelleName,
        ha: p.areaHectares,
        mm: p.latestMmPerDayNet || 0,
        m3,
        x,
        y,
        w,
        h
      };
    });
  });

  ngOnInit(): void {
    const farmerId = this.auth.farmer()?.id;
    this.analytics.irrigationStats(farmerId).subscribe((s) => {
      this.irrigationStats.set(s);
      this.maxM3 = Math.max(1, ...s.byParcelle.map((p) => p.latestWaterVolumeM3PerDay || 0));
    });

    this.analytics
      .graphql<{ data: { overview: { models: ModelInfo[] } } }>(
        '{ overview { models { name family selected r2 rmse mae } } }'
      )
      .subscribe((res) => {
        this.models.set(res?.data?.overview?.models ?? []);
      });
  }

  barPercent(p: ParcelleStats): number {
    return Math.min(100, Math.round(((p.latestWaterVolumeM3PerDay || 0) / this.maxM3) * 100));
  }
}
