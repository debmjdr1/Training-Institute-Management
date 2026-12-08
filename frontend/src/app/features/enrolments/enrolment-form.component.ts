import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { EnrolmentService } from '../../core/services/enrolment.service';
import { StudentService } from '../../core/services/student.service';
import { BatchService } from '../../core/services/batch.service';
import { ToastService } from '../../core/services/toast.service';
import { Batch, BatchSummary, Student } from '../../core/models/models';

@Component({
  selector: 'app-enrolment-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title mb-4">Enrol student</h2>

    <form [formGroup]="form" (ngSubmit)="submit()" class="card p-4" style="max-width:640px;">
      <div class="mb-3">
        <label class="form-label required">Student</label>
        <select class="form-select" formControlName="studentId">
          <option [ngValue]="null" disabled>Select a student</option>
          @for (s of students; track s.studentId) {
            <option [ngValue]="s.studentId">{{ s.fullName }} ({{ s.studentCode }})</option>
          }
        </select>
        @if (invalid('studentId')) {
          <div class="field-error">Student is required.</div>
        }
      </div>

      <div class="mb-3">
        <label class="form-label required">Batch</label>
        <select class="form-select" formControlName="batchId" (change)="onBatchChange()">
          <option [ngValue]="null" disabled>Select a batch</option>
          @for (b of batches; track b.batchId) {
            <option [ngValue]="b.batchId">{{ b.batchCode }} — {{ b.courseTitle }}</option>
          }
        </select>
        @if (invalid('batchId')) {
          <div class="field-error">Batch is required.</div>
        }
      </div>

      @if (summary) {
        <div class="alert" [class.alert-success]="summary.seatsLeft > 0"
             [class.alert-warning]="summary.seatsLeft === 0">
          <strong>{{ summary.batchCode }}</strong>:
          {{ summary.enrolledCount }} / {{ summary.capacity }} enrolled,
          {{ summary.seatsLeft }} seat(s) left,
          {{ summary.waitlistedCount }} waitlisted.
          @if (summary.seatsLeft === 0) {
            <div class="mt-1">This batch is full. Tick "join waitlist" to add anyway.</div>
          }
        </div>
      }

      <div class="form-check mb-3">
        <input type="checkbox" class="form-check-input" id="waitlist" formControlName="waitlistIfFull">
        <label class="form-check-label" for="waitlist">Join waitlist if the batch is full</label>
      </div>

      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-primary" [disabled]="saving">
          {{ saving ? 'Enrolling…' : 'Enrol' }}
        </button>
        <a class="btn btn-outline-secondary" routerLink="/enrolments">Cancel</a>
      </div>
    </form>
  `
})
export class EnrolmentFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private enrolmentService = inject(EnrolmentService);
  private studentService = inject(StudentService);
  private batchService = inject(BatchService);
  private toast = inject(ToastService);
  private router = inject(Router);

  students: Student[] = [];
  batches: Batch[] = [];
  summary?: BatchSummary;
  saving = false;

  form = this.fb.group({
    studentId: [null as number | null, [Validators.required]],
    batchId: [null as number | null, [Validators.required]],
    waitlistIfFull: [false]
  });

  ngOnInit(): void {
    this.studentService.list().subscribe((s) => (this.students = s));
    this.batchService.list().subscribe((b) => (this.batches = b));
  }

  onBatchChange(): void {
    const batchId = this.form.get('batchId')!.value;
    if (batchId) {
      this.batchService.getSummary(batchId).subscribe((s) => (this.summary = s));
    } else {
      this.summary = undefined;
    }
  }

  invalid(field: string): boolean {
    const c = this.form.get(field);
    return !!c && c.invalid && (c.dirty || c.touched);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saving = true;
    this.enrolmentService.enrol(this.form.getRawValue() as any).subscribe({
      next: (e) => {
        this.toast.success(`Student enrolled (${e.status})`);
        this.router.navigate(['/enrolments']);
      },
      error: () => (this.saving = false)
    });
  }
}
