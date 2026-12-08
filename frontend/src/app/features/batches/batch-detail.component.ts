import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
import { BatchService } from '../../core/services/batch.service';
import { EnrolmentService } from '../../core/services/enrolment.service';
import { ToastService } from '../../core/services/toast.service';
import { environment } from '../../../environments/environment';
import { Batch, BatchSummary, Enrolment } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-batch-detail',
  standalone: true,
  imports: [DatePipe, FormsModule, RouterLink, StatusBadgeComponent],
  template: `
    @if (batch) {
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="page-title mb-0">{{ batch.batchCode }} — {{ batch.courseTitle }}</h2>
        <div class="d-flex gap-2">
          <a class="btn btn-outline-primary" [routerLink]="['/batches', batch.batchId, 'edit']">Edit</a>
          <a class="btn btn-outline-secondary" routerLink="/batches">Back</a>
        </div>
      </div>

      <!-- Summary -->
      @if (summary) {
        <div class="row g-3 mb-4">
          <div class="col-6 col-md-3">
            <div class="card text-center p-3">
              <div class="fs-3 fw-bold text-primary">{{ summary.enrolledCount }}</div>
              <div class="small text-muted">Enrolled</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card text-center p-3">
              <div class="fs-3 fw-bold" [class.text-danger]="summary.seatsLeft === 0"
                   [class.text-success]="summary.seatsLeft > 0">{{ summary.seatsLeft }}</div>
              <div class="small text-muted">Seats left of {{ summary.capacity }}</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card text-center p-3">
              <div class="fs-3 fw-bold text-warning">{{ summary.waitlistedCount }}</div>
              <div class="small text-muted">Waitlisted</div>
            </div>
          </div>
          <div class="col-6 col-md-3">
            <div class="card text-center p-3">
              <div class="fs-3 fw-bold text-primary">{{ summary.averageAttendance }}%</div>
              <div class="small text-muted">Avg attendance</div>
            </div>
          </div>
        </div>
      }

      <div class="row g-4">
        <!-- Details -->
        <div class="col-lg-6">
          <div class="card h-100">
            <div class="card-header fw-semibold">Batch details</div>
            <div class="card-body">
              <dl class="row mb-0">
                <dt class="col-sm-4">Trainer</dt><dd class="col-sm-8">{{ batch.trainerName }}</dd>
                <dt class="col-sm-4">Dates</dt>
                <dd class="col-sm-8">{{ batch.startDate | date: 'mediumDate' }} –
                  {{ batch.endDate | date: 'mediumDate' }}</dd>
                <dt class="col-sm-4">Mode</dt><dd class="col-sm-8">{{ batch.mode }}</dd>
                <dt class="col-sm-4">Status</dt>
                <dd class="col-sm-8"><app-status-badge [status]="batch.status"></app-status-badge></dd>
                <dt class="col-sm-4">Venue</dt><dd class="col-sm-8">{{ batch.venueAddress || '-' }}</dd>
              </dl>
            </div>
          </div>
        </div>

        <!-- Google Maps venue (additional feature) -->
        <div class="col-lg-6">
          <div class="card h-100">
            <div class="card-header fw-semibold">Venue location (Google Maps)</div>
            <div class="card-body">
              @if (mapUrl) {
                <iframe
                  [src]="mapUrl"
                  width="100%" height="260" style="border:0;"
                  loading="lazy" referrerpolicy="no-referrer-when-downgrade"
                  title="Batch venue map"></iframe>
              } @else {
                <p class="text-muted mb-0">
                  No venue address set. Add one on the edit page to see it on a map.
                </p>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Roster + attendance -->
      <div class="card mt-4">
        <div class="card-header fw-semibold d-flex justify-content-between align-items-center">
          <span>Roster</span>
          <a class="btn btn-sm btn-primary" routerLink="/enrolments/new">+ Enrol student</a>
        </div>
        <div class="card-body p-0">
          @if (roster.length === 0) {
            <p class="p-3 mb-0 text-muted">No enrolments yet.</p>
          } @else {
            <table class="table mb-0 align-middle">
              <thead>
                <tr>
                  <th>Student</th><th>Code</th><th>Status</th>
                  <th style="width:160px;">Attendance %</th><th>Remarks</th>
                  <th class="text-end">Actions</th>
                </tr>
              </thead>
              <tbody>
                @for (e of roster; track e.enrolmentId) {
                  <tr>
                    <td>{{ e.studentName }}</td>
                    <td>{{ e.studentCode }}</td>
                    <td><app-status-badge [status]="e.status"></app-status-badge></td>
                    <td>
                      <input type="number" class="form-control form-control-sm"
                             min="0" max="100" step="0.01"
                             [(ngModel)]="edits[e.enrolmentId!].attendancePercentage">
                    </td>
                    <td>
                      <input class="form-control form-control-sm"
                             [(ngModel)]="edits[e.enrolmentId!].remarks" maxlength="250">
                    </td>
                    <td class="text-end text-nowrap">
                      <button class="btn btn-sm btn-outline-primary"
                              (click)="saveAttendance(e)">Save</button>
                      <button class="btn btn-sm btn-outline-danger"
                              (click)="withdraw(e)"
                              [disabled]="e.status === 'WITHDRAWN'">Withdraw</button>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      </div>
    } @else {
      <p>Loading…</p>
    }
  `
})
export class BatchDetailComponent implements OnInit {
  private batchService = inject(BatchService);
  private enrolmentService = inject(EnrolmentService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private sanitizer = inject(DomSanitizer);

  batch?: Batch;
  summary?: BatchSummary;
  roster: Enrolment[] = [];
  mapUrl?: SafeResourceUrl;
  edits: { [id: number]: { attendancePercentage: number | null; remarks: string } } = {};

  private id!: number;

  ngOnInit(): void {
    this.id = Number(this.route.snapshot.paramMap.get('id'));
    this.loadAll();
  }

  private loadAll(): void {
    this.batchService.getById(this.id).subscribe((b) => {
      this.batch = b;
      this.buildMap(b.venueAddress);
    });
    this.batchService.getSummary(this.id).subscribe((s) => (this.summary = s));
    this.loadRoster();
  }

  private loadRoster(): void {
    this.batchService.getRoster(this.id).subscribe((list) => {
      this.roster = list;
      this.edits = {};
      for (const e of list) {
        this.edits[e.enrolmentId!] = {
          attendancePercentage: e.attendancePercentage ?? null,
          remarks: e.remarks ?? ''
        };
      }
    });
  }

  private buildMap(address?: string): void {
    if (!address) {
      this.mapUrl = undefined;
      return;
    }
    const q = encodeURIComponent(address);
    const key = environment.googleMapsApiKey;
    // With a key, use the official Google Maps Embed API; otherwise the
    // keyless maps.google.com embed, which works without an API key.
    const url = key
      ? `https://www.google.com/maps/embed/v1/place?key=${key}&q=${q}`
      : `https://maps.google.com/maps?q=${q}&z=15&output=embed`;
    this.mapUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }

  saveAttendance(e: Enrolment): void {
    const edit = this.edits[e.enrolmentId!];
    if (edit.attendancePercentage === null || edit.attendancePercentage === undefined) {
      this.toast.error('Enter an attendance percentage first');
      return;
    }
    this.enrolmentService
      .updateAttendance(e.enrolmentId!, {
        attendancePercentage: edit.attendancePercentage,
        remarks: edit.remarks
      })
      .subscribe({
        next: () => {
          this.toast.success('Attendance saved');
          this.batchService.getSummary(this.id).subscribe((s) => (this.summary = s));
        }
      });
  }

  withdraw(e: Enrolment): void {
    this.enrolmentService.withdraw(e.enrolmentId!).subscribe({
      next: () => {
        this.toast.success('Enrolment withdrawn; a waitlisted student is promoted if present');
        this.loadRoster();
        this.batchService.getSummary(this.id).subscribe((s) => (this.summary = s));
      }
    });
  }
}
