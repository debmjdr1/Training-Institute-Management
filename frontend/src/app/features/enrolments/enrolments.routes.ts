import { Routes } from '@angular/router';

export const ENROLMENTS_ROUTES: Routes = [
  {
    path: '',
    title: 'Enrolments',
    loadComponent: () => import('./enrolment-list.component').then((m) => m.EnrolmentListComponent)
  },
  {
    path: 'new',
    title: 'Enrol student',
    loadComponent: () => import('./enrolment-form.component').then((m) => m.EnrolmentFormComponent)
  }
];
