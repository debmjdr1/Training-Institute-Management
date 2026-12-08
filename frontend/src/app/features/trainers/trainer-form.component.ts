import { Component, OnInit, inject } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { TrainerService } from '../../core/services/trainer.service';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-trainer-form',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <h2 class="page-title mb-4">{{ isEdit ? 'Edit trainer' : 'New trainer' }}</h2>

    <form [formGroup]="form" (ngSubmit)="submit()" class="card p-4" style="max-width:640px;">
      <div class="mb-3">
        <label class="form-label required">Trainer code</label>
        <input class="form-control" formControlName="trainerCode" maxlength="30">
        @if (invalid('trainerCode')) {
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

      <div class="mb-3">
        <label class="form-label">Phone</label>
        <input class="form-control" formControlName="phone">
        @if (invalid('phone')) {
          <div class="field-error">Phone must be 7-20 digits.</div>
        }
      </div>

      <div class="mb-3">
        <label class="form-label">Expertise</label>
        <input class="form-control" formControlName="expertise" maxlength="150">
      </div>

      <div class="form-check mb-3">
        <input type="checkbox" class="form-check-input" id="active" formControlName="active">
        <label class="form-check-label" for="active">Active</label>
      </div>

      <div class="d-flex gap-2">
        <button type="submit" class="btn btn-primary" [disabled]="saving">
          {{ saving ? 'Saving…' : 'Save' }}
        </button>
        <a class="btn btn-outline-secondary" routerLink="/trainers">Cancel</a>
      </div>
    </form>
  `
})
export class TrainerFormComponent implements OnInit {
  private fb = inject(FormBuilder);
  private trainerService = inject(TrainerService);
  private toast = inject(ToastService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  isEdit = false;
  saving = false;
  private id?: number;

  form = this.fb.group({
    trainerCode: ['', [Validators.required, Validators.maxLength(30)]],
    fullName: ['', [Validators.required, Validators.maxLength(120)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(120)]],
    phone: ['', [Validators.pattern(/^$|^[0-9+\-\s]{7,20}$/)]],
    expertise: ['', [Validators.maxLength(150)]],
    active: [true]
  });

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.isEdit = true;
      this.id = Number(idParam);
      this.trainerService.getById(this.id).subscribe((t) => this.form.patchValue(t));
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
      ? this.trainerService.update(this.id!, payload)
      : this.trainerService.create(payload);

    req.subscribe({
      next: () => {
        this.toast.success(`Trainer ${this.isEdit ? 'updated' : 'created'}`);
        this.router.navigate(['/trainers']);
      },
      error: () => (this.saving = false)
    });
  }
}
