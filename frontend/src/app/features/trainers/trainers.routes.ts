import { Routes } from '@angular/router';

export const TRAINERS_ROUTES: Routes = [
  {
    path: '',
    title: 'Trainers',
    loadComponent: () => import('./trainer-list.component').then((m) => m.TrainerListComponent)
  },
  {
    path: 'new',
    title: 'New trainer',
    loadComponent: () => import('./trainer-form.component').then((m) => m.TrainerFormComponent)
  },
  {
    path: ':id',
    title: 'Trainer detail',
    loadComponent: () => import('./trainer-detail.component').then((m) => m.TrainerDetailComponent)
  },
  {
    path: ':id/edit',
    title: 'Edit trainer',
    loadComponent: () => import('./trainer-form.component').then((m) => m.TrainerFormComponent)
  }
];
