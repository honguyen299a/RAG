import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';
import { environment } from '../../environments/environment';
import * as i0 from "@angular/core";
export class AuthService {
    constructor() {
        this.http = inject(HttpClient);
        this.tokenKey = 'admin_access_token';
        this.roleKey = 'authenticated_role';
    }
    login(username, password) {
        return this.http.post(`${environment.apiUrl}/auth/login`, { username, password }).pipe(tap((response) => {
            sessionStorage.setItem(this.tokenKey, response.access_token);
            sessionStorage.setItem(this.roleKey, response.role);
        }));
    }
    token() { return sessionStorage.getItem(this.tokenKey); }
    isAuthenticated() { return this.token() !== null; }
    isStudent() { return sessionStorage.getItem(this.roleKey) === 'student'; }
    isAdmin() { return sessionStorage.getItem(this.roleKey) === 'admin'; }
    logout() { sessionStorage.removeItem(this.tokenKey); sessionStorage.removeItem(this.roleKey); }
    static { this.ɵfac = function AuthService_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || AuthService)(); }; }
    static { this.ɵprov = /*@__PURE__*/ i0.ɵɵdefineInjectable({ token: AuthService, factory: AuthService.ɵfac, providedIn: 'root' }); }
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(AuthService, [{
        type: Injectable,
        args: [{ providedIn: 'root' }]
    }], null, null); })();
