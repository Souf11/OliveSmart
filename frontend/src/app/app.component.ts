import { Component, computed, inject } from '@angular/core';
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
  adminOnly?: boolean;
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
            <div class="brand-logo">
              <mat-icon>eco</mat-icon>
            </div>
            <div>
              <div class="brand-name">OliveSmart</div>
              <div class="brand-sub">Smart Irrigation AI</div>
            </div>
          </div>

          <div class="zone-chip">
            <span class="pulse-dot"></span>
            <span>Marrakech–Haouz · 30 km</span>
          </div>

          <div class="nav-label">NAVIGATION</div>
          <nav class="nav-list">
            @for (item of visibleNavItems(); track item.route) {
              <a
                class="nav-item"
                [routerLink]="item.route"
                routerLinkActive="active-link"
              >
                <mat-icon>{{ item.icon }}</mat-icon>
                <span>{{ item.label }}</span>
              </a>
            }
          </nav>

          <div class="sidenav-footer">
            <div class="model-pill">
              <mat-icon>verified</mat-icon>
              <div>
                <div class="mp-title">Modèle actif</div>
                <div class="mp-sub">hybrid_xgboost · FAO-56</div>
              </div>
            </div>
          </div>
        </mat-sidenav>

        <mat-sidenav-content class="main-shell">
          <header class="topbar">
            <div class="topbar-left">
              <span class="topbar-title">Plateforme d'irrigation intelligente</span>
              <span class="topbar-badge">Zone validée</span>
            </div>
            <div class="topbar-right">
              <div class="user-pill">
                <div class="avatar">{{ initials() }}</div>
                <div class="user-info">
                  <div class="user-name">{{ auth.farmer()?.fullName }}</div>
                  <div class="user-role">{{ auth.isAdmin() ? 'Administrateur' : 'Agriculteur · Marrakech' }}</div>
                </div>
              </div>
              <button mat-icon-button class="logout-btn" (click)="auth.logout()" title="Déconnexion">
                <mat-icon>logout</mat-icon>
              </button>
            </div>
          </header>

          <main class="content-area">
            <router-outlet></router-outlet>
          </main>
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
        background: var(--os-bg);
      }
      .app-sidenav {
        width: 264px;
        background: linear-gradient(180deg, #0d2219 0%, #143326 100%);
        color: #e6f4ec;
        border-right: none;
        display: flex;
        flex-direction: column;
        padding: 18px 14px;
      }
      .brand {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 4px 6px 18px;
      }
      .brand-logo {
        width: 42px;
        height: 42px;
        border-radius: 12px;
        background: linear-gradient(135deg, #52b788 0%, #2d6a4f 100%);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #ffffff;
        box-shadow: 0 6px 16px rgba(82, 183, 136, 0.3);
      }
      .brand-name {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 1.2rem;
        font-weight: 800;
        color: #ffffff;
        line-height: 1.1;
      }
      .brand-sub {
        font-size: 0.72rem;
        color: #95d5b2;
        letter-spacing: 0.04em;
        margin-top: 2px;
      }
      .zone-chip {
        display: flex;
        align-items: center;
        gap: 8px;
        background: rgba(82, 183, 136, 0.14);
        border: 1px solid rgba(149, 213, 178, 0.25);
        color: #d8f3dc;
        padding: 8px 12px;
        border-radius: 10px;
        font-size: 0.78rem;
        font-weight: 600;
        margin-bottom: 22px;
      }
      .pulse-dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: #52b788;
        box-shadow: 0 0 0 4px rgba(82, 183, 136, 0.25);
      }
      .nav-label {
        font-size: 0.68rem;
        font-weight: 700;
        letter-spacing: 0.1em;
        color: rgba(216, 243, 220, 0.45);
        padding: 0 12px 8px;
      }
      .nav-list {
        display: flex;
        flex-direction: column;
        gap: 4px;
        flex: 1;
      }
      .nav-item {
        display: flex;
        align-items: center;
        gap: 12px;
        padding: 10px 14px;
        border-radius: 10px;
        color: rgba(230, 244, 236, 0.78);
        text-decoration: none;
        font-size: 0.9rem;
        font-weight: 500;
        transition: all 0.18s ease;
      }
      .nav-item mat-icon {
        font-size: 20px;
        width: 20px;
        height: 20px;
        color: rgba(149, 213, 178, 0.75);
      }
      .nav-item:hover {
        background: rgba(82, 183, 136, 0.12);
        color: #ffffff;
      }
      .nav-item.active-link {
        background: linear-gradient(90deg, rgba(82, 183, 136, 0.28) 0%, rgba(82, 183, 136, 0.1) 100%);
        color: #ffffff;
        font-weight: 600;
        box-shadow: inset 3px 0 0 #52b788;
      }
      .nav-item.active-link mat-icon {
        color: #74c69d;
      }
      .sidenav-footer {
        margin-top: auto;
        padding-top: 16px;
        border-top: 1px solid rgba(255, 255, 255, 0.08);
      }
      .model-pill {
        display: flex;
        align-items: center;
        gap: 10px;
        background: rgba(255, 255, 255, 0.06);
        padding: 10px 12px;
        border-radius: 10px;
        color: #d8f3dc;
      }
      .model-pill mat-icon {
        color: #74c69d;
        font-size: 20px;
        width: 20px;
        height: 20px;
      }
      .mp-title {
        font-size: 0.72rem;
        color: rgba(216, 243, 220, 0.6);
      }
      .mp-sub {
        font-size: 0.78rem;
        font-weight: 600;
        color: #ffffff;
      }
      .main-shell {
        display: flex;
        flex-direction: column;
        background: var(--os-bg);
      }
      .topbar {
        height: 68px;
        background: rgba(255, 255, 255, 0.88);
        backdrop-filter: blur(12px);
        border-bottom: 1px solid var(--os-border);
        padding: 0 28px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        position: sticky;
        top: 0;
        z-index: 10;
      }
      .topbar-left {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .topbar-title {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-weight: 700;
        font-size: 1.02rem;
        color: var(--os-primary);
      }
      .topbar-badge {
        background: var(--os-accent-soft);
        color: var(--os-primary-mid);
        font-size: 0.72rem;
        font-weight: 700;
        padding: 4px 10px;
        border-radius: 999px;
      }
      .topbar-right {
        display: flex;
        align-items: center;
        gap: 12px;
      }
      .user-pill {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 4px 12px 4px 4px;
        background: #f3f7f4;
        border: 1px solid var(--os-border);
        border-radius: 999px;
      }
      .avatar {
        width: 34px;
        height: 34px;
        border-radius: 50%;
        background: linear-gradient(135deg, #1b4332, #40916c);
        color: #ffffff;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 0.8rem;
        font-weight: 700;
      }
      .user-name {
        font-size: 0.84rem;
        font-weight: 600;
        color: var(--os-text);
        line-height: 1.1;
      }
      .user-role {
        font-size: 0.7rem;
        color: var(--os-muted);
      }
      .logout-btn {
        color: var(--os-muted);
      }
      .logout-btn:hover {
        color: #c62828;
        background: #ffebee;
      }
      .content-area {
        flex: 1;
        overflow-y: auto;
      }
    `
  ]
})
export class AppComponent {
  readonly auth = inject(AuthService);

  readonly initials = computed(() => {
    const name = this.auth.farmer()?.fullName || 'AG';
    return name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((s) => s[0].toUpperCase())
      .join('');
  });

  readonly navItems: NavItem[] = [
    { label: 'Tableau de bord', icon: 'space_dashboard', route: '/dashboard' },
    { label: 'Exploitations', icon: 'agriculture', route: '/parcelles' },
    { label: 'Carte Marrakech', icon: 'map', route: '/carte' },
    { label: 'Prédiction & Historique', icon: 'water_drop', route: '/prediction' },
    { label: 'Statistiques', icon: 'bar_chart', route: '/analytics' },
    { label: 'Données météo', icon: 'wb_sunny', route: '/data', adminOnly: true },
    { label: 'Modèles DL', icon: 'psychology', route: '/models', adminOnly: true },
    { label: 'Documents', icon: 'description', route: '/documents', adminOnly: true }
  ];

  readonly visibleNavItems = computed(() =>
    this.navItems.filter((item) => !item.adminOnly || this.auth.isAdmin())
  );
}
