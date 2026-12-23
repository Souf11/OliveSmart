import { AfterViewInit, Component, OnDestroy, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import * as L from 'leaflet';
import { ParcelleService } from '../../core/api.services';
import { AuthService } from '../../core/auth.service';
import { Parcelle, ZoneValidation } from '../../core/models';

@Component({
  selector: 'app-parcelles',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule
  ],
  template: `
    <div class="page-container">
      <h2>Gestion des exploitations agricoles (Zone de Marrakech)</h2>

      <div class="parcelles-grid">
        <mat-card class="form-card">
          <mat-card-title>{{ editingId() ? 'Modifier exploitation' : 'Nouvelle exploitation' }}</mat-card-title>
          <mat-card-content>
            <form (ngSubmit)="save()" class="parcelle-form">
              <mat-form-field appearance="outline">
                <mat-label>Nom de l'exploitation</mat-label>
                <input matInput [(ngModel)]="form.name" name="name" required />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Localité (Marrakech)</mat-label>
                <input matInput [(ngModel)]="form.locationName" name="locationName" />
              </mat-form-field>

              <div class="two-cols">
                <mat-form-field appearance="outline">
                  <mat-label>Latitude</mat-label>
                  <input matInput type="number" step="0.0001" [(ngModel)]="form.latitude" name="latitude" (change)="checkPoint()" required />
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Longitude</mat-label>
                  <input matInput type="number" step="0.0001" [(ngModel)]="form.longitude" name="longitude" (change)="checkPoint()" required />
                </mat-form-field>
              </div>

              <div id="picker-map" class="picker-map"></div>

              @if (zoneCheck(); as zc) {
                <div class="zone-badge" [class.zone-ok]="zc.inStudiedZone" [class.zone-ko]="!zc.inStudiedZone">
                  <mat-icon>{{ zc.inStudiedZone ? 'check_circle' : 'warning' }}</mat-icon>
                  <span>{{ zc.message }}</span>
                </div>
              }

              <div class="two-cols">
                <mat-form-field appearance="outline">
                  <mat-label>Superficie (ha)</mat-label>
                  <input matInput type="number" step="0.1" [(ngModel)]="form.areaHectares" name="areaHectares" required />
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Nombre d'arbres</mat-label>
                  <input matInput type="number" [(ngModel)]="form.treeCount" name="treeCount" />
                </mat-form-field>
              </div>

              <div class="two-cols">
                <mat-form-field appearance="outline">
                  <mat-label>Variété d'olivier</mat-label>
                  <mat-select [(ngModel)]="form.oliveVariety" name="oliveVariety">
                    <mat-option value="Picholine Marocaine">Picholine Marocaine</mat-option>
                    <mat-option value="Haouzia">Haouzia</mat-option>
                    <mat-option value="Menara">Menara</mat-option>
                    <mat-option value="Arbequina">Arbequina</mat-option>
                  </mat-select>
                </mat-form-field>
                <mat-form-field appearance="outline">
                  <mat-label>Système d'irrigation</mat-label>
                  <mat-select [(ngModel)]="form.irrigationSystem" name="irrigationSystem">
                    <mat-option value="Goutte-à-goutte">Goutte-à-goutte</mat-option>
                    <mat-option value="Gravitaire">Gravitaire</mat-option>
                    <mat-option value="Aspersion">Aspersion</mat-option>
                  </mat-select>
                </mat-form-field>
              </div>

              <mat-form-field appearance="outline">
                <mat-label>Coefficient cultural Kc</mat-label>
                <input matInput type="number" step="0.05" [(ngModel)]="form.orchardKc" name="orchardKc" />
              </mat-form-field>

              @if (errorMsg()) {
                <div class="error-box">{{ errorMsg() }}</div>
              }

              <div class="actions">
                <button mat-raised-button color="primary" type="submit">
                  {{ editingId() ? 'Mettre à jour' : 'Enregistrer' }}
                </button>
                @if (editingId()) {
                  <button mat-button type="button" (click)="resetForm()">Annuler</button>
                }
              </div>
            </form>
          </mat-card-content>
        </mat-card>

        <mat-card class="list-card">
          <mat-card-title>Exploitations enregistrées ({{ parcelles().length }})</mat-card-title>
          <mat-card-content>
            <table mat-table [dataSource]="parcelles()" class="full-width">
              <ng-container matColumnDef="name">
                <th mat-header-cell *matHeaderCellDef>Exploitation</th>
                <td mat-cell *matCellDef="let p">
                  <strong>{{ p.name }}</strong>
                  <div class="muted">{{ p.locationName }} ({{ p.distanceFromCenterKm }} km)</div>
                </td>
              </ng-container>

              <ng-container matColumnDef="area">
                <th mat-header-cell *matHeaderCellDef>Surface / Arbres</th>
                <td mat-cell *matCellDef="let p">{{ p.areaHectares }} ha · {{ p.treeCount }} arbres</td>
              </ng-container>

              <ng-container matColumnDef="variety">
                <th mat-header-cell *matHeaderCellDef>Variété / Kc</th>
                <td mat-cell *matCellDef="let p">{{ p.oliveVariety }} · Kc {{ p.orchardKc }}</td>
              </ng-container>

              <ng-container matColumnDef="actions">
                <th mat-header-cell *matHeaderCellDef>Actions</th>
                <td mat-cell *matCellDef="let p">
                  <a mat-icon-button color="primary" [routerLink]="['/prediction']" [queryParams]="{ parcelleId: p.id }" title="Prédire">
                    <mat-icon>insights</mat-icon>
                  </a>
                  <button mat-icon-button (click)="edit(p)" title="Modifier">
                    <mat-icon>edit</mat-icon>
                  </button>
                  <button mat-icon-button color="warn" (click)="remove(p.id!)" title="Supprimer">
                    <mat-icon>delete</mat-icon>
                  </button>
                </td>
              </ng-container>

              <tr mat-header-row *matHeaderRowDef="displayedColumns"></tr>
              <tr mat-row *matRowDef="let row; columns: displayedColumns"></tr>
            </table>
          </mat-card-content>
        </mat-card>
      </div>
    </div>
  `,
  styles: [
    `
      .parcelles-grid {
        display: grid;
        grid-template-columns: 1fr 1.3fr;
        gap: 16px;
        align-items: start;
      }
      @media (max-width: 960px) {
        .parcelles-grid {
          grid-template-columns: 1fr;
        }
      }
      .form-card,
      .list-card {
        padding: 16px;
      }
      .parcelle-form {
        display: flex;
        flex-direction: column;
        gap: 8px;
        margin-top: 12px;
      }
      .two-cols {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 8px;
      }
      .picker-map {
        height: 200px;
        border-radius: 6px;
        margin-bottom: 8px;
      }
      .zone-badge {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 8px 10px;
        border-radius: 4px;
        font-size: 0.85rem;
        margin-bottom: 6px;
      }
      .zone-ok {
        background: #e8f5e9;
        color: #1b5e20;
      }
      .zone-ko {
        background: #ffebee;
        color: #b71c1c;
      }
      .error-box {
        background: #ffebee;
        color: #c62828;
        padding: 10px;
        border-radius: 4px;
        font-size: 0.85rem;
      }
      .actions {
        display: flex;
        gap: 8px;
      }
      .full-width {
        width: 100%;
      }
      .muted {
        font-size: 0.8rem;
        color: rgba(0, 0, 0, 0.6);
      }
    `
  ]
})
export class ParcellesComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly parcelleService = inject(ParcelleService);
  private readonly auth = inject(AuthService);

  readonly parcelles = signal<Parcelle[]>([]);
  readonly zoneCheck = signal<ZoneValidation | null>(null);
  readonly errorMsg = signal<string | null>(null);
  readonly editingId = signal<number | null>(null);

  readonly displayedColumns = ['name', 'area', 'variety', 'actions'];

  form: Parcelle = this.emptyForm();

  private map?: L.Map;
  private marker?: L.CircleMarker;

  ngOnInit(): void {
    this.load();
    this.checkPoint();
  }

  ngAfterViewInit(): void {
    this.map = L.map('picker-map').setView([31.6295, -7.9811], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);

    L.circle([31.6295, -7.9811], {
      radius: 30000,
      color: '#3f51b5',
      fillColor: '#3f51b5',
      fillOpacity: 0.08
    }).addTo(this.map);

    this.updateMarker(this.form.latitude, this.form.longitude);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      this.form.latitude = Math.round(e.latlng.lat * 10000) / 10000;
      this.form.longitude = Math.round(e.latlng.lng * 10000) / 10000;
      this.updateMarker(this.form.latitude, this.form.longitude);
      this.checkPoint();
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  load(): void {
    const farmerId = this.auth.farmer()?.id;
    this.parcelleService.list(farmerId).subscribe((res) => this.parcelles.set(res));
  }

  checkPoint(): void {
    this.parcelleService.validateLocation(this.form.latitude, this.form.longitude).subscribe((res) => {
      this.zoneCheck.set(res);
    });
  }

  save(): void {
    this.errorMsg.set(null);
    const id = this.editingId();
    const payload: Parcelle = { ...this.form, farmerId: this.auth.farmer()?.id };
    const obs = id ? this.parcelleService.update(id, payload) : this.parcelleService.create(payload);
    obs.subscribe({
      next: () => {
        this.resetForm();
        this.load();
      },
      error: (err) => {
        this.errorMsg.set(err?.error?.message || "Erreur lors de l'enregistrement.");
      }
    });
  }

  edit(p: Parcelle): void {
    this.editingId.set(p.id ?? null);
    this.form = { ...p };
    this.updateMarker(this.form.latitude, this.form.longitude);
    this.checkPoint();
  }

  remove(id: number): void {
    this.parcelleService.delete(id).subscribe(() => this.load());
  }

  resetForm(): void {
    this.editingId.set(null);
    this.form = this.emptyForm();
    this.updateMarker(this.form.latitude, this.form.longitude);
    this.checkPoint();
  }

  private updateMarker(lat: number, lon: number): void {
    if (!this.map) return;
    if (this.marker) this.marker.remove();
    this.marker = L.circleMarker([lat, lon], {
      radius: 8,
      color: '#1b5e20',
      fillColor: '#4caf50',
      fillOpacity: 0.9
    }).addTo(this.map);
  }

  private emptyForm(): Parcelle {
    return {
      name: '',
      locationName: 'Marrakech',
      latitude: 31.6295,
      longitude: -7.9811,
      areaHectares: 5.0,
      oliveVariety: 'Picholine Marocaine',
      treeCount: 1000,
      irrigationSystem: 'Goutte-à-goutte',
      orchardKc: 0.7
    };
  }
}
