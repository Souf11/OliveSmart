import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { AnalyticsService } from '../../core/api.services';
import { AuthService } from '../../core/auth.service';
import { IrrigationStats, ModelInfo, ParcelleStats } from '../../core/models';

@Component({
  selector: 'app-analytics',
  standalone: true,
  imports: [CommonModule, MatCardModule, MatTableModule, MatProgressBarModule],
  template: `
    <div class="page-container">
      <h2>Statistiques sur les besoins en irrigation</h2>

      @if (irrigationStats(); as s) {
        <div class="cards-grid">
          <mat-card class="stat-card">
            <div class="stat-value">{{ s.avgMmPerDayNet | number : '1.2-2' }} mm/j</div>
            <div class="stat-label">Moyenne globale</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ s.minMmPerDayNet | number : '1.2-2' }} / {{ s.maxMmPerDayNet | number : '1.2-2' }}</div>
            <div class="stat-label">Min / Max (mm/j)</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ s.avgDailyWaterM3 | number : '1.1-1' }} m³/j</div>
            <div class="stat-label">Volume moyen par prédiction</div>
          </mat-card>
          <mat-card class="stat-card">
            <div class="stat-value">{{ s.totalDailyWaterM3 | number : '1.1-1' }} m³/j</div>
            <div class="stat-label">Total journalier actuel</div>
          </mat-card>
        </div>

        @if (barItems().length > 0) {
          <mat-card class="section-card">
            <mat-card-title>Graphique — Volume d'eau recommandé par exploitation (m³/jour)</mat-card-title>
            <mat-card-content>
              <svg viewBox="0 0 700 240" class="bar-svg">
                @for (g of [40, 80, 120, 160, 190]; track g) {
                  <line x1="40" [attr.y1]="g" x2="680" [attr.y2]="g" stroke="#eeeeee" />
                }
                @for (b of barItems(); track b.name) {
                  <rect
                    [attr.x]="b.x"
                    [attr.y]="b.y"
                    [attr.width]="b.w"
                    [attr.height]="b.h"
                    rx="6"
                    fill="#3f51b5"
                  />
                  <text [attr.x]="b.x + b.w / 2" [attr.y]="b.y - 8" text-anchor="middle" font-size="12" font-weight="600" fill="#1a237e">
                    {{ b.m3 | number : '1.1-1' }} m³
                  </text>
                  <text [attr.x]="b.x + b.w / 2" y="215" text-anchor="middle" font-size="11" fill="#333">
                    {{ b.name }}
                  </text>
                  <text [attr.x]="b.x + b.w / 2" y="230" text-anchor="middle" font-size="10" fill="#666">
                    {{ b.ha }} ha · {{ b.mm | number : '1.2-2' }} mm/j
                  </text>
                }
              </svg>
            </mat-card-content>
          </mat-card>
        }

        <mat-card class="section-card">
          <mat-card-title>Répartition des besoins par exploitation</mat-card-title>
          <mat-card-content>
            <table mat-table [dataSource]="s.byParcelle" class="full-width">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Exploitation</th>
                <td mat-cell *matCellDef="let p"><strong>{{ p.parcelleName }}</strong> ({{ p.areaHectares }} ha)</td>
              </ng-container>
              <ng-container matColumnDef="count">
                <th mat-header-cell *matHeaderCellDef>Prédictions</th>
                <td mat-cell *matCellDef="let p">{{ p.predictionCount }}</td>
              </ng-container>
              <ng-container matColumnDef="avgMm">
                <th mat-header-cell *matHeaderCellDef>Moy. (mm/j)</th>
                <td mat-cell *matCellDef="let p">{{ p.avgMmPerDayNet | number : '1.2-2' }}</td>
              </ng-container>
              <ng-container matColumnDef="latestM3">
                <th mat-header-cell *matHeaderCellDef>Dernier volume (m³/j)</th>
                <td mat-cell *matCellDef="let p">
                  <div class="bar-cell">
                    <span>{{ p.latestWaterVolumeM3PerDay | number : '1.1-1' }} m³/j</span>
                    <mat-progress-bar mode="determinate" [value]="barPercent(p)"></mat-progress-bar>
                  </div>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="['name', 'count', 'avgMm', 'latestM3']"></tr>
              <tr mat-row *matRowDef="let row; columns: ['name', 'count', 'avgMm', 'latestM3']"></tr>
            </table>
          </mat-card-content>
        </mat-card>
      }

      <mat-card class="section-card">
        <mat-card-title>Performance des modèles (GraphQL)</mat-card-title>
        <mat-card-content>
          <table mat-table [dataSource]="models()" class="full-width">
            <ng-container matColumnDef="name">
              <th mat-header-cell *matHeaderCellDef>Modèle</th>
              <td mat-cell *matCellDef="let m">
                {{ m.name }} @if (m.selected) { <span class="badge">Sélectionné</span> }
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
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .section-card {
        margin-top: 20px;
        padding: 16px;
      }
      .bar-svg {
        width: 100%;
        height: 240px;
        margin-top: 10px;
      }
      .full-width {
        width: 100%;
      }
      .bar-cell {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 140px;
      }
      .badge {
        background: #e8f5e9;
        color: #1b5e20;
        padding: 2px 6px;
        border-radius: 4px;
        font-size: 0.75rem;
        margin-left: 6px;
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
    const maxVal = Math.max(1, ...list.map((p) => p.latestWaterVolumeM3PerDay || 0)) * 1.15;
    const slot = 600 / list.length;
    const w = Math.min(80, slot * 0.55);
    return list.map((p, idx) => {
      const m3 = p.latestWaterVolumeM3PerDay || 0;
      const h = Math.max(4, (m3 / maxVal) * 150);
      const x = 60 + idx * slot + (slot - w) / 2;
      const y = 195 - h;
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
