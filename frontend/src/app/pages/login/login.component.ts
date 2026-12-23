import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatTabsModule } from '@angular/material/tabs';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatTabsModule,
    MatIconModule,
    MatProgressSpinnerModule
  ],
  template: `
    <div class="auth-shell">
      <!-- Hero left panel -->
      <section class="hero-panel">
        <div class="hero-glow"></div>
        <div class="hero-content">
          <div class="brand-row">
            <div class="brand-icon"><mat-icon>eco</mat-icon></div>
            <span>OliveSmart</span>
          </div>

          <h1>L’irrigation de précision pour les oliveraies de Marrakech</h1>
          <p class="hero-desc">
            Pilotez vos exploitations, validez leur appartenance à la zone d'entraînement
            et obtenez des recommandations journalières en eau propulsées par le Deep Learning
            et le modèle FAO-56.
          </p>

          <div class="feature-list">
            <div class="feature-item">
              <mat-icon>verified_user</mat-icon>
              <div>
                <strong>Validation géographique stricte</strong>
                <span>Périmètre contrôlé Marrakech–Haouz (30 km)</span>
              </div>
            </div>
            <div class="feature-item">
              <mat-icon>water_drop</mat-icon>
              <div>
                <strong>Besoins en mm/j, m³/j et L/arbre/j</strong>
                <span>Conversion automatique selon la surface et la densité</span>
              </div>
            </div>
            <div class="feature-item">
              <mat-icon>insights</mat-icon>
              <div>
                <strong>Historique &amp; Analytique temps réel</strong>
                <span>GraphQL, courbes d'évolution et comparaison de modèles</span>
              </div>
            </div>
          </div>

          <div class="hero-stats">
            <div>
              <div class="hs-val">R² 0.99</div>
              <div class="hs-lbl">hybrid_xgboost</div>
            </div>
            <div>
              <div class="hs-val">30 km</div>
              <div class="hs-lbl">Zone Marrakech</div>
            </div>
            <div>
              <div class="hs-val">7</div>
              <div class="hs-lbl">Microservices</div>
            </div>
          </div>
        </div>
      </section>

      <!-- Auth card right panel -->
      <section class="form-panel">
        <div class="auth-card">
          <div class="auth-title-block">
            <h2>Bienvenue sur OliveSmart</h2>
            <p>Connectez-vous pour accéder à vos exploitations</p>
          </div>

          <mat-tab-group animationDuration="200ms" class="auth-tabs">
            <mat-tab label="Connexion">
              <form (ngSubmit)="onLogin()" class="auth-form">
                <mat-form-field appearance="outline">
                  <mat-label>Adresse email</mat-label>
                  <mat-icon matPrefix>mail_outline</mat-icon>
                  <input matInput type="email" [(ngModel)]="loginEmail" name="loginEmail" required />
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Mot de passe</mat-label>
                  <mat-icon matPrefix>lock_outline</mat-icon>
                  <input matInput type="password" [(ngModel)]="loginPassword" name="loginPassword" required />
                </mat-form-field>

                @if (errorMsg()) {
                  <div class="error-box">
                    <mat-icon>error_outline</mat-icon>
                    <span>{{ errorMsg() }}</span>
                  </div>
                }

                <button mat-raised-button color="primary" type="submit" class="submit-btn" [disabled]="loading()">
                  @if (loading()) {
                    <mat-spinner diameter="20"></mat-spinner>
                  } @else {
                    Se connecter
                  }
                </button>

                <div class="divider"><span>ou</span></div>

                <button mat-stroked-button type="button" class="demo-btn" (click)="fillDemo()">
                  <mat-icon>auto_awesome</mat-icon>
                  Remplir le compte démo (Ahmed – Marrakech)
                </button>
              </form>
            </mat-tab>

            <mat-tab label="Créer un compte">
              <form (ngSubmit)="onRegister()" class="auth-form">
                <mat-form-field appearance="outline">
                  <mat-label>Nom complet</mat-label>
                  <mat-icon matPrefix>person_outline</mat-icon>
                  <input matInput [(ngModel)]="regName" name="regName" required />
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Email</mat-label>
                  <mat-icon matPrefix>mail_outline</mat-icon>
                  <input matInput type="email" [(ngModel)]="regEmail" name="regEmail" required />
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Mot de passe (min. 6 caractères)</mat-label>
                  <mat-icon matPrefix>lock_outline</mat-icon>
                  <input matInput type="password" [(ngModel)]="regPassword" name="regPassword" required />
                </mat-form-field>

                <mat-form-field appearance="outline">
                  <mat-label>Téléphone (optionnel)</mat-label>
                  <mat-icon matPrefix>phone</mat-icon>
                  <input matInput [(ngModel)]="regPhone" name="regPhone" />
                </mat-form-field>

                @if (errorMsg()) {
                  <div class="error-box">
                    <mat-icon>error_outline</mat-icon>
                    <span>{{ errorMsg() }}</span>
                  </div>
                }

                <button mat-raised-button color="primary" type="submit" class="submit-btn" [disabled]="loading()">
                  Créer mon compte agriculteur
                </button>
              </form>
            </mat-tab>
          </mat-tab-group>
        </div>
      </section>
    </div>
  `,
  styles: [
    `
      .auth-shell {
        min-height: 100vh;
        display: grid;
        grid-template-columns: 1.15fr 1fr;
        background: var(--os-bg);
      }
      @media (max-width: 960px) {
        .auth-shell {
          grid-template-columns: 1fr;
        }
        .hero-panel {
          display: none;
        }
      }
      .hero-panel {
        position: relative;
        overflow: hidden;
        background: linear-gradient(145deg, #0b1f16 0%, #1b4332 55%, #2d6a4f 100%);
        color: #ffffff;
        padding: 56px 52px;
        display: flex;
        align-items: center;
      }
      .hero-glow {
        position: absolute;
        width: 460px;
        height: 460px;
        border-radius: 50%;
        background: radial-gradient(circle, rgba(82, 183, 136, 0.35) 0%, transparent 70%);
        top: -120px;
        right: -120px;
        pointer-events: none;
      }
      .hero-content {
        position: relative;
        z-index: 1;
        max-width: 520px;
      }
      .brand-row {
        display: flex;
        align-items: center;
        gap: 12px;
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 1.35rem;
        font-weight: 800;
        margin-bottom: 36px;
      }
      .brand-icon {
        width: 44px;
        height: 44px;
        border-radius: 12px;
        background: rgba(82, 183, 136, 0.25);
        border: 1px solid rgba(149, 213, 178, 0.4);
        display: flex;
        align-items: center;
        justify-content: center;
        color: #95d5b2;
      }
      .hero-panel h1 {
        color: #ffffff;
        font-size: 2.35rem;
        font-weight: 800;
        line-height: 1.18;
        margin: 0 0 18px;
      }
      .hero-desc {
        color: rgba(216, 243, 220, 0.85);
        font-size: 1rem;
        line-height: 1.65;
        margin: 0 0 34px;
      }
      .feature-list {
        display: flex;
        flex-direction: column;
        gap: 18px;
        margin-bottom: 40px;
      }
      .feature-item {
        display: flex;
        align-items: flex-start;
        gap: 14px;
      }
      .feature-item mat-icon {
        color: #74c69d;
        background: rgba(255, 255, 255, 0.08);
        padding: 8px;
        border-radius: 10px;
        width: 40px;
        height: 40px;
      }
      .feature-item strong {
        display: block;
        font-size: 0.95rem;
        margin-bottom: 2px;
      }
      .feature-item span {
        font-size: 0.83rem;
        color: rgba(216, 243, 220, 0.72);
      }
      .hero-stats {
        display: grid;
        grid-template-columns: repeat(3, 1fr);
        gap: 16px;
        padding-top: 24px;
        border-top: 1px solid rgba(255, 255, 255, 0.14);
      }
      .hs-val {
        font-family: 'Plus Jakarta Sans', sans-serif;
        font-size: 1.4rem;
        font-weight: 800;
        color: #95d5b2;
      }
      .hs-lbl {
        font-size: 0.78rem;
        color: rgba(216, 243, 220, 0.7);
      }
      .form-panel {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 32px;
      }
      .auth-card {
        width: 100%;
        max-width: 440px;
        background: #ffffff;
        border-radius: 20px;
        border: 1px solid var(--os-border);
        box-shadow: 0 20px 50px rgba(15, 41, 32, 0.08);
        padding: 34px 32px;
      }
      .auth-title-block h2 {
        margin: 0 0 6px;
        font-size: 1.5rem;
        font-weight: 800;
      }
      .auth-title-block p {
        margin: 0 0 20px;
        color: var(--os-muted);
        font-size: 0.9rem;
      }
      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding-top: 20px;
      }
      .auth-form mat-icon[matPrefix] {
        color: var(--os-muted);
        margin-right: 6px;
      }
      .submit-btn {
        height: 46px;
        font-size: 0.95rem;
      }
      .divider {
        display: flex;
        align-items: center;
        text-align: center;
        color: var(--os-muted);
        font-size: 0.8rem;
        margin: 4px 0;
      }
      .divider::before,
      .divider::after {
        content: '';
        flex: 1;
        border-bottom: 1px solid var(--os-border);
      }
      .divider span {
        padding: 0 12px;
      }
      .demo-btn {
        height: 42px;
        color: var(--os-primary-mid) !important;
        border-color: #b7d7c5 !important;
        background: #f4faf6 !important;
      }
      .error-box {
        display: flex;
        align-items: center;
        gap: 8px;
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #b91c1c;
        padding: 10px 12px;
        border-radius: 10px;
        font-size: 0.84rem;
      }
      .error-box mat-icon {
        font-size: 18px;
        width: 18px;
        height: 18px;
      }
    `
  ]
})
export class LoginComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  loginEmail = '';
  loginPassword = '';
  regName = '';
  regEmail = '';
  regPassword = '';
  regPhone = '';

  readonly loading = signal(false);
  readonly errorMsg = signal<string | null>(null);

  fillDemo(): void {
    this.loginEmail = 'ahmed@olivesmart.ma';
    this.loginPassword = 'olive123';
  }

  onLogin(): void {
    this.errorMsg.set(null);
    this.loading.set(true);
    this.auth.login(this.loginEmail, this.loginPassword).subscribe({
      next: () => {
        this.loading.set(false);
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMsg.set(this.formatError(err, 'Identifiants invalides.'));
      }
    });
  }

  onRegister(): void {
    this.errorMsg.set(null);
    this.loading.set(true);
    this.auth
      .register({
        fullName: this.regName,
        email: this.regEmail,
        password: this.regPassword,
        phone: this.regPhone
      })
      .subscribe({
        next: () => {
          this.loading.set(false);
          this.router.navigate(['/dashboard']);
        },
        error: (err) => {
          this.loading.set(false);
          this.errorMsg.set(this.formatError(err, "Échec de l'inscription."));
        }
      });
  }

  private formatError(err: any, fallback: string): string {
    if (err?.status === 503 || err?.status === 502 || err?.status === 0) {
      return 'Le service d’authentification est en cours de démarrage (Eureka). Veuillez patienter quelques secondes et réessayer.';
    }
    return err?.error?.message || fallback;
  }
}
