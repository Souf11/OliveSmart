import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';
import { adminGuard } from './core/admin.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/dashboard/dashboard.component').then((m) => m.DashboardComponent)
  },
  {
    path: 'parcelles',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/parcelles/parcelles.component').then((m) => m.ParcellesComponent)
  },
  {
    path: 'carte',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/map/map.component').then((m) => m.MapComponent)
  },
  {
    path: 'prediction',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/prediction/prediction.component').then((m) => m.PredictionComponent)
  },
  {
    path: 'analytics',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./pages/analytics/analytics.component').then((m) => m.AnalyticsComponent)
  },
  {
    path: 'data',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/data/data.component').then((m) => m.DataComponent)
  },
  {
    path: 'models',
    canActivate: [adminGuard],
    loadComponent: () => import('./pages/models/models.component').then((m) => m.ModelsComponent)
  },
  {
    path: 'documents',
    canActivate: [adminGuard],
    loadComponent: () =>
      import('./pages/documents/documents.component').then((m) => m.DocumentsComponent)
  },
  { path: '**', redirectTo: 'dashboard' }
];
