import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../core/services/dashboard.service';
import { Dashboard } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

interface BarItem {
  label: string;
  value: number;
  colorClass: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [DatePipe, RouterLink, StatusBadgeComponent],
  template: `
    <h2 class="page-title mb-4">Institute Dashboard</h2>

    @if (loading) {
      <p>Loading…</p>
    } @else if (data) {
      <!-- Summary tiles -->
      <div class="row g-3 mb-4">
        <div class="col-6 col-md-3">
          <div class="card text-center p-3">
            <div class="fs-2 fw-bold text-primary">{{ data.activeCourses }}</div>
            <div class="text-muted small">Active courses ({{ data.totalCourses }} total)</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card text-center p-3">
            <div class="fs-2 fw-bold text-primary">{{ data.runningBatches }}</div>
            <div class="text-muted small">Running batches ({{ data.plannedBatches }} planned)</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card text-center p-3">
            <div class="fs-2 fw-bold text-primary">{{ data.activeEnrolments }}</div>
            <div class="text-muted small">Active enrolments ({{ data.totalEnrolments }} total)</div>
          </div>
        </div>
        <div class="col-6 col-md-3">
          <div class="card text-center p-3">
            <div class="fs-2 fw-bold text-primary">{{ data.totalStudents }}</div>
            <div class="text-muted small">Students ({{ data.totalTrainers }} trainers)</div>
          </div>
        </div>
      </div>

      <!-- Charts -->
      <div class="row g-3 mb-4">
        <div class="col-md-6">
          <div class="card h-100">
            <div class="card-header fw-semibold">Records at a glance</div>
            <div class="card-body">
              @for (r of records; track r.label) {
                <div class="mb-3">
                  <div class="d-flex justify-content-between">
                    <span class="small">{{ r.label }}</span>
                    <span class="small fw-semibold">{{ r.value }}</span>
                  </div>
                  <div class="progress" style="height:12px;">
                    <div class="progress-bar {{ r.colorClass }}" role="progressbar"
                         [style.width.%]="pct(r.value, maxRecord)"></div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>

        <div class="col-md-6">
          <div class="card h-100">
            <div class="card-header fw-semibold">Batches by status</div>
            <div class="card-body">
              @for (s of statuses; track s.label) {
                <div class="mb-3">
                  <div class="d-flex justify-content-between">
                    <span class="small">{{ s.label }}</span>
                    <span class="small fw-semibold">{{ s.value }}</span>
                  </div>
                  <div class="progress" style="height:12px;">
                    <div class="progress-bar {{ s.colorClass }}" role="progressbar"
                         [style.width.%]="pct(s.value, maxStatus)"></div>
                  </div>
                </div>
              }
            </div>
          </div>
        </div>
      </div>

      <!-- Upcoming / running batches -->
      <div class="card">
        <div class="card-header fw-semibold">Upcoming and running batches</div>
        <div class="card-body p-0">
          @if (data.upcomingBatches.length === 0) {
            <p class="p-3 mb-0 text-muted">No upcoming batches.</p>
          } @else {
            <table class="table mb-0">
              <thead>
                <tr>
                  <th>Code</th><th>Course</th><th>Trainer</th>
                  <th>Starts</th><th>Mode</th><th>Status</th><th></th>
                </tr>
              </thead>
              <tbody>
                @for (b of data.upcomingBatches; track b.batchId) {
                  <tr>
                    <td>{{ b.batchCode }}</td>
                    <td>{{ b.courseTitle }}</td>
                    <td>{{ b.trainerName }}</td>
                    <td>{{ b.startDate | date: 'mediumDate' }}</td>
                    <td>{{ b.mode }}</td>
                    <td><app-status-badge [status]="b.status"></app-status-badge></td>
                    <td class="text-end">
                      <a class="btn btn-sm btn-outline-primary"
                         [routerLink]="['/batches', b.batchId]">Open</a>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          }
        </div>
      </div>
    }
  `
})
export class DashboardComponent implements OnInit {
  private dashboardService = inject(DashboardService);
  data?: Dashboard;
  loading = true;

  records: BarItem[] = [];
  maxRecord = 0;
  statuses: BarItem[] = [];
  maxStatus = 0;

  ngOnInit(): void {
    this.dashboardService.get().subscribe({
      next: (d) => {
        this.data = d;
        this.buildCharts(d);
        this.loading = false;
      },
      error: () => (this.loading = false)
    });
  }

  private buildCharts(d: Dashboard): void {
    this.records = [
      { label: 'Courses', value: d.totalCourses, colorClass: 'bg-primary' },
      { label: 'Trainers', value: d.totalTrainers, colorClass: 'bg-info' },
      { label: 'Students', value: d.totalStudents, colorClass: 'bg-success' },
      { label: 'Batches', value: d.totalBatches, colorClass: 'bg-warning' },
      { label: 'Enrolments', value: d.totalEnrolments, colorClass: 'bg-secondary' }
    ];
    this.maxRecord = Math.max(1, ...this.records.map((r) => r.value));

    const others = Math.max(0, d.totalBatches - d.plannedBatches - d.runningBatches);
    this.statuses = [
      { label: 'Planned', value: d.plannedBatches, colorClass: 'bg-warning' },
      { label: 'Running', value: d.runningBatches, colorClass: 'bg-success' },
      { label: 'Completed / Cancelled', value: others, colorClass: 'bg-secondary' }
    ];
    this.maxStatus = Math.max(1, ...this.statuses.map((s) => s.value));
  }

  pct(value: number, max: number): number {
    return max > 0 ? Math.round((value / max) * 100) : 0;
  }
}
