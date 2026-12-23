import { AfterViewInit, Component, OnDestroy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import * as L from 'leaflet';
import { ParcelleService } from '../../core/api.services';
import { AuthService } from '../../core/auth.service';
import { Parcelle, ZoneValidation } from '../../core/models';

@Component({
  selector: 'app-map',
  standalone: true,
  imports: [CommonModule, RouterLink, MatCardModule, MatButtonModule, MatIconModule],
  template: `
    <div class="page-container">
      <div class="page-header">
        <div>
          <h2>Carte de la zone étudiée</h2>
          <p>Cliquez n'importe où pour vérifier la validité géographique par rapport au modèle Marrakech</p>
        </div>
      </div>

      @if (zoneInfo(); as z) {
        <div class="info-banner">
          <div class="ib-icon"><mat-icon>my_location</mat-icon></div>
          <div>
            <strong>{{ z.zoneName }}</strong> — Centre ({{ z.centerLat }}, {{ z.centerLon }}) · Rayon :
            <strong>{{ z.radiusKm }} km</strong>
            <div class="warning-text">{{ z.generalizationWarning }}</div>
          </div>
        </div>
      }

      <div class="map-layout">
        <mat-card class="map-card">
          <div id="studied-zone-map" class="map-box"></div>
        </mat-card>

        <div class="side-panel">
          @if (clickedValidation(); as cv) {
            <mat-card class="status-card" [class.valid-card]="cv.inStudiedZone" [class.invalid-card]="!cv.inStudiedZone">
              <div class="sc-title">
                <mat-icon>{{ cv.inStudiedZone ? 'verified' : 'block' }}</mat-icon>
                <span>{{ cv.inStudiedZone ? 'Point dans la zone étudiée' : 'Point hors zone' }}</span>
              </div>
              <p class="sc-dist">Distance du centre : <strong>{{ cv.distanceKm }} km</strong> (max {{ cv.radiusKm }} km)</p>
              <p class="muted">{{ cv.message }}</p>
            </mat-card>
          }

          <mat-card class="list-panel">
            <mat-card-title class="lp-title">Mes exploitations ({{ parcelles().length }})</mat-card-title>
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
          </mat-card>
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .info-banner {
        display: flex;
        align-items: flex-start;
        gap: 14px;
        background: var(--os-accent-soft);
        border: 1px solid #b7dfc7;
        border-radius: 14px;
        padding: 14px 18px;
        margin-bottom: 18px;
        color: var(--os-primary);
        font-size: 0.88rem;
      }
      .ib-icon {
        width: 36px;
        height: 36px;
        border-radius: 10px;
        background: #ffffff;
        color: var(--os-primary-mid);
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;
      }
      .warning-text {
        color: #9a6c16;
        font-size: 0.82rem;
        margin-top: 3px;
      }
      .map-layout {
        display: grid;
        grid-template-columns: 2.1fr 1fr;
        gap: 18px;
      }
      @media (max-width: 960px) {
        .map-layout {
          grid-template-columns: 1fr;
        }
      }
      .map-card {
        padding: 12px !important;
      }
      .map-box {
        height: 520px;
        width: 100%;
        border-radius: 12px;
        overflow: hidden;
      }
      .side-panel {
        display: flex;
        flex-direction: column;
        gap: 16px;
      }
      .status-card {
        padding: 18px !important;
      }
      .valid-card {
        border-left: 4px solid #2d6a4f !important;
      }
      .invalid-card {
        border-left: 4px solid #c62828 !important;
      }
      .sc-title {
        display: flex;
        align-items: center;
        gap: 8px;
        font-weight: 700;
        font-size: 1rem;
        margin-bottom: 8px;
      }
      .valid-card .sc-title {
        color: #1b4332;
      }
      .invalid-card .sc-title {
        color: #b91c1c;
      }
      .sc-dist {
        margin: 0 0 6px;
        font-size: 0.9rem;
      }
      .list-panel {
        padding: 18px !important;
      }
      .lp-title {
        display: block;
        margin-bottom: 10px;
      }
      .parcelle-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 10px 0;
        border-bottom: 1px solid #edf2ef;
        cursor: pointer;
      }
      .parcelle-item:last-child {
        border-bottom: none;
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
          color: res.inStudiedZone ? '#1b4332' : '#b91c1c',
          fillColor: res.inStudiedZone ? '#52b788' : '#ef4444',
          fillOpacity: 0.9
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
      color: '#2d6a4f',
      fillColor: '#52b788',
      fillOpacity: 0.12
    }).addTo(this.map);

    L.circleMarker([z.centerLat, z.centerLon], {
      radius: 7,
      color: '#0d2219',
      fillColor: '#1b4332',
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
        color: '#1b4332',
        fillColor: '#52b788',
        fillOpacity: 0.95
      })
        .bindPopup(
          `<b>${p.name}</b><br>${p.locationName}<br>Superficie : ${p.areaHectares} ha<br>Kc : ${p.orchardKc}`
        )
        .addTo(this.map);
    }
  }
}
