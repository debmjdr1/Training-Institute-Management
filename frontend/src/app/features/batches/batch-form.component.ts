import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { BatchService } from '../../core/services/batch.service';
import { CourseService } from '../../core/services/course.service';
import { TrainerService } from '../../core/services/trainer.service';
import { ToastService } from '../../core/services/toast.service';
import { BATCH_MODES, BATCH_STATUSES, Course, Trainer } from '../../core/models/models';

@Component({
  selector: 'app-batch-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title mb-4">{{ isEdit ? 'Edit batch' : 'Schedule batch' }}</h2>

    <form [formGroup]="form" (ngSubmit)="submit()" class="card p-4" style="max-width:720px;">
      <div class="mb-3">
        <label class="form-label required">Batch code</label>
        <input class="form-control" formControlName="batchCode" maxlength="30">
        @if (invalid('batchCode')) {
          <div class="field-error">Code is required (max 30).</div>
        }
      </div>

      <div class="row">
        <div class="col-md-6 mb-3">
          <label class="form-label required">Course</label>
          <select class="form-select" formControlName="courseId">
            <option [ngValue]="null" disabled>Select a course</option>
            @for (c of courses; track c.courseId) {
              <option [ngValue]="c.courseId">{{ c.title }} ({{ c.courseCode }})</option>
            }
          </select>
          @if (invalid('courseId')) {
            <div class="field-error">Course is required.</div>
          }
        </div>
        <div class="col-md-6 mb-3">
          <label class="form-label required">Trainer</label>
          <select class="form-select" formControlName="trainerId">
            <option [ngValue]="null" disabled>Select a trainer</option>
            @for (t of trainers; track t.trainerId) {
              <option [ngValue]="t.trainerId">{{ t.fullName }} ({{ t.trainerCode }})</option>
            }
          </select>
          @if (invalid('trainerId')) {
            <div class="field-error">Trainer is required.</div>
          }
        </div>
      </div>

      <div class="row">
        <div class="col-md-6 mb-3">
          <label class="form-label required">Start date</label>
          <input type="date" class="form-control" formControlName="startDate">
          @if (invalid('startDate')) {
            <div class="field-error">Start date is required.</div>
          }
        </div>
        <div class="col-md-6 mb-3">
          <label class="form-label required">End date</label>
          <input type="date" class="form-control" formControlName="endDate">
          @if (invalid('endDate')) {
            <div class="field-error">End date is required.</div>
          }
          @if (form.errors?.['dateOrder']) {
            <div class="field-error">End date cannot be before start date.</div>
          }
        </div>
      </div>

      <div class="row">
        <div class="col-md-4 mb-3">
          <label class="form-label required">Mode</label>
          <select class="form-select" formControlName="mode">
            <option [ngValue]="null" disabled>Select</option>
            @for (m of modes; track m) {
              <option [ngValue]="m">{{ m }}</option>
            }
          </select>
          @if (invalid('mode')) {
            <div class="field-error">Mode is required.</div>
          }
        </div>
        <div class="col-md-4 mb-3">
          <label class="form-label required">Capacity</label>
          <input type="number" class="form-control" formControlName="capacity" min="1">
          @if (invalid('capacity')) {
            <div class="field-error">Capacity must be at least 1.</div>
          }
        </div>
        <div class="col-md-4 mb-3">
          <label class="form-label">Status</label>
          <select class="form-select" formControlName="status">
            @for (s of statuses; track s) {
              <option [ngValue]="s">{{ s }}</option>
            }
          </select>
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label">Venue address</label>
        <input class="form-control" formControlName="venueAddress" maxlength="250"
               placeholder="Shown on a Google Map on the batch detail page">
      </div>

      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-primary" [disabled]="saving">
          {{ saving ? 'Saving…' : 'Save' }}
        </button>
        <a class="btn btn-outline-secondary" routerLink="/batches">Cancel</a>
      </div>
    </form>
  `
})
export class BatchFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private batchService = inject(BatchService);
  private courseService = inject(CourseService);
  private trainerService = inject(TrainerService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  modes = BATCH_MODES;
  statuses = BATCH_STATUSES;
  courses: Course[] = [];
  trainers: Trainer[] = [];

  isEdit = false;
  saving = false;
  private id?: number;

  form = this.fb.group(
    {
      batchCode: ['', [Validators.required, Validators.maxLength(30)]],
      courseId: [null as number | null, [Validators.required]],
      trainerId: [null as number | null, [Validators.required]],
      startDate: ['', [Validators.required]],
      endDate: ['', [Validators.required]],
      mode: [null as string | null, [Validators.required]],
      capacity: [null as number | null, [Validators.required, Validators.min(1)]],
      status: ['PLANNED'],
      venueAddress: ['', [Validators.maxLength(250)]]
    },
    { validators: [dateOrderValidator] }
  );

  ngOnInit(): void {
    this.courseService.list().subscribe((c) => (this.courses = c));
    this.trainerService.list().subscribe((t) => (this.trainers = t));

    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.id = Number(idParam);
      this.batchService.getById(this.id).subscribe((b) => this.form.patchValue(b));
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
    const payload = this.form.getRawValue() as any;
    const req = this.isEdit
      ? this.batchService.update(this.id!, payload)
      : this.batchService.create(payload);

    req.subscribe({
      next: () => {
        this.toast.success(`Batch ${this.isEdit ? 'updated' : 'scheduled'}`);
        this.router.navigate(['/batches']);
      },
      error: () => (this.saving = false)
    });
  }
}

/** Cross-field validator: end date must be on or after start date. */
function dateOrderValidator(group: any) {
  const start = group.get('startDate')?.value;
  const end = group.get('endDate')?.value;
  if (start && end && end < start) {
    return { dateOrder: true };
  }
  return null;
}
