import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-course-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title mb-4">{{ isEdit ? 'Edit course' : 'New course' }}</h2>

    <form [formGroup]="form" (ngSubmit)="submit()" class="card p-4" style="max-width:640px;">
      <div class="mb-3">
        <label class="form-label required">Course code</label>
        <input class="form-control" formControlName="courseCode" maxlength="30">
        @if (invalid('courseCode')) {
          <div class="field-error">Code is required (max 30 characters).</div>
        }
      </div>

      <div class="mb-3">
        <label class="form-label required">Title</label>
        <input class="form-control" formControlName="title" maxlength="150">
        @if (invalid('title')) {
          <div class="field-error">Title is required.</div>
        }
      </div>

      <div class="mb-3">
        <label class="form-label">Category</label>
        <input class="form-control" formControlName="category" maxlength="80">
      </div>

      <div class="row">
        <div class="col-md-6 mb-3">
          <label class="form-label required">Duration (hours)</label>
          <input type="number" class="form-control" formControlName="durationHours" min="1">
          @if (invalid('durationHours')) {
            <div class="field-error">Duration must be at least 1.</div>
          }
        </div>
        <div class="col-md-6 mb-3">
          <label class="form-label required">Fee (INR)</label>
          <input type="number" class="form-control" formControlName="fee" min="0" step="0.01">
          @if (invalid('fee')) {
            <div class="field-error">Fee must be 0 or more.</div>
          }
        </div>
      </div>

      <div class="mb-3">
        <label class="form-label">Description</label>
        <textarea class="form-control" formControlName="description" rows="3" maxlength="500"></textarea>
      </div>

      <div class="form-check mb-3">
        <input type="checkbox" class="form-check-input" id="active" formControlName="active">
        <label class="form-check-label" for="active">Active</label>
      </div>

      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-primary" [disabled]="saving">
          {{ saving ? 'Saving…' : 'Save' }}
        </button>
        <a class="btn btn-outline-secondary" routerLink="/courses">Cancel</a>
      </div>
    </form>
  `
})
export class CourseFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private courseService = inject(CourseService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEdit = false;
  saving = false;
  private id?: number;

  form = this.fb.group({
    courseCode: ['', [Validators.required, Validators.maxLength(30)]],
    title: ['', [Validators.required, Validators.maxLength(150)]],
    category: ['', [Validators.maxLength(80)]],
    durationHours: [null as number | null, [Validators.required, Validators.min(1)]],
    fee: [null as number | null, [Validators.required, Validators.min(0)]],
    description: ['', [Validators.maxLength(500)]],
    active: [true]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.id = Number(idParam);
      this.courseService.getById(this.id).subscribe((c) => this.form.patchValue(c));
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
      ? this.courseService.update(this.id!, payload)
      : this.courseService.create(payload);

    req.subscribe({
      next: () => {
        this.toast.success(`Course ${this.isEdit ? 'updated' : 'created'}`);
        this.router.navigate(['/courses']);
      },
      error: () => (this.saving = false)
    });
  }
}
