import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Batch, BatchSummary, Enrolment } from '../models/models';

@Injectable({ providedIn: 'root' })
export class BatchService {
  private readonly baseUrl = `${environment.apiUrl}/batches`;

  constructor(private http: HttpClient) {}

  list(search?: string): Observable<Batch[]> {
    let params = new HttpParams();
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<Batch[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Batch> {
    return this.http.get<Batch>(`${this.baseUrl}/${id}`);
  }

  create(batch: Batch): Observable<Batch> {
    return this.http.post<Batch>(this.baseUrl, batch);
  }

  update(id: number, batch: Batch): Observable<Batch> {
    return this.http.put<Batch>(`${this.baseUrl}/${id}`, batch);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  cancel(id: number): Observable<Batch> {
    return this.http.patch<Batch>(`${this.baseUrl}/${id}/cancel`, {});
  }

  getRoster(id: number): Observable<Enrolment[]> {
    return this.http.get<Enrolment[]>(`${this.baseUrl}/${id}/roster`);
  }

  getSummary(id: number): Observable<BatchSummary> {
    return this.http.get<BatchSummary>(`${this.baseUrl}/${id}/summary`);
  }
}
