import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { Trainer } from '../models/models';

@Injectable({ providedIn: 'root' })
export class TrainerService {
  private readonly baseUrl = `${environment.apiUrl}/trainers`;

  constructor(private http: HttpClient) {}

  list(search?: string): Observable<Trainer[]> {
    let params = new HttpParams();
    if (search) {
      params = params.set('search', search);
    }
    return this.http.get<Trainer[]>(this.baseUrl, { params });
  }

  getById(id: number): Observable<Trainer> {
    return this.http.get<Trainer>(`${this.baseUrl}/${id}`);
  }

  create(trainer: Trainer): Observable<Trainer> {
    return this.http.post<Trainer>(this.baseUrl, trainer);
  }

  update(id: number, trainer: Trainer): Observable<Trainer> {
    return this.http.put<Trainer>(`${this.baseUrl}/${id}`, trainer);
  }

  delete(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  deactivate(id: number): Observable<Trainer> {
    return this.http.patch<Trainer>(`${this.baseUrl}/${id}/deactivate`, {});
  }
}
