import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { StudentService } from '../../core/services/student.service';
import { ToastService } from '../../core/services/toast.service';
import { STUDENT_STATUSES } from '../../core/models/models';

@Component({
  selector: 'app-student-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title mb-4">{{ isEdit ? 'Edit student' : 'New student' }}</h2>

    <form [formGroup]="form" (ngSubmit)="submit()" class="card p-4" style="max-width:640px;">
      <div class="mb-3">
        <label class="form-label required">Student code</label>
        <input class="form-control" formControlName="studentCode" maxlength="30">
        @if (invalid('studentCode')) {
          <div class="field-error">Code is required (max 30).</div>
        }
      </div>

      <div class="mb-3">
        <label class="form-label required">Full name</label>
        <input class="form-control" formControlName="fullName" maxlength="120">
        @if (invalid('fullName')) {
          <div class="field-error">Name is required.</div>
        }
      </div>

      <div class="mb-3">
        <label class="form-label required">Email</label>
        <input type="email" class="form-control" formControlName="email" maxlength="120">
        @if (invalid('email')) {
          <div class="field-error">A valid email is required.</div>
        }
      </div>

      <div class="row">
        <div class="col-md-6 mb-3">
          <label class="form-label">Phone</label>
          <input class="form-control" formControlName="phone">
          @if (invalid('phone')) {
            <div class="field-error">Phone must be 7-20 digits.</div>
          }
        </div>
        <div class="col-md-6 mb-3">
          <label class="form-label">Qualification</label>
          <input class="form-control" formControlName="qualification" maxlength="120">
        </div>
      </div>

      <div class="row">
        <div class="col-md-6 mb-3">
          <label class="form-label required">Registration date</label>
          <input type="date" class="form-control" formControlName="registrationDate">
          @if (invalid('registrationDate')) {
            <div class="field-error">Registration date is required.</div>
          }
        </div>
        <div class="col-md-6 mb-3">
          <label class="form-label">Status</label>
          <select class="form-select" formControlName="status">
            @for (st of statuses; track st) {
              <option [value]="st">{{ st }}</option>
            }
          </select>
        </div>
      </div>

      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-primary" [disabled]="saving">
          {{ saving ? 'Saving…' : 'Save' }}
        </button>
        <a class="btn btn-outline-secondary" routerLink="/students">Cancel</a>
      </div>
    </form>
  `
})
export class StudentFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private studentService = inject(StudentService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  statuses = STUDENT_STATUSES;
  isEdit = false;
  saving = false;
  private id?: number;

  form = this.fb.group({
    studentCode: ['', [Validators.required, Validators.maxLength(30)]],
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    phone: ['', [Validators.pattern(/^$|^[0-9+\-\s]{7,20}$/)]],
    qualification: ['', [Validators.maxLength(120)]],
    registrationDate: ['', [Validators.required]],
    status: ['ACTIVE']
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.id = Number(idParam);
      this.studentService.getById(this.id).subscribe((s) => this.form.patchValue(s));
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
      ? this.studentService.update(this.id!, payload)
      : this.studentService.create(payload);

    req.subscribe({
      next: () => {
        this.toast.success(`Student ${this.isEdit ? 'updated' : 'created'}`);
        this.router.navigate(['/students']);
      },
      error: () => (this.saving = false)
    });
  }
}
