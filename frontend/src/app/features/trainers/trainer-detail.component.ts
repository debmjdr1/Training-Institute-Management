import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { TrainerService } from '../../core/services/trainer.service';
import { Trainer } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-trainer-detail',
  standalone: true,
  imports: [RouterLink, StatusBadgeComponent],
  template: `
    @if (trainer) {
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="page-title mb-0">{{ trainer.fullName }}</h2>
        <div class="d-flex gap-2">
          <a class="btn btn-outline-primary" [routerLink]="['/trainers', trainer.trainerId, 'edit']">Edit</a>
          <a class="btn btn-outline-secondary" routerLink="/trainers">Back</a>
        </div>
      </div>
      <div class="card">
        <div class="card-body">
          <dl class="row mb-0">
            <dt class="col-sm-3">Code</dt><dd class="col-sm-9">{{ trainer.trainerCode }}</dd>
            <dt class="col-sm-3">Email</dt><dd class="col-sm-9">{{ trainer.email }}</dd>
            <dt class="col-sm-3">Phone</dt><dd class="col-sm-9">{{ trainer.phone || '-' }}</dd>
            <dt class="col-sm-3">Expertise</dt><dd class="col-sm-9">{{ trainer.expertise || '-' }}</dd>
            <dt class="col-sm-3">Status</dt>
            <dd class="col-sm-9"><app-status-badge [active]="trainer.active"></app-status-badge></dd>
          </dl>
        </div>
      </div>
    } @else {
      <p>Loading…</p>
    }
  `
})
export class TrainerDetailComponent implements OnInit {
  private trainerService = inject(TrainerService);
  private route = inject(ActivatedRoute);
  trainer?: Trainer;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.trainerService.getById(id).subscribe((t) => (this.trainer = t));
  }
}
