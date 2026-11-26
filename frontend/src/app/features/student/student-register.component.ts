import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';

function passwordBytes(control: AbstractControl): ValidationErrors | null {
  return new TextEncoder().encode(control.value || '').length > 72 ? { passwordBytes: true } : null;
}

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatFormFieldModule, MatInputModule, MatIconModule],
  template: `
    <section class="wrap">
      <div class="register-card">
        <div class="card-top">
          <div class="student-mark"><mat-icon>person_add</mat-icon></div>
          <span class="eyebrow">CỔNG SINH VIÊN</span>
          <h1>Đăng ký sinh viên</h1>
          <p>Tạo tài khoản để lưu lịch sử hỏi đáp và tra cứu nội dung trong PDF hoặc ảnh của bạn.</p>
        </div>
        <form [formGroup]="form" (ngSubmit)="submit()">
          <mat-form-field appearance="outline">
            <mat-label>Tên đăng nhập / Mã sinh viên</mat-label>
            <input matInput formControlName="username" autocomplete="username" maxlength="120" placeholder="Ví dụ: sv20260001">
            <mat-icon matPrefix>badge</mat-icon>
            <mat-hint>3–120 ký tự: chữ không dấu, số và . _ @ -</mat-hint>
            @if (form.controls.username.invalid && form.controls.username.touched) {
              <mat-error>Tên đăng nhập cần 3–120 ký tự hợp lệ.</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Mật khẩu</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="new-password" maxlength="72">
            <mat-icon matPrefix>lock</mat-icon>
            <mat-hint>Ít nhất 12 ký tự, tối đa 72 byte UTF-8.</mat-hint>
            @if (form.controls.password.invalid && form.controls.password.touched) {
              <mat-error>Mật khẩu cần ít nhất 12 ký tự và không quá 72 byte.</mat-error>
            }
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Nhập lại mật khẩu</mat-label>
            <input matInput type="password" formControlName="confirmation" autocomplete="new-password" maxlength="72">
            <mat-icon matPrefix>lock_outline</mat-icon>
            @if (form.controls.confirmation.invalid && form.controls.confirmation.touched) {
              <mat-error>Vui lòng nhập lại mật khẩu hợp lệ.</mat-error>
            }
          </mat-form-field>
          @if (form.hasError('passwordMismatch') && form.controls.confirmation.touched) {
            <p class="error-alert" role="alert">Mật khẩu xác nhận không khớp.</p>
          }
          @if (error()) {
            <p class="error-alert" role="alert">{{ error() }}</p>
          }
          <button mat-flat-button class="submit-btn" type="submit" [disabled]="form.invalid || loading()">
            {{ loading() ? 'Đang tạo tài khoản…' : 'Đăng ký sinh viên' }}
          </button>
        </form>
        <p class="login-link">Đã có tài khoản? <a routerLink="/login">Đăng nhập</a></p>
        <a class="back-link" routerLink="/chat">Quay lại trang hỏi đáp</a>
      </div>
    </section>
  `,
  styles: [`
    .wrap { min-height: 100vh; display: grid; place-items: center; padding: 40px 20px;
      background: radial-gradient(ellipse at 50% 15%, rgba(16,185,129,.07), transparent 65%); }
    .register-card { width: min(100%, 470px); background: #fff; border: 1px solid #e2e8f0;
      border-radius: 28px; padding: 36px; box-shadow: 0 20px 40px -15px rgba(0,0,0,.08); }
    .card-top { text-align: center; margin-bottom: 28px; }
    .student-mark { width: 56px; height: 56px; margin: 0 auto 16px; display: grid; place-items: center;
      border-radius: 16px; background: #ecfdf5; border: 1px solid #a7f3d0; color: #059669; }
    .eyebrow { color: #15803d; font-size: 11px; font-weight: 700; letter-spacing: .8px; }
    h1 { font-size: 26px; margin: 12px 0 8px; color: #0f172a; }
    .card-top p { color: #64748b; font-size: 14px; line-height: 1.6; margin: 0; }
    form { display: flex; flex-direction: column; gap: 18px; }
    mat-icon[matPrefix] { color: #94a3b8; margin-right: 8px; }
    .error-alert { background: #fff1f2; border: 1px solid #fecdd3; color: #be123c;
      padding: 12px; border-radius: 12px; margin: 0; font-size: 13px; }
    .submit-btn { height: 48px; border-radius: 14px; }
    .submit-btn:not(:disabled) { background: #0f766e; color: #fff; }
    .login-link { border-top: 1px solid #f1f5f9; padding-top: 20px; text-align: center; font-size: 14px; color: #64748b; }
    a { color: #0f766e; font-weight: 600; text-decoration: none; }
    a:hover { text-decoration: underline; }
    .back-link { display: block; text-align: center; font-size: 13px; color: #64748b; }
    @media (max-width: 500px) { .register-card { padding: 28px 20px; border-radius: 20px; } }
  `],
})
export class StudentRegisterComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly loading = signal(false);
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({
    username: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(120),
      Validators.pattern(/^[a-zA-Z0-9][a-zA-Z0-9_.@-]*$/)]],
    password: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(72), passwordBytes]],
    confirmation: ['', [Validators.required, Validators.minLength(12), Validators.maxLength(72), passwordBytes]],
  }, { validators: (control: AbstractControl) =>
    control.get('password')?.value === control.get('confirmation')?.value ? null : { passwordMismatch: true },
  });

  submit(): void {
    if (this.loading()) return;
    this.form.controls.username.setValue(this.form.controls.username.value.trim().toLowerCase());
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { username, password, confirmation } = this.form.getRawValue();
    this.loading.set(true);
    this.error.set('');
    this.auth.registerStudent(username, password, confirmation).subscribe({
      next: () => { void this.router.navigate(['/login'], { queryParams: { registered: '1' } }); },
      error: (err: HttpErrorResponse) => {
        this.loading.set(false);
        this.error.set(err.status === 0
          ? 'Không kết nối được máy chủ. Vui lòng kiểm tra backend đang chạy tại cổng 8000 rồi thử lại.'
          : err.error?.message || (err.status === 422
          ? 'Thông tin đăng ký không hợp lệ. Vui lòng kiểm tra lại.'
          : 'Chưa tạo được tài khoản. Vui lòng thử lại sau.'));
      },
    });
  }
}
