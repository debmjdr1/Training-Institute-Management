import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { ApiError } from '../models/models';
import { ToastService } from '../services/toast.service';

/**
 * Functional HTTP interceptor. Turns backend ApiError bodies into readable
 * toast messages, then re-throws so components can still react if needed.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const toast = inject(ToastService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse) => {
      let message = 'Something went wrong. Please try again.';

      if (err.status === 0) {
        message = 'Cannot reach the server. Is the Spring Boot API running on port 8080?';
      } else if (err.error && typeof err.error === 'object') {
        const api = err.error as ApiError;
        if (api.fieldErrors && Object.keys(api.fieldErrors).length > 0) {
          message = Object.entries(api.fieldErrors)
            .map(([field, msg]) => `${field}: ${msg}`)
            .join(' | ');
        } else if (api.message) {
          message = api.message;
        }
      } else if (typeof err.error === 'string' && err.error.trim().length > 0) {
        message = err.error;
      }

      toast.error(message);
      return throwError(() => err);
    })
  );
};
