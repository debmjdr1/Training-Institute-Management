import { Routes } from '@angular/router';

export const STUDENTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Students',
    loadComponent: () => import('./student-list.component').then((m) => m.StudentListComponent)
  },
  {
    path: 'new',
    title: 'New student',
    loadComponent: () => import('./student-form.component').then((m) => m.StudentFormComponent)
  },
  {
    path: ':id',
    title: 'Student detail',
    loadComponent: () => import('./student-detail.component').then((m) => m.StudentDetailComponent)
  },
  {
    path: ':id/edit',
    title: 'Edit student',
    loadComponent: () => import('./student-form.component').then((m) => m.StudentFormComponent)
  }
];
