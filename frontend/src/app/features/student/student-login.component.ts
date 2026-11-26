import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatIconModule],
  template: `
    <section class="wrap">
      <div class="login-card">
        <div class="card-top">
          <div class="student-mark">
            <mat-icon>school</mat-icon>
          </div>
          <div class="eyebrow-badge">
            <span class="badge-dot"></span>
            <span>QUY CHẾ SINH VIÊN</span>
          </div>
          <h1>Đăng nhập</h1>
          <p class="subtitle">Đăng nhập để sử dụng các chức năng dành cho tài khoản của bạn.</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" class="login-form">
          @if (registered) {
            <p class="success-alert" role="status">Đăng ký thành công. Bạn có thể đăng nhập ngay.</p>
          }
          <mat-form-field appearance="outline" class="input-field">
            <mat-label>Tên đăng nhập</mat-label>
            <input matInput formControlName="username" autocomplete="username" placeholder="Nhập tên đăng nhập">
            <mat-icon matPrefix class="field-icon">badge</mat-icon>
          </mat-form-field>

          <mat-form-field appearance="outline" class="input-field">
            <mat-label>Mật khẩu</mat-label>
            <input matInput type="password" formControlName="password" autocomplete="current-password" placeholder="••••••••">
            <mat-icon matPrefix class="field-icon">lock</mat-icon>
          </mat-form-field>

          @if (error()) {
            <div class="error-alert">
              <mat-icon>error_outline</mat-icon>
              <span>{{ error() }}</span>
            </div>
          }

          <button 
            mat-flat-button 
            class="submit-btn" 
            type="submit" 
            [disabled]="form.invalid || loading()">
            <span>{{ loading() ? 'Đang xác thực thông tin…' : 'Đăng nhập' }}</span>
            <mat-icon>arrow_forward</mat-icon>
          </button>
        </form>

        <div class="login-footer">
          <p class="register-link">Chưa có tài khoản? <a routerLink="/student/register">Đăng ký sinh viên</a></p>
          <a routerLink="/chat" class="back-link">
            <mat-icon>arrow_back</mat-icon>
            <span>Quay lại trang hỏi đáp tự do</span>
          </a>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .wrap {
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 40px 20px;
      background: radial-gradient(ellipse at 50% 15%, rgba(16, 185, 129, 0.07), transparent 65%);
    }
    .login-card {
      width: min(100%, 450px);
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 28px;
      padding: 40px;
      box-shadow: 0 20px 40px -15px rgba(0, 0, 0, 0.08), 0 0 1px 1px rgba(0, 0, 0, 0.02);
    }
    .card-top {
      text-align: center;
      display: flex;
      flex-direction: column;
      align-items: center;
      margin-bottom: 28px;
    }
    .student-mark {
      width: 56px;
      height: 56px;
      display: grid;
      place-items: center;
      background: linear-gradient(135deg, #ecfdf5 0%, #d1fae5 100%);
      border: 1px solid #a7f3d0;
      border-radius: 16px;
      color: #059669;
      box-shadow: 0 4px 14px rgba(16, 185, 129, 0.15);
      margin-bottom: 16px;
    }
    .student-mark mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
    }
    .eyebrow-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      border-radius: 9999px;
      font-size: 11px;
      font-weight: 700;
      color: #15803d;
      letter-spacing: 0.8px;
      margin-bottom: 12px;
    }
    .badge-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #16a34a;
    }
    h1 {
      font-size: 26px;
      font-weight: 800;
      letter-spacing: -0.6px;
      color: #0f172a;
      margin: 0 0 8px;
    }
    .subtitle {
      font-size: 13.5px;
      line-height: 1.6;
      color: #64748b;
      margin: 0;
      max-width: 330px;
    }
    .login-form {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .input-field {
      width: 100%;
    }
    .field-icon {
      color: #94a3b8;
      margin-right: 8px;
      font-size: 20px;
    }
    .error-alert {
      display: flex;
      align-items: center;
      gap: 8px;
      background: #fff1f2;
      border: 1px solid #fecdd3;
      color: #be123c;
      padding: 10px 14px;
      border-radius: 12px;
      font-size: 13px;
    }
    .error-alert mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
      flex-shrink: 0;
    }
    .submit-btn {
      width: 100%;
      height: 48px !important;
      border-radius: 14px !important;
      background: linear-gradient(135deg, #0f766e 0%, #047857 100%) !important;
      color: #ffffff !important;
      font-size: 14.5px !important;
      font-weight: 600 !important;
      box-shadow: 0 4px 14px rgba(15, 118, 110, 0.25) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      padding: 0 20px !important;
      margin-top: 6px;
      transition: all 0.2s ease !important;
    }
    .submit-btn:hover:not([disabled]) {
      box-shadow: 0 6px 18px rgba(15, 118, 110, 0.35) !important;
      transform: translateY(-1px);
    }
    .submit-btn mat-icon {
      font-size: 18px;
    }
    .login-footer {
      margin-top: 24px;
      padding-top: 18px;
      border-top: 1px solid #f1f5f9;
      text-align: center;
    }
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #64748b;
      text-decoration: none;
      font-size: 13px;
      font-weight: 600;
      transition: color 0.15s ease;
    }
    .back-link:hover {
      color: #0f766e;
    }
    .register-link { margin: 0 0 16px; font-size: 13px; color: #64748b; }
    .register-link a { color: #0f766e; font-weight: 600; }
    .success-alert { margin: 0; padding: 12px; border-radius: 12px; color: #15803d;
      background: #f0fdf4; border: 1px solid #bbf7d0; font-size: 13px; }
    .back-link mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    @media (max-width: 500px) {
      .login-card {
        padding: 28px 20px;
        border-radius: 20px;
      }
    }
  `],
})
export class StudentLoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly registered = inject(ActivatedRoute).snapshot.queryParamMap.get('registered') === '1';
  readonly loading = signal(false);
  readonly error = signal('');
  readonly form = this.fb.nonNullable.group({ username: ['', Validators.required], password: ['', Validators.required] });

  submit(): void {
    if (this.form.invalid || this.loading()) return;
    this.loading.set(true);
    this.error.set('');
    this.auth.login(this.form.controls.username.value.trim(), this.form.controls.password.value).subscribe({
      next: (result) => {
        this.loading.set(false);
        void this.router.navigate([result.role === 'admin' ? '/admin/manage' : '/chat']);
      },
      error: () => { this.loading.set(false); this.error.set('Tên đăng nhập hoặc mật khẩu không đúng.'); },
    });
  }
}
