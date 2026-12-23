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
    <div class="auth-wrapper">
      <mat-card class="auth-card">
        <div class="auth-header">
          <mat-icon class="logo-icon">water_drop</mat-icon>
          <h1>OliveSmart Marrakech</h1>
          <p class="subtitle">
            Gestion intelligente de l'irrigation des exploitations oléicoles
            dans la zone étudiée de Marrakech
          </p>
        </div>

        <mat-tab-group>
          <mat-tab label="Connexion">
            <form (ngSubmit)="onLogin()" class="auth-form">
              <mat-form-field appearance="outline">
                <mat-label>Email</mat-label>
                <input matInput type="email" [(ngModel)]="loginEmail" name="loginEmail" required />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Mot de passe</mat-label>
                <input matInput type="password" [(ngModel)]="loginPassword" name="loginPassword" required />
              </mat-form-field>

              @if (errorMsg()) {
                <div class="error-box">{{ errorMsg() }}</div>
              }

              <button mat-raised-button color="primary" type="submit" [disabled]="loading()">
                @if (loading()) {
                  <mat-spinner diameter="20"></mat-spinner>
                } @else {
                  Se connecter
                }
              </button>

              <button mat-stroked-button type="button" (click)="fillDemo()">
                <mat-icon>person</mat-icon>
                Utiliser le compte démo (Ahmed - Marrakech)
              </button>
            </form>
          </mat-tab>

          <mat-tab label="Créer un compte">
            <form (ngSubmit)="onRegister()" class="auth-form">
              <mat-form-field appearance="outline">
                <mat-label>Nom complet</mat-label>
                <input matInput [(ngModel)]="regName" name="regName" required />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Email</mat-label>
                <input matInput type="email" [(ngModel)]="regEmail" name="regEmail" required />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Mot de passe (min. 6 caractères)</mat-label>
                <input matInput type="password" [(ngModel)]="regPassword" name="regPassword" required />
              </mat-form-field>

              <mat-form-field appearance="outline">
                <mat-label>Téléphone (optionnel)</mat-label>
                <input matInput [(ngModel)]="regPhone" name="regPhone" />
              </mat-form-field>

              @if (errorMsg()) {
                <div class="error-box">{{ errorMsg() }}</div>
              }

              <button mat-raised-button color="primary" type="submit" [disabled]="loading()">
                S'inscrire
              </button>
            </form>
          </mat-tab>
        </mat-tab-group>
      </mat-card>
    </div>
  `,
  styles: [
    `
      .auth-wrapper {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #e8eaf6 0%, #e8f5e9 100%);
        padding: 16px;
      }
      .auth-card {
        width: 100%;
        max-width: 440px;
        padding: 24px;
      }
      .auth-header {
        text-align: center;
        margin-bottom: 16px;
      }
      .logo-icon {
        font-size: 40px;
        width: 40px;
        height: 40px;
        color: #3f51b5;
      }
      .auth-header h1 {
        margin: 8px 0 4px;
        font-size: 1.5rem;
      }
      .subtitle {
        font-size: 0.85rem;
        color: rgba(0, 0, 0, 0.65);
        margin: 0;
      }
      .auth-form {
        display: flex;
        flex-direction: column;
        gap: 12px;
        padding-top: 16px;
      }
      .error-box {
        background: #ffebee;
        color: #c62828;
        padding: 10px 12px;
        border-radius: 4px;
        font-size: 0.85rem;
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
        this.errorMsg.set(err?.error?.message || 'Identifiants invalides.');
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
          this.errorMsg.set(err?.error?.message || "Échec de l'inscription.");
        }
      });
  }
}
