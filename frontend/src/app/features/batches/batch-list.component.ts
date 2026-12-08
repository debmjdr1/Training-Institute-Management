import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BatchService } from '../../core/services/batch.service';
import { ToastService } from '../../core/services/toast.service';
import { Batch } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-batch-list',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="page-title mb-0">Batches</h2>
      <a class="btn btn-primary" routerLink="/batches/new">+ Schedule batch</a>
    </div>

    <div class="input-group mb-3" style="max-width:420px;">
      <input type="text" class="form-control" placeholder="Search by code, course or trainer"
             [(ngModel)]="search" (keyup.enter)="load()">
      <button class="btn btn-outline-secondary" (click)="load()">Search</button>
    </div>

    <div class="card">
      <div class="card-body p-0">
        @if (loading) {
          <p class="p-3 mb-0">Loading…</p>
        } @else if (batches.length === 0) {
          <p class="p-3 mb-0 text-muted">No batches found.</p>
        } @else {
          <table class="table mb-0 align-middle">
            <thead>
              <tr>
                <th>Code</th><th>Course</th><th>Trainer</th><th>Dates</th>
                <th>Mode</th><th class="text-end">Cap.</th><th>Status</th>
                <th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (b of batches; track b.batchId) {
                <tr>
                  <td>{{ b.batchCode }}</td>
                  <td>{{ b.courseTitle }}</td>
                  <td>{{ b.trainerName }}</td>
                  <td>{{ b.startDate | date: 'mediumDate' }} – {{ b.endDate | date: 'mediumDate' }}</td>
                  <td>{{ b.mode }}</td>
                  <td class="text-end">{{ b.capacity }}</td>
                  <td><app-status-badge [status]="b.status"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <a class="btn btn-sm btn-outline-secondary" [routerLink]="[b.batchId]">View</a>
                    <a class="btn btn-sm btn-outline-primary" [routerLink]="[b.batchId, 'edit']">Edit</a>
                    <button class="btn btn-sm btn-outline-warning"
                            (click)="askCancel(b)"
                            [disabled]="b.status === 'CANCELLED'">Cancel</button>
                    <button class="btn btn-sm btn-outline-danger" (click)="askDelete(b)">Delete</button>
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
export class BatchListComponent implements OnInit {
  private batchService = inject(BatchService);
  private toast = inject(ToastService);

  batches: Batch[] = [];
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
    this.batchService.list(this.search).subscribe({
      next: (data) => {
        this.batches = data;
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  askDelete(b: Batch): void {
    this.confirmTitle = 'Delete batch';
    this.confirmMessage = `Delete "${b.batchCode}"? This is blocked if it has enrolments.`;
    this.confirmText = 'Delete';
    this.pendingAction = () =>
      this.batchService.delete(b.batchId!).subscribe({
        next: () => {
          this.toast.success('Batch deleted');
          this.load();
        }
      });
    this.confirmOpen = true;
  }

  askCancel(b: Batch): void {
    this.confirmTitle = 'Cancel batch';
    this.confirmMessage = `Mark "${b.batchCode}" cancelled? It will no longer accept enrolments.`;
    this.confirmText = 'Cancel batch';
    this.pendingAction = () =>
      this.batchService.cancel(b.batchId!).subscribe({
        next: () => {
          this.toast.success('Batch cancelled');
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
