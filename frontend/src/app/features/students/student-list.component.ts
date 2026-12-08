import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { StudentService } from '../../core/services/student.service';
import { ToastService } from '../../core/services/toast.service';
import { Student } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-student-list',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="page-title mb-0">Students</h2>
      <a class="btn btn-primary" routerLink="/students/new">+ New student</a>
    </div>

    <div class="input-group mb-3" style="max-width:420px;">
      <input type="text" class="form-control" placeholder="Search by name, code or email"
             [(ngModel)]="search" (keyup.enter)="load()">
      <button class="btn btn-outline-secondary" (click)="load()">Search</button>
    </div>

    <div class="card">
      <div class="card-body p-0">
        @if (loading) {
          <p class="p-3 mb-0">Loading…</p>
        } @else if (students.length === 0) {
          <p class="p-3 mb-0 text-muted">No students found.</p>
        } @else {
          <table class="table mb-0 align-middle">
            <thead>
              <tr>
                <th>Code</th><th>Name</th><th>Email</th>
                <th>Registered</th><th>Status</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (s of students; track s.studentId) {
                <tr>
                  <td>{{ s.studentCode }}</td>
                  <td>{{ s.fullName }}</td>
                  <td>{{ s.email }}</td>
                  <td>{{ s.registrationDate | date: 'mediumDate' }}</td>
                  <td><app-status-badge [status]="s.status"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <a class="btn btn-sm btn-outline-secondary" [routerLink]="[s.studentId]">View</a>
                    <a class="btn btn-sm btn-outline-primary" [routerLink]="[s.studentId, 'edit']">Edit</a>
                    <button class="btn btn-sm btn-outline-warning"
                            (click)="askDeactivate(s)"
                            [disabled]="s.status === 'INACTIVE'">Deactivate</button>
                    <button class="btn btn-sm btn-outline-danger" (click)="askDelete(s)">Delete</button>
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </div>
    </div>

    <app-confirm-dialog
      [open]="confirmOpen" [title]="confirmTitle" [message]="confirmMessage"
      [confirmText]="confirmText" (confirm)="runAction()" (cancel)="confirmOpen = false">
    </app-confirm-dialog>
  `
})
export class StudentListComponent implements OnInit {
  private studentService = inject(StudentService);
  private toast = inject(ToastService);

  students: Student[] = [];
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
    this.studentService.list(this.search).subscribe({
      next: (data) => {
        this.students = data;
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  askDelete(s: Student): void {
    this.confirmTitle = 'Delete student';
    this.confirmMessage = `Delete "${s.fullName}"? This is blocked if they have enrolments.`;
    this.confirmText = 'Delete';
    this.pendingAction = () =>
      this.studentService.delete(s.studentId!).subscribe({
        next: () => {
          this.toast.success('Student deleted');
          this.load();
        }
      });
    this.confirmOpen = true;
  }

  askDeactivate(s: Student): void {
    this.confirmTitle = 'Deactivate student';
    this.confirmMessage = `Mark "${s.fullName}" inactive? They cannot enrol in new batches.`;
    this.confirmText = 'Deactivate';
    this.pendingAction = () =>
      this.studentService.deactivate(s.studentId!).subscribe({
        next: () => {
          this.toast.success('Student deactivated');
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
