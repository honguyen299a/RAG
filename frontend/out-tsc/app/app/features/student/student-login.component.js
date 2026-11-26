import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { AuthService } from '../../core/auth.service';
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
import * as i2 from "@angular/material/button";
import * as i3 from "@angular/material/card";
import * as i4 from "@angular/material/form-field";
import * as i5 from "@angular/material/input";
function StudentLoginComponent_Conditional_15_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p", 5);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(ctx_r0.error());
} }
export class StudentLoginComponent {
    constructor() {
        this.fb = inject(FormBuilder);
        this.auth = inject(AuthService);
        this.router = inject(Router);
        this.loading = signal(false, ...(ngDevMode ? [{ debugName: "loading" }] : /* istanbul ignore next */ []));
        this.error = signal('', ...(ngDevMode ? [{ debugName: "error" }] : /* istanbul ignore next */ []));
        this.form = this.fb.nonNullable.group({ username: ['', Validators.required], password: ['', Validators.required] });
    }
    submit() {
        if (this.form.invalid)
            return;
        this.loading.set(true);
        this.error.set('');
        this.auth.login(this.form.controls.username.value, this.form.controls.password.value).subscribe({
            next: (result) => {
                this.loading.set(false);
                if (result.role !== 'student') {
                    this.auth.logout();
                    this.error.set('Tài khoản này không phải tài khoản sinh viên.');
                    return;
                }
                void this.router.navigate(['/chat']);
            },
            error: () => { this.loading.set(false); this.error.set('Tên đăng nhập hoặc mật khẩu không đúng.'); },
        });
    }
    static { this.ɵfac = function StudentLoginComponent_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || StudentLoginComponent)(); }; }
    static { this.ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: StudentLoginComponent, selectors: [["ng-component"]], decls: 20, vars: 4, consts: [[1, "wrap"], [3, "ngSubmit", "formGroup"], ["appearance", "outline"], ["matInput", "", "formControlName", "username", "autocomplete", "username"], ["matInput", "", "type", "password", "formControlName", "password", "autocomplete", "current-password"], [1, "error"], ["mat-flat-button", "", "color", "primary", 3, "disabled"], ["routerLink", "/chat"]], template: function StudentLoginComponent_Template(rf, ctx) { if (rf & 1) {
            i0.ɵɵelementStart(0, "section", 0)(1, "mat-card")(2, "h1");
            i0.ɵɵtext(3, "\u0110\u0103ng nh\u1EADp sinh vi\u00EAn");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(4, "p");
            i0.ɵɵtext(5, "D\u00F9ng t\u00E0i kho\u1EA3n do nh\u00E0 tr\u01B0\u1EDDng ho\u1EB7c qu\u1EA3n tr\u1ECB vi\u00EAn c\u1EA5p \u0111\u1EC3 xem l\u1ECBch s\u1EED v\u00E0 h\u1ECFi b\u1EB1ng t\u1EC7p.");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(6, "form", 1);
            i0.ɵɵlistener("ngSubmit", function StudentLoginComponent_Template_form_ngSubmit_6_listener() { return ctx.submit(); });
            i0.ɵɵelementStart(7, "mat-form-field", 2)(8, "mat-label");
            i0.ɵɵtext(9, "T\u00EAn \u0111\u0103ng nh\u1EADp");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(10, "input", 3);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(11, "mat-form-field", 2)(12, "mat-label");
            i0.ɵɵtext(13, "M\u1EADt kh\u1EA9u");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(14, "input", 4);
            i0.ɵɵelementEnd();
            i0.ɵɵconditionalCreate(15, StudentLoginComponent_Conditional_15_Template, 2, 1, "p", 5);
            i0.ɵɵelementStart(16, "button", 6);
            i0.ɵɵtext(17);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(18, "a", 7);
            i0.ɵɵtext(19, "Quay l\u1EA1i h\u1ECFi \u0111\u00E1p");
            i0.ɵɵelementEnd()()();
        } if (rf & 2) {
            i0.ɵɵadvance(6);
            i0.ɵɵproperty("formGroup", ctx.form);
            i0.ɵɵadvance(9);
            i0.ɵɵconditional(ctx.error() ? 15 : -1);
            i0.ɵɵadvance();
            i0.ɵɵproperty("disabled", ctx.form.invalid || ctx.loading());
            i0.ɵɵadvance();
            i0.ɵɵtextInterpolate(ctx.loading() ? "\u0110ang x\u00E1c th\u1EF1c\u2026" : "\u0110\u0103ng nh\u1EADp");
        } }, dependencies: [ReactiveFormsModule, i1.ɵNgNoValidate, i1.DefaultValueAccessor, i1.NgControlStatus, i1.NgControlStatusGroup, i1.FormGroupDirective, i1.FormControlName, RouterLink, MatButtonModule, i2.MatButton, MatCardModule, i3.MatCard, MatFormFieldModule, i4.MatFormField, i4.MatLabel, MatInputModule, i5.MatInput], styles: [".wrap[_ngcontent-%COMP%]{min-height:70vh;display:grid;place-items:center;padding:24px}mat-card[_ngcontent-%COMP%]{width:min(100%,440px);padding:32px;border-radius:20px}h1[_ngcontent-%COMP%]{margin:0 0 8px}p[_ngcontent-%COMP%]{color:#69756c;line-height:1.6}form[_ngcontent-%COMP%]{display:grid;gap:8px;margin:22px 0}mat-form-field[_ngcontent-%COMP%]{width:100%}.error[_ngcontent-%COMP%]{color:#b84035}a[_ngcontent-%COMP%]{color:#39764f}"] }); }
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(StudentLoginComponent, [{
        type: Component,
        args: [{ standalone: true, imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule], template: `<section class="wrap"><mat-card><h1>Đăng nhập sinh viên</h1><p>Dùng tài khoản do nhà trường hoặc quản trị viên cấp để xem lịch sử và hỏi bằng tệp.</p><form [formGroup]="form" (ngSubmit)="submit()"><mat-form-field appearance="outline"><mat-label>Tên đăng nhập</mat-label><input matInput formControlName="username" autocomplete="username"></mat-form-field><mat-form-field appearance="outline"><mat-label>Mật khẩu</mat-label><input matInput type="password" formControlName="password" autocomplete="current-password"></mat-form-field>@if (error()) { <p class="error">{{ error() }}</p> }<button mat-flat-button color="primary" [disabled]="form.invalid || loading()">{{ loading() ? 'Đang xác thực…' : 'Đăng nhập' }}</button></form><a routerLink="/chat">Quay lại hỏi đáp</a></mat-card></section>`, styles: [".wrap{min-height:70vh;display:grid;place-items:center;padding:24px}mat-card{width:min(100%,440px);padding:32px;border-radius:20px}h1{margin:0 0 8px}p{color:#69756c;line-height:1.6}form{display:grid;gap:8px;margin:22px 0}mat-form-field{width:100%}.error{color:#b84035}a{color:#39764f}"] }]
    }], null, null); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(StudentLoginComponent, { className: "StudentLoginComponent", filePath: "src/app/features/student/student-login.component.ts", lineNumber: 16 }); })();
