import { Component, OnInit, inject } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CourseService } from '../../core/services/course.service';
import { Course } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-course-detail',
  standalone: true,
  imports: [CurrencyPipe, RouterLink, StatusBadgeComponent],
  template: `
    @if (course) {
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="page-title mb-0">{{ course.title }}</h2>
        <div class="d-flex gap-2">
          <a class="btn btn-outline-primary" [routerLink]="['/courses', course.courseId, 'edit']">Edit</a>
          <a class="btn btn-outline-secondary" routerLink="/courses">Back</a>
        </div>
      </div>
      <div class="card">
        <div class="card-body">
          <dl class="row mb-0">
            <dt class="col-sm-3">Code</dt><dd class="col-sm-9">{{ course.courseCode }}</dd>
            <dt class="col-sm-3">Category</dt><dd class="col-sm-9">{{ course.category || '-' }}</dd>
            <dt class="col-sm-3">Duration</dt><dd class="col-sm-9">{{ course.durationHours }} hours</dd>
            <dt class="col-sm-3">Fee</dt><dd class="col-sm-9">{{ course.fee | currency: 'INR' }}</dd>
            <dt class="col-sm-3">Status</dt>
            <dd class="col-sm-9"><app-status-badge [active]="course.active"></app-status-badge></dd>
            <dt class="col-sm-3">Description</dt>
            <dd class="col-sm-9">{{ course.description || '-' }}</dd>
          </dl>
        </div>
      </div>
    } @else {
      <p>Loading…</p>
    }
  `
})
export class CourseDetailComponent implements OnInit {
  private courseService = inject(CourseService);
  private route = inject(ActivatedRoute);
  course?: Course;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.courseService.getById(id).subscribe((c) => (this.course = c));
  }
}
