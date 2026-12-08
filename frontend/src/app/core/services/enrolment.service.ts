import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AttendanceRequest, Enrolment, EnrolmentRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class EnrolmentService {
  private readonly baseUrl = `${environment.apiUrl}/enrolments`;

  constructor(private http: HttpClient) {}

  list(search?: string): Observable<Enrolment[]> {
    let params = new HttpParams();
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<Enrolment[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Enrolment> {
    return this.http.get<Enrolment>(`${this.baseUrl}/${id}`);
  }

  enrol(request: EnrolmentRequest): Observable<Enrolment> {
    return this.http.post<Enrolment>(this.baseUrl, request);
  }

  updateAttendance(id: number, request: AttendanceRequest): Observable<Enrolment> {
    return this.http.put<Enrolment>(`${this.baseUrl}/${id}/attendance`, request);
  }

  withdraw(id: number): Observable<Enrolment> {
    return this.http.patch<Enrolment>(`${this.baseUrl}/${id}/withdraw`, {});
  }

  complete(id: number): Observable<Enrolment> {
    return this.http.patch<Enrolment>(`${this.baseUrl}/${id}/complete`, {});
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }
}
