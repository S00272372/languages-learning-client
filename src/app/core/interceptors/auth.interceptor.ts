import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { AuthCustomService } from '../auth/auth-custom.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthCustomService);
  const snackBar = inject(MatSnackBar);
  const token = authService.token;

  const isApiCall = req.url.startsWith(environment.apiUri);
  const isAuthCall = req.url.startsWith(`${environment.apiUri}/auth`);

  const authReq =
    token && isApiCall
      ? req.clone({ setHeaders: { Authorization: `Bearer ${token}` } })
      : req;

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && token && !isAuthCall) {
        snackBar.open('Your session has ended, please log in again', 'Close', { duration: 10000 });
        authService.logout();
      }
      return throwError(() => error);
    }),
  );
};
