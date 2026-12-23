import { AfterViewInit, Component, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import * as L from 'leaflet';
import { ParcelleService } from '../../core/api.services';
import { AuthService } from '../../core/auth.service';
import { Parcelle, ZoneValidation } from '../../core/models';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule, MatChipsModule],
  template: `
    <div class="page-container">
      <h2>Carte de la zone étudiée (Marrakech)</h2>

      @if (zoneInfo(); as z) {
        <mat-card class="info-banner">
          <div class="banner-row">
            <mat-icon color="primary">location_on</mat-icon>
            <div>
              <strong>{{ z.zoneName }}</strong> — Centre ({{ z.centerLat }}, {{ z.centerLon }}) · Rayon :
              {{ z.radiusKm }} km
              <div class="warning-text">{{ z.generalizationWarning }}</div>
            </div>
          </div>
        </mat-card>
      }

      <div class="map-layout">
        <mat-card class="map-card">
          <div id="studied-zone-map" class="map-box"></div>
          <p class="map-hint">
            Cliquez n'importe où sur la carte pour vérifier si le point appartient à la zone d'entraînement
            de Marrakech.
          </p>
        </mat-card>

        <div class="side-panel">
          @if (clickedValidation(); as cv) {
            <mat-card [class.valid-card]="cv.inStudiedZone" [class.invalid-card]="!cv.inStudiedZone">
              <mat-card-title>
                <mat-icon>{{ cv.inStudiedZone ? 'check_circle' : 'block' }}</mat-icon>
                {{ cv.inStudiedZone ? 'Point dans la zone étudiée' : 'Hors zone étudiée' }}
              </mat-card-title>
              <mat-card-content>
                <p><strong>Distance du centre :</strong> {{ cv.distanceKm }} km (max {{ cv.radiusKm }} km)</p>
                <p>{{ cv.message }}</p>
                @if (!cv.inStudiedZone) {
                  <p class="warning-text">{{ cv.generalizationWarning }}</p>
                }
              </mat-card-content>
            </mat-card>
          }

          <mat-card>
            <mat-card-title>Mes exploitations ({{ parcelles().length }})</mat-card-title>
            <mat-card-content>
              @for (p of parcelles(); track p.id) {
                <div class="parcelle-item" (click)="focusParcelle(p)">
                  <div>
                    <strong>{{ p.name }}</strong>
                    <div class="muted">{{ p.areaHectares }} ha · {{ p.oliveVariety }}</div>
                  </div>
                  <a mat-stroked-button color="primary" [routerLink]="['/prediction']" [queryParams]="{ parcelleId: p.id }">
                    Prédire
                  </a>
                </div>
              } @empty {
                <p class="muted">Aucune exploitation enregistrée.</p>
              }
            </mat-card-content>
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .info-banner {
        margin-bottom: 16px;
        padding: 12px 16px;
        background: #e8eaf6;
      }
      .banner-row {
        display: flex;
        gap: 12px;
        align-items: flex-start;
      }
      .warning-text {
        color: #b71c1c;
        font-size: 0.85rem;
        margin-top: 4px;
      }
      .map-layout {
        display: grid;
        grid-template-columns: 2fr 1fr;
        gap: 16px;
      }
      @media (max-width: 900px) {
        .map-layout {
          grid-template-columns: 1fr;
        }
      }
      .map-card {
        padding: 12px;
      }
      .map-box {
        height: 480px;
        width: 100%;
        border-radius: 6px;
      }
      .map-hint {
        margin: 8px 0 0;
        font-size: 0.82rem;
        color: rgba(0, 0, 0, 0.6);
      }
      .side-panel {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .valid-card {
        border-left: 4px solid #2e7d32;
        padding: 12px;
      }
      .invalid-card {
        border-left: 4px solid #c62828;
        padding: 12px;
      }
      .parcelle-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 8px 0;
        border-bottom: 1px solid #eee;
        cursor: pointer;
      }
      .muted {
        font-size: 0.82rem;
        color: rgba(0, 0, 0, 0.6);
      }
    `
  ]
})
export class MapComponent implements AfterViewInit, OnDestroy {
  private readonly parcelleService = inject(ParcelleService);
  private readonly auth = inject(AuthService);

  readonly zoneInfo = signal<ZoneValidation | null>(null);
  readonly parcelles = signal<Parcelle[]>([]);
  readonly clickedValidation = signal<ZoneValidation | null>(null);

  private map?: L.Map;
  private probeMarker?: L.CircleMarker;

  ngAfterViewInit(): void {
    this.initMap();
    this.parcelleService.zoneInfo().subscribe((z) => {
      this.zoneInfo.set(z);
      this.drawZone(z);
    });
    const farmerId = this.auth.farmer()?.id;
    this.parcelleService.list(farmerId).subscribe((list) => {
      this.parcelles.set(list);
      this.drawParcelles(list);
    });
  }

  ngOnDestroy(): void {
    this.map?.remove();
  }

  focusParcelle(p: Parcelle): void {
    this.map?.setView([p.latitude, p.longitude], 13);
  }

  private initMap(): void {
    this.map = L.map('studied-zone-map').setView([31.6295, -7.9811], 10);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(this.map);

    this.map.on('click', (e: L.LeafletMouseEvent) => {
      const { lat, lng } = e.latlng;
      this.parcelleService.validateLocation(lat, lng).subscribe((res) => {
        this.clickedValidation.set(res);
        if (this.probeMarker) {
          this.probeMarker.remove();
        }
        this.probeMarker = L.circleMarker([lat, lng], {
          radius: 8,
          color: res.inStudiedZone ? '#2e7d32' : '#c62828',
          fillColor: res.inStudiedZone ? '#4caf50' : '#f44336',
          fillOpacity: 0.85
        })
          .bindPopup(
            `<b>${res.inStudiedZone ? 'Zone valide' : 'Hors zone'}</b><br>Distance: ${res.distanceKm} km`
          )
          .addTo(this.map!)
          .openPopup();
      });
    });
  }

  private drawZone(z: ZoneValidation): void {
    if (!this.map) return;
    L.circle([z.centerLat, z.centerLon], {
      radius: z.radiusKm * 1000,
      color: '#3f51b5',
      fillColor: '#3f51b5',
      fillOpacity: 0.1
    }).addTo(this.map);

    L.circleMarker([z.centerLat, z.centerLon], {
      radius: 7,
      color: '#1a237e',
      fillColor: '#3f51b5',
      fillOpacity: 1
    })
      .bindPopup(`<b>Centre d'entraînement</b><br>${z.zoneName}`)
      .addTo(this.map);
  }

  private drawParcelles(list: Parcelle[]): void {
    if (!this.map) return;
    for (const p of list) {
      L.circleMarker([p.latitude, p.longitude], {
        radius: 9,
        color: '#1b5e20',
        fillColor: '#66bb6a',
        fillOpacity: 0.9
      })
        .bindPopup(
          `<b>${p.name}</b><br>${p.locationName}<br>Superficie : ${p.areaHectares} ha<br>Kc : ${p.orchardKc}`
        )
        .addTo(this.map);
    }
  }
}
