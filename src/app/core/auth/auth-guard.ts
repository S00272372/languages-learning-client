import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthCustomService } from './auth-custom.service';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthCustomService);
  const router = inject(Router);

  if (authService.isAuthenticated()) {
    return true;
  }
  //send the user to login and remember where they wanted to go
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
