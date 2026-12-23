import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableModule } from '@angular/material/table';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import { DataService } from '../../core/api.services';
import { CatalogModel, ModelInfo } from '../../core/models';

@Component({
  selector: 'app-models',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatIconModule,
    MatChipsModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-container">
      <h1>Modèles</h1>

      <mat-card>
        <mat-card-header>
          <mat-card-title>Métriques des modèles</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          @if (loading) {
            <div class="loading-container">
              <mat-spinner diameter="48"></mat-spinner>
            </div>
          } @else {
            <div class="table-container">
              <table mat-table [dataSource]="models" class="full-width">
                <ng-container matColumnDef="name">
                  <th mat-header-cell *matHeaderCellDef>Modèle</th>
                  <td mat-cell *matCellDef="let m">
                    {{ m.name }}
                    @if (m.selected) {
                      <mat-chip highlighted color="accent">sélectionné</mat-chip>
                    }
                  </td>
                </ng-container>
                <ng-container matColumnDef="family">
                  <th mat-header-cell *matHeaderCellDef>Famille</th>
                  <td mat-cell *matCellDef="let m">{{ m.family }}</td>
                </ng-container>
                <ng-container matColumnDef="mae">
                  <th mat-header-cell *matHeaderCellDef>MAE</th>
                  <td mat-cell *matCellDef="let m">{{ m.mae | number:'1.3-3' }}</td>
                </ng-container>
                <ng-container matColumnDef="rmse">
                  <th mat-header-cell *matHeaderCellDef>RMSE</th>
                  <td mat-cell *matCellDef="let m">{{ m.rmse | number:'1.3-3' }}</td>
                </ng-container>
                <ng-container matColumnDef="r2">
                  <th mat-header-cell *matHeaderCellDef>R2</th>
                  <td mat-cell *matCellDef="let m">{{ m.r2 | number:'1.3-3' }}</td>
                </ng-container>
                <ng-container matColumnDef="wape">
                  <th mat-header-cell *matHeaderCellDef>WAPE</th>
                  <td mat-cell *matCellDef="let m">{{ m.wape | number:'1.3-3' }}</td>
                </ng-container>
                <ng-container matColumnDef="bias">
                  <th mat-header-cell *matHeaderCellDef>Biais</th>
                  <td mat-cell *matCellDef="let m">{{ m.bias | number:'1.3-3' }}</td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="modelColumns"></tr>
                <tr
                  mat-row
                  *matRowDef="let row; columns: modelColumns;"
                  [class.selected-row]="row.selected"
                ></tr>
              </table>
            </div>
          }

          @if (error) {
            <div class="error-message">
              <mat-icon>error_outline</mat-icon>
              <span>{{ error }}</span>
            </div>
          }
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-header>
          <mat-card-title>Comparaison MAE / RMSE</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="bars">
            @for (m of models; track m.name) {
              <div class="bar-group" [class.is-selected]="m.selected">
                <div class="bar-label">{{ m.name }}</div>
                <div class="bar-line">
                  <span class="bar-tag">MAE</span>
                  <div class="bar-track">
                    <div class="bar mae" [style.width.%]="barWidth(m.mae)"></div>
                  </div>
                  <span class="bar-value">{{ m.mae | number:'1.3-3' }}</span>
                </div>
                <div class="bar-line">
                  <span class="bar-tag">RMSE</span>
                  <div class="bar-track">
                    <div class="bar rmse" [style.width.%]="barWidth(m.rmse)"></div>
                  </div>
                  <span class="bar-value">{{ m.rmse | number:'1.3-3' }}</span>
                </div>
              </div>
            }
          </div>
          <p class="stat-label">
            Les lignes surlignées correspondent au modèle sélectionné.
          </p>
        </mat-card-content>
      </mat-card>

      <mat-card>
        <mat-card-header>
          <mat-card-title>Catalogue des modèles (/api/catalog/models)</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div class="table-container">
            <table mat-table [dataSource]="catalog" class="full-width">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Nom</th>
                <td mat-cell *matCellDef="let c">{{ c.name }}</td>
              </ng-container>
              <ng-container matColumnDef="family">
                <th mat-header-cell *matHeaderCellDef>Famille</th>
                <td mat-cell *matCellDef="let c">{{ c.family }}</td>
              </ng-container>
              <ng-container matColumnDef="selected">
                <th mat-header-cell *matHeaderCellDef>Sélectionné</th>
                <td mat-cell *matCellDef="let c">{{ c.selected ? 'Oui' : 'Non' }}</td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="catalogColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: catalogColumns;"></tr>
            </table>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .selected-row {
        background-color: rgba(255, 152, 0, 0.12);
      }
      .bars {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .bar-group {
        padding: 8px 12px;
        border-radius: 6px;
        border-left: 4px solid transparent;
      }
      .bar-group.is-selected {
        background-color: rgba(255, 152, 0, 0.08);
        border-left-color: #ff9800;
      }
      .bar-label {
        font-weight: 500;
        margin-bottom: 4px;
      }
      .bar-line {
        display: flex;
        align-items: center;
        gap: 8px;
      }
      .bar-tag {
        width: 44px;
        font-size: 0.75rem;
        color: rgba(0, 0, 0, 0.6);
      }
      .bar-track {
        flex: 1 1 auto;
        background-color: #eceff1;
        border-radius: 4px;
        height: 14px;
        overflow: hidden;
      }
      .bar {
        height: 100%;
        border-radius: 4px;
      }
      .bar.mae {
        background-color: #3f51b5;
      }
      .bar.rmse {
        background-color: #7986cb;
      }
      .bar-value {
        width: 64px;
        text-align: right;
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.7);
      }
    `
  ]
})
export class ModelsComponent implements OnInit {
  private readonly dataService = inject(DataService);

  models: ModelInfo[] = [];
  catalog: CatalogModel[] = [];
  loading = true;
  error?: string;

  readonly modelColumns = ['name', 'family', 'mae', 'rmse', 'r2', 'wape', 'bias'];
  readonly catalogColumns = ['name', 'family', 'selected'];

  private maxMetric = 1;

  ngOnInit(): void {
    forkJoin({
      models: this.dataService.models(),
      catalog: this.dataService.catalogModels()
    }).subscribe({
      next: ({ models, catalog }) => {
        this.models = models;
        this.catalog = catalog;
        this.maxMetric = Math.max(
          1,
          ...models.map((m) => Math.max(m.mae ?? 0, m.rmse ?? 0))
        );
        this.loading = false;
      },
      error: (err) => {
        this.error = `Erreur de chargement : ${err.message ?? err}`;
        this.loading = false;
      }
    });
  }

  /** Largeur relative (%) d'une barre par rapport à la plus grande métrique affichée. */
  barWidth(value: number | null | undefined): number {
    if (value == null || this.maxMetric <= 0) {
      return 0;
    }
    return Math.min(100, (value / this.maxMetric) * 100);
  }
}
