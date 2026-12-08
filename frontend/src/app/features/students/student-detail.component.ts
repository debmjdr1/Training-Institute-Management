import { Component, OnInit, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { StudentService } from '../../core/services/student.service';
import { Student } from '../../core/models/models';
import { StatusBadgeComponent } from '../../shared/status-badge.component';

@Component({
  selector: 'app-student-detail',
  standalone: true,
  imports: [DatePipe, RouterLink, StatusBadgeComponent],
  template: `
    @if (student) {
      <div class="d-flex justify-content-between align-items-center mb-3">
        <h2 class="page-title mb-0">{{ student.fullName }}</h2>
        <div class="d-flex gap-2">
          <a class="btn btn-outline-primary" [routerLink]="['/students', student.studentId, 'edit']">Edit</a>
          <a class="btn btn-outline-secondary" routerLink="/students">Back</a>
        </div>
      </div>
      <div class="card">
        <div class="card-body">
          <dl class="row mb-0">
            <dt class="col-sm-3">Code</dt><dd class="col-sm-9">{{ student.studentCode }}</dd>
            <dt class="col-sm-3">Email</dt><dd class="col-sm-9">{{ student.email }}</dd>
            <dt class="col-sm-3">Phone</dt><dd class="col-sm-9">{{ student.phone || '-' }}</dd>
            <dt class="col-sm-3">Qualification</dt><dd class="col-sm-9">{{ student.qualification || '-' }}</dd>
            <dt class="col-sm-3">Registered</dt>
            <dd class="col-sm-9">{{ student.registrationDate | date: 'mediumDate' }}</dd>
            <dt class="col-sm-3">Status</dt>
            <dd class="col-sm-9"><app-status-badge [status]="student.status"></app-status-badge></dd>
          </dl>
        </div>
      </div>
    } @else {
      <p>Loading…</p>
    }
  `
})
export class StudentDetailComponent implements OnInit {
  private studentService = inject(StudentService);
  private route = inject(ActivatedRoute);
  student?: Student;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    this.studentService.getById(id).subscribe((s) => (this.student = s));
  }
}
