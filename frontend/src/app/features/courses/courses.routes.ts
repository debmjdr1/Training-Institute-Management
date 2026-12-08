import { Routes } from '@angular/router';

export const COURSES_ROUTES: Routes = [
  {
    path: '',
    title: 'Courses',
    loadComponent: () => import('./course-list.component').then((m) => m.CourseListComponent)
  },
  {
    path: 'new',
    title: 'New course',
    loadComponent: () => import('./course-form.component').then((m) => m.CourseFormComponent)
  },
  {
    path: ':id',
    title: 'Course detail',
    loadComponent: () => import('./course-detail.component').then((m) => m.CourseDetailComponent)
  },
  {
    path: ':id/edit',
    title: 'Edit course',
    loadComponent: () => import('./course-form.component').then((m) => m.CourseFormComponent)
  }
];
