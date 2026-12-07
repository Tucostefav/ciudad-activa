import type { Type } from '@angular/core';
import type { Routes } from '@angular/router';

import { authGuard } from './guards/auth.guard';
import { roleGuard } from './guards/role.guard';

const reportDetail = (): Promise<Type<unknown>> =>
  import('./pages/reports-detail/reports-detail.page').then((m) => m.ReportsDetailPage);

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'home',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./pages/login/login.page').then((m) => m.LoginPage),
  },
  {
    path: 'register',
    loadComponent: () => import('./pages/register/register.page').then((m) => m.RegisterPage),
  },
  {
    // Pantallas con la barra de pestañas inferior. La ruta no agrega segmento,
    // así que las direcciones siguen siendo /home, /reports, /map, etc.
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./pages/tabs/tabs.page').then((m) => m.TabsPage),
    children: [
      {
        path: 'home',
        loadComponent: () => import('./pages/home/home.page').then((m) => m.HomePage),
      },
      {
        path: 'reports',
        canActivate: [roleGuard],
        data: { roles: ['citizen'] },
        loadComponent: () => import('./pages/reports/reports.page').then((m) => m.ReportsPage),
      },
      {
        path: 'reports/new',
        canActivate: [roleGuard],
        data: { roles: ['citizen'] },
        loadComponent: () => import('./pages/reports-form/reports-form.page').then((m) => m.ReportsFormPage),
      },
      {
        // El ciudadano ve los suyos y el funcionario todos; lo controlan las reglas de Firestore
        path: 'reports/:id',
        loadComponent: reportDetail,
      },
      {
        path: 'management',
        canActivate: [roleGuard],
        data: { roles: ['officer'] },
        loadComponent: () => import('./pages/management/management.page').then((m) => m.ManagementPage),
      },
      {
        path: 'management/:id',
        loadComponent: reportDetail,
      },
      {
        path: 'map',
        loadComponent: () => import('./pages/map/map.page').then((m) => m.MapPage),
      },
      {
        path: 'map/:id',
        loadComponent: reportDetail,
      },
      {
        path: 'admin',
        canActivate: [roleGuard],
        data: { roles: ['admin'] },
        loadComponent: () => import('./pages/admin/admin.page').then((m) => m.AdminPage),
      },
      {
        path: 'profile',
        loadComponent: () => import('./pages/profile/profile.page').then((m) => m.ProfilePage),
      },
    ],
  },
  {
    path: '**',
    redirectTo: 'home',
  },
];
