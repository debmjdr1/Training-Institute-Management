import { Routes } from '@angular/router';

export const BATCHES_ROUTES: Routes = [
  {
    path: '',
    title: 'Batches',
    loadComponent: () => import('./batch-list.component').then((m) => m.BatchListComponent)
  },
  {
    path: 'new',
    title: 'Schedule batch',
    loadComponent: () => import('./batch-form.component').then((m) => m.BatchFormComponent)
  },
  {
    path: ':id',
    title: 'Batch detail',
    loadComponent: () => import('./batch-detail.component').then((m) => m.BatchDetailComponent)
  },
  {
    path: ':id/edit',
    title: 'Edit batch',
    loadComponent: () => import('./batch-form.component').then((m) => m.BatchFormComponent)
  }
];
