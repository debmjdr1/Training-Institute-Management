import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav class="navbar navbar-expand-lg navbar-dark" style="background-color:#1f5673;">
      <div class="container">
        <a class="navbar-brand fw-semibold" routerLink="/dashboard">Training Institute</a>
        <button class="navbar-toggler" type="button" data-bs-toggle="collapse"
                data-bs-target="#nav" aria-controls="nav" aria-expanded="false"
                aria-label="Toggle navigation">
          <span class="navbar-toggler-icon"></span>
        </button>
        <div class="collapse navbar-collapse" id="nav">
          <ul class="navbar-nav ms-auto">
            <li class="nav-item">
              <a class="nav-link" routerLink="/dashboard" routerLinkActive="active">Dashboard</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/courses" routerLinkActive="active">Courses</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/trainers" routerLinkActive="active">Trainers</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/students" routerLinkActive="active">Students</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/batches" routerLinkActive="active">Batches</a>
            </li>
            <li class="nav-item">
              <a class="nav-link" routerLink="/enrolments" routerLinkActive="active">Enrolments</a>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  `
})
export class NavbarComponent {}
