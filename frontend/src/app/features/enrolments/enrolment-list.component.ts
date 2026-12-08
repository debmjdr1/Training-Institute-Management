import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { EnrolmentService } from '../../core/services/enrolment.service';
import { ToastService } from '../../core/services/toast.service';
import { Enrolment } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-enrolment-list',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="page-title mb-0">Enrolments</h2>
      <a class="btn btn-primary" routerLink="/enrolments/new">+ Enrol student</a>
    </div>

    <div class="input-group mb-3" style="max-width:420px;">
      <input type="text" class="form-control" placeholder="Search by student or batch code"
             [(ngModel)]="search" (keyup.enter)="load()">
      <button class="btn btn-outline-secondary" (click)="load()">Search</button>
    </div>

    <div class="card">
      <div class="card-body p-0">
        @if (loading) {
          <p class="p-3 mb-0">Loading…</p>
        } @else if (enrolments.length === 0) {
          <p class="p-3 mb-0 text-muted">No enrolments found.</p>
        } @else {
          <table class="table mb-0 align-middle">
            <thead>
              <tr>
                <th>Student</th><th>Batch</th><th>Course</th>
                <th>Date</th><th class="text-end">Attendance</th>
                <th>Status</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (e of enrolments; track e.enrolmentId) {
                <tr>
                  <td>{{ e.studentName }} <span class="text-muted small">({{ e.studentCode }})</span></td>
                  <td>{{ e.batchCode }}</td>
                  <td>{{ e.courseTitle }}</td>
                  <td>{{ e.enrolmentDate | date: 'mediumDate' }}</td>
                  <td class="text-end">
                    {{ e.attendancePercentage != null ? e.attendancePercentage + '%' : '-' }}
                  </td>
                  <td><app-status-badge [status]="e.status"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <button class="btn btn-sm btn-outline-danger"
                            (click)="askWithdraw(e)"
                            [disabled]="e.status === 'WITHDRAWN'">Withdraw</button>
                    <button class="btn btn-sm btn-outline-secondary" (click)="askDelete(e)">Delete</button>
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
export class EnrolmentListComponent implements OnInit {
  private enrolmentService = inject(EnrolmentService);
  private toast = inject(ToastService);

  enrolments: Enrolment[] = [];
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
    this.enrolmentService.list(this.search).subscribe({
      next: (data) => {
        this.enrolments = data;
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  askWithdraw(e: Enrolment): void {
    this.confirmTitle = 'Withdraw enrolment';
    this.confirmMessage = `Withdraw ${e.studentName} from ${e.batchCode}? The seat is freed.`;
    this.confirmText = 'Withdraw';
    this.pendingAction = () =>
      this.enrolmentService.withdraw(e.enrolmentId!).subscribe({
        next: () => {
          this.toast.success('Enrolment withdrawn');
          this.load();
        }
      });
    this.confirmOpen = true;
  }

  askDelete(e: Enrolment): void {
    this.confirmTitle = 'Delete enrolment';
    this.confirmMessage = `Permanently delete the enrolment record for ${e.studentName}?`;
    this.confirmText = 'Delete';
    this.pendingAction = () =>
      this.enrolmentService.delete(e.enrolmentId!).subscribe({
        next: () => {
          this.toast.success('Enrolment deleted');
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
