import { Component, OnInit, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TrainerService } from '../../core/services/trainer.service';
import { ToastService } from '../../core/services/toast.service';
import { Trainer } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/confirm-dialog.component';

@Component({
  selector: 'app-trainer-list',
  standalone: true,
  imports: [FormsModule, RouterLink, StatusBadgeComponent, ConfirmDialogComponent],
  template: `
    <div class="d-flex justify-content-between align-items-center mb-3">
      <h2 class="page-title mb-0">Trainers</h2>
      <a class="btn btn-primary" routerLink="/trainers/new">+ New trainer</a>
    </div>

    <div class="input-group mb-3" style="max-width:420px;">
      <input type="text" class="form-control" placeholder="Search by name, code, email or expertise"
             [(ngModel)]="search" (keyup.enter)="load()">
      <button class="btn btn-outline-secondary" (click)="load()">Search</button>
    </div>

    <div class="card">
      <div class="card-body p-0">
        @if (loading) {
          <p class="p-3 mb-0">Loading…</p>
        } @else if (trainers.length === 0) {
          <p class="p-3 mb-0 text-muted">No trainers found.</p>
        } @else {
          <table class="table mb-0 align-middle">
            <thead>
              <tr>
                <th>Code</th><th>Name</th><th>Email</th><th>Expertise</th>
                <th>Status</th><th class="text-end">Actions</th>
              </tr>
            </thead>
            <tbody>
              @for (t of trainers; track t.trainerId) {
                <tr>
                  <td>{{ t.trainerCode }}</td>
                  <td>{{ t.fullName }}</td>
                  <td>{{ t.email }}</td>
                  <td>{{ t.expertise || '-' }}</td>
                  <td><app-status-badge [active]="t.active"></app-status-badge></td>
                  <td class="text-end text-nowrap">
                    <a class="btn btn-sm btn-outline-secondary" [routerLink]="[t.trainerId]">View</a>
                    <a class="btn btn-sm btn-outline-primary" [routerLink]="[t.trainerId, 'edit']">Edit</a>
                    <button class="btn btn-sm btn-outline-warning"
                            (click)="askDeactivate(t)" [disabled]="!t.active">Deactivate</button>
                    <button class="btn btn-sm btn-outline-danger" (click)="askDelete(t)">Delete</button>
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
export class TrainerListComponent implements OnInit {
  private trainerService = inject(TrainerService);
  private toast = inject(ToastService);

  trainers: Trainer[] = [];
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
    this.trainerService.list(this.search).subscribe({
      next: (data) => {
        this.trainers = data;
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  askDelete(t: Trainer): void {
    this.confirmTitle = 'Delete trainer';
    this.confirmMessage = `Delete "${t.fullName}"? This is blocked if assigned to batches.`;
    this.confirmText = 'Delete';
    this.pendingAction = () =>
      this.trainerService.delete(t.trainerId!).subscribe({
        next: () => {
          this.toast.success('Trainer deleted');
          this.load();
        }
      });
    this.confirmOpen = true;
  }

  askDeactivate(t: Trainer): void {
    this.confirmTitle = 'Deactivate trainer';
    this.confirmMessage = `Mark "${t.fullName}" inactive? They cannot be assigned to new batches.`;
    this.confirmText = 'Deactivate';
    this.pendingAction = () =>
      this.trainerService.deactivate(t.trainerId!).subscribe({
        next: () => {
          this.toast.success('Trainer deactivated');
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
