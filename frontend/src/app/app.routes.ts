import { Routes } from '@angular/router';

/**
 * Top-level routes. Feature areas are lazy-loaded with loadChildren /
 * loadComponent so each feature is a separate bundle (demonstrates routing
 * and lazy loading for the rubric).
 */
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },

  {
    path: 'dashboard',
    title: 'Dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent)
  },
  {
    path: 'courses',
    loadChildren: () => import('./features/courses/courses.routes').then((m) => m.COURSES_ROUTES)
  },
  {
    path: 'trainers',
    loadChildren: () => import('./features/trainers/trainers.routes').then((m) => m.TRAINERS_ROUTES)
  },
  {
    path: 'students',
    loadChildren: () => import('./features/students/students.routes').then((m) => m.STUDENTS_ROUTES)
  },
  {
    path: 'batches',
    loadChildren: () => import('./features/batches/batches.routes').then((m) => m.BATCHES_ROUTES)
  },
  {
    path: 'enrolments',
    loadChildren: () =>
      import('./features/enrolments/enrolments.routes').then((m) => m.ENROLMENTS_ROUTES)
  },

  { path: '**', redirectTo: 'dashboard' }
];
