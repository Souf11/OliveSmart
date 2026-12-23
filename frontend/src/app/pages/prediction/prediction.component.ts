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
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-container">
      <h2>Prédiction des besoins en irrigation &amp; Historique</h2>

      <div class="predict-grid">
        <mat-card class="form-card">
          <mat-card-title>Paramètres de prédiction</mat-card-title>
          <mat-card-content>
            <form (ngSubmit)="runPrediction()" class="predict-form">
              <mat-form-field appearance="outline">
                <mat-label>Exploitation / Parcelle (Zone Marrakech)</mat-label>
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

              <div class="two-cols">
                <mat-form-field appearance="outline">
                  <mat-label>Coefficient cultural Kc</mat-label>
                  <input matInput type="number" step="0.05" [(ngModel)]="kc" name="kc" required />
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Déficit initial (mm)</mat-label>
                  <input matInput type="number" step="0.5" [(ngModel)]="initial" name="initial" required />
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline">
                <mat-label>Jours d'historique météo</mat-label>
                <input matInput type="number" [(ngModel)]="days" name="days" required />
              </mat-form-field>

              @if (errorMsg()) {
                <div class="error-box">{{ errorMsg() }}</div>
              }

              <button mat-raised-button color="primary" type="submit" [disabled]="loading()">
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
          </mat-card-content>
        </mat-card>

        <mat-card class="result-card">
          <mat-card-title>Résultat de la prédiction</mat-card-title>
          <mat-card-content>
            @if (result(); as r) {
              <div class="kpi-row">
                <div class="kpi-box primary">
                  <div class="kpi-val">{{ r.mmPerDayNet | number : '1.2-2' }} mm/j</div>
                  <div class="kpi-lbl">Besoin net (hauteur d'eau)</div>
                </div>
                <div class="kpi-box accent">
                  <div class="kpi-val">{{ r.waterVolumeM3PerDay | number : '1.1-1' }} m³/j</div>
                  <div class="kpi-lbl">Volume total ({{ r.areaHectares }} ha)</div>
                </div>
                @if (r.litersPerTreePerDay) {
                  <div class="kpi-box">
                    <div class="kpi-val">{{ r.litersPerTreePerDay | number : '1.1-1' }} L/arbre/j</div>
                    <div class="kpi-lbl">Apport par olivier</div>
                  </div>
                }
              </div>

              <div class="details-list">
                <div><strong>Exploitation :</strong> {{ r.parcelleName }}</div>
                <div><strong>Zone validée :</strong> {{ r.zoneName }} ({{ r.distanceFromCenterKm }} km)</div>
                <div><strong>Référence FAO-56 :</strong> {{ r.fao56MmPerDayNet | number : '1.2-2' }} mm/j</div>
                <div>
                  <strong>Intervalle 90 % :</strong>
                  [{{ r.intervalLow | number : '1.2-2' }} ; {{ r.intervalHigh | number : '1.2-2' }}] mm/j
                </div>
                <div><strong>Modèle / Stratégie :</strong> {{ r.model }} ({{ r.strategyUsed }})</div>
              </div>
            } @else {
              <p class="muted">Sélectionnez une exploitation de Marrakech et lancez une prédiction.</p>
            }
          </mat-card-content>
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
            <td mat-cell *matCellDef="let row">{{ row.parcelleName || 'Marrakech' }}</td>
          </ng-container>
          <ng-container matColumnDef="mm">
            <th mat-header-cell *matHeaderCellDef>Besoin (mm/j)</th>
            <td mat-cell *matCellDef="let row">{{ row.mmPerDayNet | number : '1.2-2' }}</td>
          </ng-container>
          <ng-container matColumnDef="m3">
            <th mat-header-cell *matHeaderCellDef>Volume (m³/j)</th>
            <td mat-cell *matCellDef="let row">
              {{ row.waterVolumeM3PerDay != null ? (row.waterVolumeM3PerDay | number : '1.1-1') : '-' }}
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
        grid-template-columns: 1fr 1.2fr;
        gap: 16px;
        margin-bottom: 20px;
      }
      @media (max-width: 900px) {
        .predict-grid {
          grid-template-columns: 1fr;
        }
      }
      .form-card,
      .result-card,
      .history-card {
        padding: 16px;
      }
      .predict-form {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: 12px;
      }
      .two-cols {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .kpi-row {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
        gap: 12px;
        margin: 12px 0;
      }
      .kpi-box {
        padding: 14px;
        border-radius: 6px;
        background: #f5f5f5;
        text-align: center;
      }
      .kpi-box.primary {
        background: #e8eaf6;
        color: #1a237e;
      }
      .kpi-box.accent {
        background: #e8f5e9;
        color: #1b5e20;
      }
      .kpi-val {
        font-size: 1.5rem;
        font-weight: 600;
      }
      .kpi-lbl {
        font-size: 0.8rem;
        opacity: 0.8;
      }
      .details-list {
        display: flex;
        flex-direction: column;
        gap: 6px;
        font-size: 0.9rem;
      }
      .history-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        flex-wrap: wrap;
        gap: 12px;
      }
      .filter-field {
        min-width: 240px;
      }
      .full-width {
        width: 100%;
      }
      .error-box {
        background: #ffebee;
        color: #c62828;
        padding: 10px;
        border-radius: 4px;
        font-size: 0.85rem;
      }
      .muted {
        color: rgba(0, 0, 0, 0.6);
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

  selectedParcelleId: number | null = null;
  filterParcelleId: number | null = null;
  model = 'hybrid_xgboost';
  kc = 0.7;
  initial = 0.0;
  days = 60;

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
    }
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
