import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';
import * as i0 from "@angular/core";
import * as i1 from "@angular/forms";
import * as i2 from "@angular/material/button";
import * as i3 from "@angular/material/card";
import * as i4 from "@angular/material/form-field";
import * as i5 from "@angular/material/input";
import * as i6 from "@angular/material/icon";
function AdminLoginComponent_Conditional_20_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p", 9);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(ctx_r0.error());
} }
export class AdminLoginComponent {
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
                if (result.role !== 'admin') {
                    this.auth.logout();
                    this.error.set('Tài khoản này không có quyền quản trị.');
                    return;
                }
                void this.router.navigate(['/admin/manage']);
            },
            error: () => { this.loading.set(false); this.error.set('Tên đăng nhập hoặc mật khẩu không đúng.'); },
        });
    }
    static { this.ɵfac = function AdminLoginComponent_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || AdminLoginComponent)(); }; }
    static { this.ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: AdminLoginComponent, selectors: [["ng-component"]], decls: 25, vars: 4, consts: [[1, "login-wrap"], [1, "login-card"], [1, "login-icon"], [1, "eyebrow"], [1, "muted"], [3, "ngSubmit", "formGroup"], ["appearance", "outline"], ["matInput", "", "formControlName", "username", "autocomplete", "username"], ["matInput", "", "type", "password", "formControlName", "password", "autocomplete", "current-password"], [1, "error"], ["mat-flat-button", "", "color", "primary", 1, "submit", 3, "disabled"]], template: function AdminLoginComponent_Template(rf, ctx) { if (rf & 1) {
            i0.ɵɵelementStart(0, "section", 0)(1, "mat-card", 1)(2, "span", 2)(3, "mat-icon");
            i0.ɵɵtext(4, "admin_panel_settings");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(5, "p", 3);
            i0.ɵɵtext(6, "KHU V\u1EF0C QU\u1EA2N TR\u1ECA");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(7, "h1");
            i0.ɵɵtext(8, "\u0110\u0103ng nh\u1EADp");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(9, "p", 4);
            i0.ɵɵtext(10, "\u0110\u0103ng nh\u1EADp \u0111\u1EC3 qu\u1EA3n l\u00FD v\u0103n b\u1EA3n quy ch\u1EBF.");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(11, "form", 5);
            i0.ɵɵlistener("ngSubmit", function AdminLoginComponent_Template_form_ngSubmit_11_listener() { return ctx.submit(); });
            i0.ɵɵelementStart(12, "mat-form-field", 6)(13, "mat-label");
            i0.ɵɵtext(14, "T\u00EAn \u0111\u0103ng nh\u1EADp");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(15, "input", 7);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(16, "mat-form-field", 6)(17, "mat-label");
            i0.ɵɵtext(18, "M\u1EADt kh\u1EA9u");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(19, "input", 8);
            i0.ɵɵelementEnd();
            i0.ɵɵconditionalCreate(20, AdminLoginComponent_Conditional_20_Template, 2, 1, "p", 9);
            i0.ɵɵelementStart(21, "button", 10);
            i0.ɵɵtext(22);
            i0.ɵɵelementStart(23, "mat-icon");
            i0.ɵɵtext(24, "arrow_forward");
            i0.ɵɵelementEnd()()()()();
        } if (rf & 2) {
            i0.ɵɵadvance(11);
            i0.ɵɵproperty("formGroup", ctx.form);
            i0.ɵɵadvance(9);
            i0.ɵɵconditional(ctx.error() ? 20 : -1);
            i0.ɵɵadvance();
            i0.ɵɵproperty("disabled", ctx.form.invalid || ctx.loading());
            i0.ɵɵadvance();
            i0.ɵɵtextInterpolate1("", ctx.loading() ? "\u0110ang x\u00E1c th\u1EF1c\u2026" : "\u0110\u0103ng nh\u1EADp", " ");
        } }, dependencies: [ReactiveFormsModule, i1.ɵNgNoValidate, i1.DefaultValueAccessor, i1.NgControlStatus, i1.NgControlStatusGroup, i1.FormGroupDirective, i1.FormControlName, MatButtonModule, i2.MatButton, MatCardModule, i3.MatCard, MatFormFieldModule, i4.MatFormField, i4.MatLabel, MatInputModule, i5.MatInput, MatIconModule, i6.MatIcon], styles: [".login-wrap[_ngcontent-%COMP%]{min-height:calc(100vh - 76px);display:grid;place-items:center;padding:32px;background:radial-gradient(ellipse at 50% 0%,#e8f0e5,transparent 60%)}\n    .login-card[_ngcontent-%COMP%]{width:min(100%,440px);padding:38px;border-radius:24px;box-shadow:0 20px 70px #1a3e2512}.login-icon[_ngcontent-%COMP%]{width:52px;height:52px;display:grid;place-items:center;background:#e5f1e5;border-radius:17px;color:#287149}.eyebrow[_ngcontent-%COMP%]{font-size:10px;letter-spacing:1.8px;font-weight:700;color:#43805c;margin:26px 0 8px}.login-card[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]{font-size:30px;letter-spacing:-1px;margin:0}.muted[_ngcontent-%COMP%]{color:#788078;font-size:14px;margin-bottom:26px}.login-card[_ngcontent-%COMP%]   mat-form-field[_ngcontent-%COMP%]{width:100%;margin-bottom:6px}.submit[_ngcontent-%COMP%]{width:100%;height:48px;justify-content:space-between;padding:0 18px}.error[_ngcontent-%COMP%]{color:#b84035;font-size:13px}"] }); }
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(AdminLoginComponent, [{
        type: Component,
        args: [{ standalone: true, imports: [ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatIconModule], template: `
    <section class="login-wrap">
      <mat-card class="login-card">
        <span class="login-icon"><mat-icon>admin_panel_settings</mat-icon></span>
        <p class="eyebrow">KHU VỰC QUẢN TRỊ</p>
        <h1>Đăng nhập</h1>
        <p class="muted">Đăng nhập để quản lý văn bản quy chế.</p>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field appearance="outline"><mat-label>Tên đăng nhập</mat-label><input matInput formControlName="username" autocomplete="username"></mat-form-field>
          <mat-form-field appearance="outline"><mat-label>Mật khẩu</mat-label><input matInput type="password" formControlName="password" autocomplete="current-password"></mat-form-field>
          @if (error()) { <p class="error">{{ error() }}</p> }
          <button mat-flat-button color="primary" class="submit" [disabled]="form.invalid || loading()">{{ loading() ? 'Đang xác thực…' : 'Đăng nhập' }} <mat-icon>arrow_forward</mat-icon></button>
        </form>
      </mat-card>
    </section>
  `, styles: ["\n    .login-wrap{min-height:calc(100vh - 76px);display:grid;place-items:center;padding:32px;background:radial-gradient(ellipse at 50% 0%,#e8f0e5,transparent 60%)}\n    .login-card{width:min(100%,440px);padding:38px;border-radius:24px;box-shadow:0 20px 70px #1a3e2512}.login-icon{width:52px;height:52px;display:grid;place-items:center;background:#e5f1e5;border-radius:17px;color:#287149}.eyebrow{font-size:10px;letter-spacing:1.8px;font-weight:700;color:#43805c;margin:26px 0 8px}.login-card h1{font-size:30px;letter-spacing:-1px;margin:0}.muted{color:#788078;font-size:14px;margin-bottom:26px}.login-card mat-form-field{width:100%;margin-bottom:6px}.submit{width:100%;height:48px;justify-content:space-between;padding:0 18px}.error{color:#b84035;font-size:13px}\n  "] }]
    }], null, null); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(AdminLoginComponent, { className: "AdminLoginComponent", filePath: "src/app/features/admin/admin-login.component.ts", lineNumber: 35 }); })();
