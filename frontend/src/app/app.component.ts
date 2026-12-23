import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatSidenavModule } from '@angular/material/sidenav';
import { MatListModule } from '@angular/material/list';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { AuthService } from './core/auth.service';

interface NavItem {
  label: string;
  icon: string;
  route: string;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive,
    MatToolbarModule,
    MatSidenavModule,
    MatListModule,
    MatIconModule,
    MatButtonModule
  ],
  template: `
    @if (auth.isLoggedIn()) {
      <mat-sidenav-container class="app-container">
        <mat-sidenav mode="side" opened class="app-sidenav">
          <div class="brand">
            <mat-icon>water_drop</mat-icon>
            <span>OliveSmart</span>
          </div>
          <div class="zone-pill">Zone étudiée : Marrakech</div>
          <mat-nav-list>
            @for (item of navItems; track item.route) {
              <a mat-list-item [routerLink]="item.route" routerLinkActive="active-link">
                <mat-icon matListItemIcon>{{ item.icon }}</mat-icon>
                <span matListItemTitle>{{ item.label }}</span>
              </a>
            }
          </mat-nav-list>
        </mat-sidenav>

        <mat-sidenav-content>
          <mat-toolbar color="primary">
            <span>OliveSmart Marrakech — Irrigation intelligente</span>
            <span class="spacer"></span>
            <span class="farmer-name">{{ auth.farmer()?.fullName }}</span>
            <button mat-icon-button (click)="auth.logout()" title="Déconnexion">
              <mat-icon>logout</mat-icon>
            </button>
          </mat-toolbar>
          <div class="content-area">
            <router-outlet></router-outlet>
          </div>
        </mat-sidenav-content>
      </mat-sidenav-container>
    } @else {
      <router-outlet></router-outlet>
    }
  `,
  styles: [
    `
      .app-container {
        height: 100vh;
      }
      .app-sidenav {
        width: 250px;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 16px 16px 6px;
        font-size: 1.25rem;
        font-weight: 500;
        color: #3f51b5;
      }
      .zone-pill {
        margin: 0 16px 10px;
        padding: 4px 8px;
        border-radius: 4px;
        background: #e8f5e9;
        color: #1b5e20;
        font-size: 0.78rem;
        font-weight: 500;
      }
      .content-area {
        padding: 16px;
      }
      .farmer-name {
        font-size: 0.9rem;
        margin-right: 8px;
      }
      .active-link {
        background-color: rgba(63, 81, 181, 0.12);
      }
      .active-link mat-icon {
        color: #3f51b5;
      }
    `
  ]
})
export class AppComponent {
  readonly auth = inject(AuthService);

  readonly navItems: NavItem[] = [
    { label: 'Tableau de bord', icon: 'dashboard', route: '/dashboard' },
    { label: 'Exploitations', icon: 'agriculture', route: '/parcelles' },
    { label: 'Carte Marrakech', icon: 'map', route: '/carte' },
    { label: 'Prédiction & Historique', icon: 'insights', route: '/prediction' },
    { label: 'Statistiques', icon: 'analytics', route: '/analytics' },
    { label: 'Données météo', icon: 'table_chart', route: '/data' },
    { label: 'Modèles DL', icon: 'model_training', route: '/models' },
    { label: 'Documents', icon: 'description', route: '/documents' }
  ];
}
