import { Component, inject, signal } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService, HistoryItem } from '../../core/api.service';

@Component({
  standalone: true,
  imports: [CommonModule, DatePipe, RouterLink, MatButtonModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <main class="history-page">
      <div class="history-header">
        <a routerLink="/chat" class="back-link">
          <mat-icon>arrow_back</mat-icon>
          <span>Trở lại trang hỏi đáp</span>
        </a>

        <div class="heading-title-row">
          <div>
            <div class="eyebrow-badge">
              <mat-icon>history</mat-icon>
              <span>NHẬT KÝ TRA CỨU</span>
            </div>
            <h1>Lịch sử câu hỏi của bạn</h1>
            <p class="muted">Toàn bộ câu hỏi và câu trả lời đã lưu trong tài khoản sinh viên của bạn.</p>
          </div>
          @if (loaded() && items().length > 0) {
            <span class="count-badge">{{ items().length }} câu hỏi</span>
          }
        </div>
      </div>

      @if (error()) {
        <div class="error-banner">
          <mat-icon>error_outline</mat-icon>
          <span>{{ error() }}</span>
        </div>
      }

      @if (!loaded()) {
        <div class="loading-state">
          <mat-spinner diameter="32"></mat-spinner>
          <p>Đang tải lịch sử tra cứu của bạn…</p>
        </div>
      } @else if (!items().length) {
        <div class="empty-state">
          <div class="empty-icon"><mat-icon>forum</mat-icon></div>
          <h3>Chưa có câu hỏi nào được lưu</h3>
          <p>Khi bạn đăng nhập tài khoản sinh viên và thực hiện tra cứu quy chế, các câu hỏi và câu trả lời sẽ xuất hiện tại đây.</p>
          <a routerLink="/chat" mat-flat-button class="start-btn">
            <mat-icon>chat</mat-icon> Bắt đầu đặt câu hỏi
          </a>
        </div>
      } @else {
        <div class="history-list">
          @for (item of items(); track item.history_id) {
            <article class="history-card">
              <div class="card-meta">
                <time class="time-chip">
                  <mat-icon>schedule</mat-icon>
                  {{ item.created_at | date:'dd/MM/yyyy HH:mm' }}
                </time>
              </div>

              <div class="question-section">
                <div class="bubble-header">
                  <span class="role-badge user"><mat-icon>person</mat-icon> Câu hỏi</span>
                </div>
                <h2 class="question-text">{{ item.question }}</h2>
              </div>

              <div class="answer-section">
                <div class="bubble-header">
                  <span class="role-badge bot"><mat-icon>auto_awesome</mat-icon> Căn cứ trả lời</span>
                </div>
                <p class="answer-text">{{ item.answer }}</p>
                <a class="back-link" routerLink="/chat" [queryParams]="{ conversation: item.conversation_id || item.history_id }">
                  <mat-icon>chat</mat-icon> Mở cuộc trò chuyện và hỏi tiếp
                </a>
              </div>
            </article>
          }
        </div>
      }
    </main>
  `,
  styles: [`
    .history-page {
      max-width: 960px;
      margin: 0 auto;
      padding: 40px 24px 60px;
    }
    .history-header {
      margin-bottom: 32px;
    }
    .back-link {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: #0f766e;
      text-decoration: none;
      font-size: 13.5px;
      font-weight: 600;
      margin-bottom: 20px;
      transition: opacity 0.15s ease;
    }
    .back-link:hover {
      opacity: 0.8;
    }
    .back-link mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .heading-title-row {
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      gap: 20px;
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
      margin-bottom: 10px;
    }
    .eyebrow-badge mat-icon {
      font-size: 15px;
      width: 15px;
      height: 15px;
    }
    h1 {
      font-size: 30px;
      font-weight: 800;
      letter-spacing: -0.8px;
      color: #0f172a;
      margin: 0 0 8px;
    }
    .muted {
      color: #64748b;
      font-size: 14.5px;
      margin: 0;
    }
    .count-badge {
      padding: 6px 14px;
      background: #f1f5f9;
      border: 1px solid #e2e8f0;
      border-radius: 9999px;
      font-size: 12.5px;
      font-weight: 600;
      color: #475569;
    }
    .error-banner {
      display: flex;
      align-items: center;
      gap: 10px;
      background: #fff1f2;
      border: 1px solid #fecdd3;
      color: #be123c;
      padding: 14px 18px;
      border-radius: 16px;
      font-size: 13.5px;
      margin-bottom: 24px;
    }
    .loading-state, .empty-state {
      padding: 60px 24px;
      text-align: center;
      display: grid;
      place-items: center;
      gap: 14px;
      color: #64748b;
    }
    .empty-icon {
      width: 60px;
      height: 60px;
      border-radius: 18px;
      background: #ecfdf5;
      color: #059669;
      border: 1px solid #a7f3d0;
      display: grid;
      place-items: center;
    }
    .empty-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }
    .empty-state h3 {
      font-size: 18px;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
    }
    .empty-state p {
      font-size: 14px;
      max-width: 440px;
      line-height: 1.6;
      margin: 0;
      color: #64748b;
    }
    .start-btn {
      margin-top: 8px;
      border-radius: 9999px !important;
      background: linear-gradient(135deg, #0f766e 0%, #047857 100%) !important;
      color: #ffffff !important;
      font-weight: 600 !important;
      padding: 0 20px !important;
      height: 42px !important;
    }
    .history-list {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .history-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 20px;
      padding: 24px 28px;
      box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.04);
      transition: box-shadow 0.2s ease;
    }
    .history-card:hover {
      box-shadow: 0 10px 20px -5px rgba(0, 0, 0, 0.06);
    }
    .card-meta {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 14px;
      padding-bottom: 12px;
      border-bottom: 1px solid #f1f5f9;
    }
    .time-chip {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      color: #64748b;
      font-size: 12px;
      font-weight: 500;
    }
    .time-chip mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
      color: #94a3b8;
    }
    .bubble-header {
      margin-bottom: 8px;
    }
    .role-badge {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 3px 8px;
      border-radius: 6px;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.5px;
      text-transform: uppercase;
    }
    .role-badge.user {
      background: #f1f5f9;
      color: #475569;
    }
    .role-badge.bot {
      background: #f0fdf4;
      color: #15803d;
    }
    .role-badge mat-icon {
      font-size: 13px;
      width: 13px;
      height: 13px;
    }
    .question-section {
      margin-bottom: 16px;
    }
    .question-text {
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
      line-height: 1.5;
      margin: 0;
    }
    .answer-section {
      background: #f8fafc;
      border-radius: 14px;
      padding: 16px 18px;
      border: 1px solid #f1f5f9;
    }
    .answer-text {
      white-space: pre-wrap;
      line-height: 1.7;
      color: #334155;
      font-size: 14px;
      margin: 0;
    }
    @media (max-width: 600px) {
      .history-page {
        padding: 24px 16px 40px;
      }
      .history-card {
        padding: 18px 16px;
      }
      .heading-title-row {
        flex-direction: column;
        align-items: flex-start;
      }
    }
  `],
})
export class HistoryComponent {
  private readonly api = inject(ApiService);
  readonly items = signal<HistoryItem[]>([]);
  readonly loaded = signal(false);
  readonly error = signal('');

  constructor() {
    this.api.history().subscribe({
      next: (items) => { this.items.set(items); this.loaded.set(true); },
      error: () => { this.error.set('Không tải được lịch sử. Vui lòng đăng nhập lại.'); this.loaded.set(true); },
    });
  }
}
