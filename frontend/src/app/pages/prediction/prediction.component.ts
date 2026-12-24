import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSliderModule } from '@angular/material/slider';
import { DataService, ParcelleService, PredictionService } from '../../core/api.services';
import { AuthService } from '../../core/auth.service';
import { ModelInfo, Parcelle, PredictionRecord, PredictionResponse } from '../../core/models';

@Component({
  selector: 'app-prediction',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatProgressSpinnerModule,
    MatSliderModule
  ],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h2>Prédiction des besoins en irrigation</h2>
          <p>Estimez la quantité d'eau recommandée pour une parcelle validée à Marrakech</p>
        </div>
      </div>

      <div class="predict-grid">
        <mat-card class="form-card">
          <mat-card-title class="card-title-sp">Paramètres de simulation</mat-card-title>
          <form (ngSubmit)="runPrediction()" class="predict-form">
            <mat-form-field appearance="outline">
              <mat-label>Exploitation / Parcelle (Marrakech)</mat-label>
              <mat-select [(ngModel)]="selectedParcelleId" name="selectedParcelleId" (selectionChange)="onParcelleChange()">
                @for (p of parcelles(); track p.id) {
                  <mat-option [value]="p.id">
                    {{ p.name }} ({{ p.areaHectares }} ha · {{ p.distanceFromCenterKm }} km)
                  </mat-option>
                }
              </mat-select>
            </mat-form-field>

            <mat-form-field appearance="outline">
              <mat-label>Modèle Deep Learning</mat-label>
              <mat-select [(ngModel)]="model" name="model">
                @for (m of models(); track m.name) {
                  <mat-option [value]="m.name">{{ m.name }} ({{ m.family }})</mat-option>
                }
              </mat-select>
            </mat-form-field>

            <div class="mode-switch">
              <button
                type="button"
                class="mode-btn"
                [class.active]="inputMode() === 'simple'"
                (click)="inputMode.set('simple')"
              >
                <mat-icon>tune</mat-icon>
                Mode simple (0–10)
              </button>
              <button
                type="button"
                class="mode-btn"
                [class.active]="inputMode() === 'expert'"
                (click)="inputMode.set('expert')"
              >
                <mat-icon>science</mat-icon>
                Mode exact (expert)
              </button>
            </div>

            @if (inputMode() === 'simple') {
              <div class="slider-box">
                <div class="slider-head">
                  <label>Densité / activité du verger <span class="muted">(Kc)</span></label>
                  <span class="slider-badge">{{ kcLevel }}/10 · Kc {{ kc | number : '1.2-2' }}</span>
                </div>
                <mat-slider min="1" max="10" step="1" discrete class="full-width">
                  <input matSliderThumb [(ngModel)]="kcLevel" name="kcLevel" (ngModelChange)="onKcSliderChange($event)" />
                </mat-slider>
                <div class="slider-hint">{{ kcDescription() }}</div>
                <div class="preset-row">
                  <button type="button" class="preset-chip" (click)="setKcPreset(2)">Jeune (0.49)</button>
                  <button type="button" class="preset-chip" (click)="setKcPreset(7)">Standard (0.72)</button>
                  <button type="button" class="preset-chip" (click)="setKcPreset(9)">Dense (0.81)</button>
                </div>
              </div>

              <div class="slider-box">
                <div class="slider-head">
                  <label>Sécheresse du sol <span class="muted">(Déficit initial)</span></label>
                  <span class="slider-badge" [class.dry-mid]="drynessLevel >= 4 && drynessLevel < 7" [class.dry-high]="drynessLevel >= 7">
                    {{ drynessLevel }}/10 · {{ initial | number : '1.0-1' }} mm
                  </span>
                </div>
                <mat-slider min="0" max="10" step="1" discrete class="full-width">
                  <input matSliderThumb [(ngModel)]="drynessLevel" name="drynessLevel" (ngModelChange)="onDrynessSliderChange($event)" />
                </mat-slider>
                <div class="dryness-bar">
                  <div class="dryness-fill" [style.width.%]="drynessLevel * 10" [class.mid]="drynessLevel >= 4 && drynessLevel < 7" [class.high]="drynessLevel >= 7"></div>
                </div>
                <div class="slider-hint">{{ drynessDescription() }}</div>
                <div class="preset-row">
                  <button type="button" class="preset-chip" (click)="setDrynessPreset(0)">Sol humide (0 mm)</button>
                  <button type="button" class="preset-chip" (click)="setDrynessPreset(4)">Moyen (24 mm)</button>
                  <button type="button" class="preset-chip" (click)="setDrynessPreset(8)">Très sec (48 mm)</button>
                </div>
              </div>
            } @else {
              <div class="two-cols">
                <mat-form-field appearance="outline">
                  <mat-label>Coefficient cultural Kc</mat-label>
                  <input matInput type="number" step="0.01" min="0.2" max="1.2" [(ngModel)]="kc" name="kc" (ngModelChange)="syncSlidersFromExact()" required />
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Déficit initial (mm)</mat-label>
                  <input matInput type="number" step="0.5" min="0" [(ngModel)]="initial" name="initial" (ngModelChange)="syncSlidersFromExact()" required />
                </mat-form-field>
              </div>
            }

            <mat-form-field appearance="outline">
              <mat-label>Jours d'historique météo</mat-label>
              <input matInput type="number" [(ngModel)]="days" name="days" required />
            </mat-form-field>

            @if (errorMsg()) {
              <div class="error-box">{{ errorMsg() }}</div>
            }

            <button mat-raised-button color="primary" type="submit" class="predict-btn" [disabled]="loading()">
              @if (loading()) {
                <mat-spinner diameter="20"></mat-spinner>
              } @else {
                <ng-container>
                  <mat-icon>water_drop</mat-icon>
                  Prédire la quantité d'eau
                </ng-container>
              }
            </button>
          </form>
        </mat-card>

        <mat-card class="result-card">
          <mat-card-title class="card-title-sp">Recommandation d'irrigation</mat-card-title>
          @if (result(); as r) {
            <div class="hero-result">
              <div class="kpi-tile emerald">
                <div class="kpi-val">{{ r.mmPerDayNet | number : '1.2-2' }} <span>mm/j</span></div>
                <div class="kpi-lbl">Besoin net (lame d'eau)</div>
              </div>
              <div class="kpi-tile blue">
                <div class="kpi-val">{{ r.waterVolumeM3PerDay | number : '1.1-1' }} <span>m³/j</span></div>
                <div class="kpi-lbl">Volume total ({{ r.areaHectares }} ha)</div>
              </div>
              @if (r.litersPerTreePerDay) {
                <div class="kpi-tile gold">
                  <div class="kpi-val">{{ r.litersPerTreePerDay | number : '1.1-1' }} <span>L/arbre</span></div>
                  <div class="kpi-lbl">Apport journalier par olivier</div>
                </div>
              }
            </div>

            <div class="meta-grid">
              <div class="meta-item">
                <span class="meta-lbl">Exploitation</span>
                <strong>{{ r.parcelleName }}</strong>
              </div>
              <div class="meta-item">
                <span class="meta-lbl">Zone validée</span>
                <strong>{{ r.distanceFromCenterKm }} km du centre</strong>
              </div>
              <div class="meta-item">
                <span class="meta-lbl">Référence FAO-56</span>
                <strong>{{ r.fao56MmPerDayNet | number : '1.2-2' }} mm/j</strong>
              </div>
              <div class="meta-item">
                <span class="meta-lbl">Intervalle 90 %</span>
                <strong>[{{ r.intervalLow | number : '1.2-2' }} ; {{ r.intervalHigh | number : '1.2-2' }}]</strong>
              </div>
              <div class="meta-item">
                <span class="meta-lbl">Modèle utilisé</span>
                <strong>{{ r.model }}</strong>
              </div>
              <div class="meta-item">
                <span class="meta-lbl">Stratégie (réflexion)</span>
                <strong>{{ r.strategyUsed }}</strong>
              </div>
            </div>
          } @else {
            <div class="empty-state">
              <mat-icon>water_drop</mat-icon>
              <p>Sélectionnez une exploitation de Marrakech et lancez une prédiction pour voir les recommandations.</p>
            </div>
          }
        </mat-card>
      </div>

      <mat-card class="history-card">
        <div class="history-header">
          <mat-card-title>Historique des prédictions</mat-card-title>
          <mat-form-field appearance="outline" class="filter-field">
            <mat-label>Filtrer par exploitation</mat-label>
            <mat-select [(ngModel)]="filterParcelleId" (selectionChange)="loadHistory()">
              <mat-option [value]="null">Toutes les exploitations</mat-option>
              @for (p of parcelles(); track p.id) {
                <mat-option [value]="p.id">{{ p.name }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
        </div>

        <table mat-table [dataSource]="history()" class="full-width">
          <ng-container matColumnDef="date">
            <th mat-header-cell *matHeaderCellDef>Date</th>
            <td mat-cell *matCellDef="let row">{{ row.createdAt | date : 'short' }}</td>
          </ng-container>
          <ng-container matColumnDef="parcelle">
            <th mat-header-cell *matHeaderCellDef>Exploitation</th>
            <td mat-cell *matCellDef="let row"><strong>{{ row.parcelleName || 'Marrakech' }}</strong></td>
          </ng-container>
          <ng-container matColumnDef="mm">
            <th mat-header-cell *matHeaderCellDef>Besoin (mm/j)</th>
            <td mat-cell *matCellDef="let row">
              <span class="val-chip">{{ row.mmPerDayNet | number : '1.2-2' }} mm/j</span>
            </td>
          </ng-container>
          <ng-container matColumnDef="m3">
            <th mat-header-cell *matHeaderCellDef>Volume (m³/j)</th>
            <td mat-cell *matCellDef="let row">
              {{ row.waterVolumeM3PerDay != null ? (row.waterVolumeM3PerDay | number : '1.1-1') + ' m³/j' : '-' }}
            </td>
          </ng-container>
          <ng-container matColumnDef="model">
            <th mat-header-cell *matHeaderCellDef>Modèle</th>
            <td mat-cell *matCellDef="let row">{{ row.model }}</td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
          <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
        </table>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .predict-grid {
        display: grid;
        grid-template-columns: 1fr 1.25fr;
        gap: 20px;
        margin-bottom: 22px;
      }
      @media (max-width: 960px) {
        .predict-grid {
          grid-template-columns: 1fr;
        }
      }
      .form-card,
      .result-card,
      .history-card {
        padding: 22px !important;
      }
      .card-title-sp {
        display: block;
        margin-bottom: 14px;
      }
      .predict-form {
        display: flex;
        flex-direction: column;
        gap: 8px;
      }
      .two-cols {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 10px;
      }
      .predict-btn {
        height: 46px;
        font-size: 0.95rem;
      }
      .mode-switch {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 6px;
        background: #eef4f0;
        padding: 4px;
        border-radius: 12px;
        margin-bottom: 6px;
      }
      .mode-btn {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 6px;
        border: none;
        background: transparent;
        color: var(--os-muted);
        padding: 8px 10px;
        border-radius: 9px;
        font-family: inherit;
        font-size: 0.82rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.18s ease;
      }
      .mode-btn mat-icon {
        font-size: 17px;
        width: 17px;
        height: 17px;
      }
      .mode-btn.active {
        background: #ffffff;
        color: var(--os-primary);
        box-shadow: 0 2px 8px rgba(15, 41, 32, 0.08);
      }
      .slider-box {
        background: #f5f9f6;
        border: 1px solid var(--os-border);
        border-radius: 12px;
        padding: 12px 14px;
        margin-bottom: 6px;
      }
      .slider-head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        font-size: 0.86rem;
        font-weight: 600;
        color: var(--os-text);
      }
      .slider-badge {
        background: var(--os-accent-soft);
        color: var(--os-primary);
        font-size: 0.76rem;
        font-weight: 700;
        padding: 3px 9px;
        border-radius: 999px;
        white-space: nowrap;
      }
      .slider-badge.dry-mid {
        background: var(--os-gold-soft);
        color: #9a6c16;
      }
      .slider-badge.dry-high {
        background: #fef2f2;
        color: #b91c1c;
      }
      .dryness-bar {
        height: 6px;
        border-radius: 999px;
        background: #e2ebe5;
        overflow: hidden;
        margin-top: -6px;
        margin-bottom: 8px;
      }
      .dryness-fill {
        height: 100%;
        border-radius: 999px;
        background: #40916c;
        transition: width 0.2s ease, background 0.2s ease;
      }
      .dryness-fill.mid {
        background: #d4a373;
      }
      .dryness-fill.high {
        background: #dc2626;
      }
      .slider-hint {
        font-size: 0.79rem;
        color: var(--os-muted);
        margin-bottom: 8px;
      }
      .preset-row {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .preset-chip {
        border: 1px solid var(--os-border);
        background: #ffffff;
        color: var(--os-primary);
        border-radius: 999px;
        padding: 4px 10px;
        font-size: 0.74rem;
        font-weight: 600;
        cursor: pointer;
        transition: all 0.15s ease;
      }
      .preset-chip:hover {
        background: var(--os-accent-soft);
        border-color: #95d5b2;
      }
      .hero-result {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 12px;
        margin-bottom: 18px;
      }
      .kpi-tile {
        padding: 18px 14px;
        border-radius: 14px;
        color: #ffffff;
      }
      .kpi-tile.emerald {
        background: linear-gradient(135deg, #1b4332 0%, #2d6a4f 100%);
      }
      .kpi-tile.blue {
        background: linear-gradient(135deg, #0c4a6e 0%, #0284c7 100%);
      }
      .kpi-tile.gold {
        background: linear-gradient(135deg, #8a5a10 0%, #c9973e 100%);
      }
      .kpi-val {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 1.6rem;
        font-weight: 800;
        line-height: 1.1;
      }
      .kpi-val span {
        font-size: 0.88rem;
        font-weight: 500;
        opacity: 0.85;
      }
      .kpi-lbl {
        font-size: 0.78rem;
        opacity: 0.88;
        margin-top: 6px;
      }
      .meta-grid {
        display: grid;
        grid-template-columns: repeat(2, 1fr);
        gap: 12px;
      }
      .meta-item {
        background: #f5f9f6;
        border: 1px solid var(--os-border);
        border-radius: 10px;
        padding: 10px 12px;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .meta-lbl {
        font-size: 0.74rem;
        color: var(--os-muted);
      }
      .empty-state {
        height: 220px;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        text-align: center;
        color: var(--os-muted);
        gap: 10px;
      }
      .empty-state mat-icon {
        font-size: 42px;
        width: 42px;
        height: 42px;
        color: #b7d7c5;
      }
      .history-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 10px;
      }
      .filter-field {
        width: 260px;
      }
      .val-chip {
        background: var(--os-accent-soft);
        color: var(--os-primary);
        padding: 3px 9px;
        border-radius: 999px;
        font-size: 0.8rem;
        font-weight: 600;
      }
      .error-box {
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #b91c1c;
        padding: 10px 12px;
        border-radius: 10px;
        font-size: 0.84rem;
      }
      .full-width {
        width: 100%;
      }
    `
  ]
})
export class PredictionComponent implements OnInit {
  private readonly predictionService = inject(PredictionService);
  private readonly parcelleService = inject(ParcelleService);
  private readonly dataService = inject(DataService);
  private readonly auth = inject(AuthService);
  private readonly route = inject(ActivatedRoute);

  readonly parcelles = signal<Parcelle[]>([]);
  readonly models = signal<ModelInfo[]>([]);
  readonly history = signal<PredictionRecord[]>([]);
  readonly result = signal<PredictionResponse | null>(null);
  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);

  readonly displayedColumns = ['date', 'parcelle', 'mm', 'm3', 'model'];
  readonly inputMode = signal<'simple' | 'expert'>('simple');

  selectedParcelleId: number | null = null;
  filterParcelleId: number | null = null;
  model = 'hybrid_xgboost';
  kc = 0.7;
  initial = 0.0;
  days = 60;
  kcLevel = 7;
  drynessLevel = 0;

  ngOnInit(): void {
    const farmerId = this.auth.farmer()?.id;
    const queryPid = this.route.snapshot.queryParamMap.get('parcelleId');

    this.parcelleService.list(farmerId).subscribe((list) => {
      this.parcelles.set(list);
      if (queryPid) {
        this.selectedParcelleId = Number(queryPid);
      } else if (list.length > 0) {
        this.selectedParcelleId = list[0].id ?? null;
      }
      this.onParcelleChange();
    });

    this.dataService.models().subscribe((m) => {
      this.models.set(m);
      const selected = m.find((x) => x.selected);
      if (selected) this.model = selected.name;
    });

    this.loadHistory();
  }

  onParcelleChange(): void {
    const p = this.parcelles().find((x) => x.id === this.selectedParcelleId);
    if (p?.orchardKc) {
      this.kc = p.orchardKc;
      this.syncSlidersFromExact();
    }
  }

  onKcSliderChange(level: number): void {
    this.kcLevel = level;
    this.kc = Math.round((0.45 + ((level - 1) / 9) * 0.40) * 100) / 100;
  }

  onDrynessSliderChange(level: number): void {
    this.drynessLevel = level;
    this.initial = Math.round(level * 6 * 10) / 10;
  }

  setKcPreset(level: number): void {
    this.onKcSliderChange(level);
  }

  setDrynessPreset(level: number): void {
    this.onDrynessSliderChange(level);
  }

  syncSlidersFromExact(): void {
    const kcClamped = Math.min(0.85, Math.max(0.45, this.kc || 0.7));
    this.kcLevel = Math.round(1 + ((kcClamped - 0.45) / 0.40) * 9);
    const initClamped = Math.min(60, Math.max(0, this.initial || 0));
    this.drynessLevel = Math.round(initClamped / 6);
  }

  kcDescription(): string {
    if (this.kcLevel <= 3) return 'Jeune plantation ou faible végétation (besoin réduit).';
    if (this.kcLevel <= 7) return 'Verger adulte équilibré (valeur standard FAO-56).';
    return 'Verger dense / pleine production estivale (besoin élevé).';
  }

  drynessDescription(): string {
    if (this.drynessLevel <= 1) return 'Sol bien humide (après pluie ou irrigation récente).';
    if (this.drynessLevel <= 4) return 'Sol légèrement sec (humidité modérée).';
    if (this.drynessLevel <= 7) return 'Sol sec — arrosage recommandé.';
    return 'Sol très sec — risque élevé de stress hydrique.';
  }

  runPrediction(): void {
    this.errorMsg.set(null);
    this.loading.set(true);
    this.predictionService
      .predict({
        model: this.model,
        kc: this.kc,
        initial: this.initial,
        days: this.days,
        parcelleId: this.selectedParcelleId ?? undefined,
        farmerId: this.auth.farmer()?.id
      })
      .subscribe({
        next: (res) => {
          this.loading.set(false);
          this.result.set(res);
          this.loadHistory();
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMsg.set(err?.error?.message || 'Erreur lors de la prédiction.');
        }
      });
  }

  loadHistory(): void {
    const farmerId = this.auth.farmer()?.id;
    this.dataService
      .predictions(50, farmerId, this.filterParcelleId ?? undefined)
      .subscribe((rows) => this.history.set(rows));
  }
}
