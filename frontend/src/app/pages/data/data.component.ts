import { Component, OnInit, ViewChild, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatCardModule } from '@angular/material/card';
import { MatTableDataSource, MatTableModule } from '@angular/material/table';
import { MatPaginator, MatPaginatorModule } from '@angular/material/paginator';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { forkJoin } from 'rxjs';
import { DataService } from '../../core/api.services';
import { Stats, WeatherRecord } from '../../core/models';

@Component({
  selector: 'app-data',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatTableModule,
    MatPaginatorModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="page-container">
      <h1>Données météo</h1>

      @if (stats) {
        <div class="cards-grid">
          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-value">{{ stats.weatherCount }}</div>
              <div class="stat-label">Enregistrements</div>
            </mat-card-content>
          </mat-card>
          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-value">{{ stats.weatherMinDate }}</div>
              <div class="stat-label">Date min</div>
            </mat-card-content>
          </mat-card>
          <mat-card class="stat-card">
            <mat-card-content>
              <div class="stat-value">{{ stats.weatherMaxDate }}</div>
              <div class="stat-label">Date max</div>
            </mat-card-content>
          </mat-card>
        </div>
      }

      <mat-card>
        <mat-card-header>
          <mat-card-title>Enregistrements ({{ dataSource.data.length }})</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          @if (loading) {
            <div class="loading-container">
              <mat-spinner diameter="48"></mat-spinner>
            </div>
          } @else {
            <div class="table-container">
              <table mat-table [dataSource]="dataSource" class="full-width">
                <ng-container matColumnDef="date">
                  <th mat-header-cell *matHeaderCellDef>Date</th>
                  <td mat-cell *matCellDef="let r">{{ r.date }}</td>
                </ng-container>
                <ng-container matColumnDef="tmin">
                  <th mat-header-cell *matHeaderCellDef>Tmin</th>
                  <td mat-cell *matCellDef="let r">{{ r.tmin }}</td>
                </ng-container>
                <ng-container matColumnDef="tmax">
                  <th mat-header-cell *matHeaderCellDef>Tmax</th>
                  <td mat-cell *matCellDef="let r">{{ r.tmax }}</td>
                </ng-container>
                <ng-container matColumnDef="dew">
                  <th mat-header-cell *matHeaderCellDef>Rosée</th>
                  <td mat-cell *matCellDef="let r">{{ r.dew }}</td>
                </ng-container>
                <ng-container matColumnDef="wind">
                  <th mat-header-cell *matHeaderCellDef>Vent</th>
                  <td mat-cell *matCellDef="let r">{{ r.wind }}</td>
                </ng-container>
                <ng-container matColumnDef="solar">
                  <th mat-header-cell *matHeaderCellDef>Solaire</th>
                  <td mat-cell *matCellDef="let r">{{ r.solar }}</td>
                </ng-container>
                <ng-container matColumnDef="rain">
                  <th mat-header-cell *matHeaderCellDef>Pluie</th>
                  <td mat-cell *matCellDef="let r">{{ r.rain }}</td>
                </ng-container>
                <ng-container matColumnDef="pressure">
                  <th mat-header-cell *matHeaderCellDef>Pression</th>
                  <td mat-cell *matCellDef="let r">{{ r.pressure }}</td>
                </ng-container>

                <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
                <tr mat-row *matRowDef="let row; columns: displayedColumns;"></tr>
              </table>
            </div>
            <mat-paginator
              [pageSizeOptions]="[10, 25, 50, 100]"
              [pageSize]="25"
              showFirstLastButtons
            ></mat-paginator>
          }

          @if (error) {
            <div class="error-message">
              <mat-icon>error_outline</mat-icon>
              <span>{{ error }}</span>
            </div>
          }
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class DataComponent implements OnInit {
  private readonly dataService = inject(DataService);

  readonly displayedColumns = [
    'date',
    'tmin',
    'tmax',
    'dew',
    'wind',
    'solar',
    'rain',
    'pressure'
  ];
  readonly dataSource = new MatTableDataSource<WeatherRecord>([]);

  stats?: Stats;
  loading = true;
  error?: string;

  @ViewChild(MatPaginator) set paginator(paginator: MatPaginator) {
    if (paginator) {
      this.dataSource.paginator = paginator;
    }
  }

  ngOnInit(): void {
    forkJoin({
      weather: this.dataService.weather(100),
      stats: this.dataService.stats()
    }).subscribe({
      next: ({ weather, stats }) => {
        this.dataSource.data = weather;
        this.stats = stats;
        this.loading = false;
      },
      error: (err) => {
        this.error = `Erreur de chargement : ${err.message ?? err}`;
        this.loading = false;
      }
    });
  }
}
