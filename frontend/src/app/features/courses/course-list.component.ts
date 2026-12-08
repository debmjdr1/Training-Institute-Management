import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { ToastService } from '../../core/services/toast.service';
import { Course } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-course-list',
  standalone: true,
  imports: [CurrencyPipe, FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="page-title mb-0">Courses</h2>
      <a class="btn btn-primary" routerLink="/courses/new">+ New course</a>
    </div>

    <div class="input-group mb-3" style="max-width:420px;">
      <input type="text" class="form-control" placeholder="Search by title, code or category"
             [(ngModel)]="search" (keyup.enter)="load()">
      <button class="btn btn-outline-secondary" (click)="load()">Search</button>
    </div>

    <div class="card">
      <div class="card-body p-0">
        @if (loading) {
          <p class="p-3 mb-0">Loading…</p>
        } @else if (courses.length === 0) {
          <p class="p-3 mb-0 text-muted">No courses found.</p>
        } @else {
          <table class="table mb-0 align-middle">
            <thead>
              <tr>
                <th>Code</th><th>Title</th><th>Category</th>
                <th class="text-end">Hours</th><th class="text-end">Fee</th>
                <th>Status</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (c of courses; track c.courseId) {
                <tr>
                  <td>{{ c.courseCode }}</td>
                  <td>{{ c.title }}</td>
                  <td>{{ c.category || '-' }}</td>
                  <td class="text-end">{{ c.durationHours }}</td>
                  <td class="text-end">{{ c.fee | currency: 'INR' }}</td>
                  <td><app-status-badge [active]="c.active"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <a class="btn btn-sm btn-outline-secondary" [routerLink]="[c.courseId]">View</a>
                    <a class="btn btn-sm btn-outline-primary" [routerLink]="[c.courseId, 'edit']">Edit</a>
                    <button class="btn btn-sm btn-outline-warning"
                            (click)="askDeactivate(c)" [disabled]="!c.active">Deactivate</button>
                    <button class="btn btn-sm btn-outline-danger" (click)="askDelete(c)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>

    <app-confirm-dialog
      [open]="confirmOpen"
      [title]="confirmTitle"
      [message]="confirmMessage"
      [confirmText]="confirmText"
      (confirm)="runAction()"
      (cancel)="confirmOpen = false">
    </app-confirm-dialog>
  `
})
export class CourseListComponent implements OnInit {
  private courseService = inject(CourseService);
  private toast = inject(ToastService);

  courses: Course[] = [];
  loading = true;
  search = '';

  confirmOpen = false;
  confirmTitle = '';
  confirmMessage = '';
  confirmText = 'Confirm';
  private pendingAction?: () => void;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.courseService.list(this.search).subscribe({
      next: (data) => {
        this.courses = data;
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  askDelete(c: Course): void {
    this.confirmTitle = 'Delete course';
    this.confirmMessage = `Delete "${c.title}"? This is blocked if it has batches.`;
    this.confirmText = 'Delete';
    this.pendingAction = () =>
      this.courseService.delete(c.courseId!).subscribe({
        next: () => {
          this.toast.success('Course deleted');
          this.load();
        }
      });
    this.confirmOpen = true;
  }

  askDeactivate(c: Course): void {
    this.confirmTitle = 'Deactivate course';
    this.confirmMessage = `Mark "${c.title}" inactive? It will not be schedulable.`;
    this.confirmText = 'Deactivate';
    this.pendingAction = () =>
      this.courseService.deactivate(c.courseId!).subscribe({
        next: () => {
          this.toast.success('Course deactivated');
          this.load();
        }
      });
    this.confirmOpen = true;
  }

  runAction(): void {
    this.confirmOpen = false;
    this.pendingAction?.();
  }
}
