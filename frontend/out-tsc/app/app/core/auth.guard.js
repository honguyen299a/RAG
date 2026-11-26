import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from './auth.service';
export const authGuard = () => {
    const router = inject(Router);
    const auth = inject(AuthService);
    return auth.isAdmin() ? true : router.createUrlTree(['/admin']);
};
export const studentGuard = () => {
    const router = inject(Router);
    const auth = inject(AuthService);
    return auth.isStudent() ? true : router.createUrlTree(['/student/login']);
};
