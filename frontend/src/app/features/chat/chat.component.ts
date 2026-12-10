import { Component, DestroyRef, ElementRef, OnDestroy, ViewChild, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { EMPTY, Subscription, catchError, switchMap } from 'rxjs';
import { ChatHistoryService } from '../../core/chat-history.service';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService, ChatAnswer } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

interface Message { question: string; result?: ChatAnswer; error?: string; }

@Component({
  standalone: true,
  imports: [CommonModule, FormsModule, MatButtonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <section class="page-shell">
      <div class="chat-layout" #chatViewport>
        <section class="conversation" aria-label="Cuộc trò chuyện">
          @if (historyLoading()) {
            <p class="conversation-status" role="status">Đang tải cuộc trò chuyện…</p>
          }
          @if (historyError()) {
            <p class="notice error-notice" role="alert">{{ historyError() }}</p>
          }
          @if (hasPrivateFileHistory()) {
            <p class="conversation-status">Để hỏi tiếp về tệp, hãy chọn lại tệp trong mục Tài liệu của tôi.</p>
          }
          @if (!messages().length && !historyLoading() && !historyError()) {
            <div class="welcome-start">
              <span class="welcome-label"><span></span> TRỢ LÝ AI QUY CHẾ SINH VIÊN</span>
              <h1>Giải đáp thắc mắc quy chế,<br><span class="gradient-text">chính xác theo từng căn cứ.</span></h1>
              <p>Hỏi về học phí, học bổng và quy chế sinh viên.<br>Câu trả lời kèm nguồn để bạn đối chiếu.</p>
              <div class="suggestions-list" aria-label="Gợi ý câu hỏi">
                @for (question of suggestions; track question) {
                  <button type="button" class="suggestion-chip" (click)="ask(question)">
                    {{ question }} <mat-icon>arrow_outward</mat-icon>
                  </button>
                }
              </div>
            </div>
          }

          @for (message of messages(); track $index) {
            <article class="turn">
              <!-- User Question Bubble -->
              <div class="question-row">
                <div class="question-bubble">
                  <p class="question-text">{{ message.question }}</p>
                  <span class="avatar student" title="Sinh viên">
                    <mat-icon>person</mat-icon>
                  </span>
                </div>
              </div>

              <!-- Error Notification -->
              @if (message.error) {
                <div class="notice error-notice">
                  <mat-icon>error_outline</mat-icon>
                  <div>
                    <strong>Đã xảy ra lỗi</strong>
                    <p>{{ message.error }}</p>
                  </div>
                </div>
              }

              <!-- Assistant Result Card -->
              @if (message.result; as result) {
                <div class="answer-card">
                  <div class="answer-header">
                    <div class="answer-badge">
                      <span class="avatar assistant">
                        <mat-icon>auto_awesome</mat-icon>
                      </span>
                      <span class="badge-title">{{ result.found ? 'CÂU TRẢ LỜI CÓ CĂN CỨ' : 'CHƯA ĐỦ CĂN CỨ' }}</span>
                    </div>
                    @if (result.found && result.citations.length) {
                    <span class="verified-tag">
                      <mat-icon>check_circle</mat-icon> Đã đối chiếu văn bản
                    </span>
                    }
                  </div>

                  <div class="answer-content">
                    <p class="answer-text" [class.insufficient]="!result.found">
                      {{ result.answer }}
                    </p>
                  </div>

                  <!-- Citations Section -->
                  @if (result.citations.length) {
                    <div class="citations-section">
                      <div class="sources-title">
                        <span class="sources-title-text">
                          <mat-icon>library_books</mat-icon>
                          Nguồn văn bản tham chiếu
                        </span>
                        <span class="sources-count">{{ result.citations.length }} trích dẫn</span>
                      </div>

                      <div class="sources-grid">
                        @for (citation of result.citations; track citation.chunk_id) {
                          <a class="source-card" [href]="api.referenceUrl(citation.document_id, citation.page_number)" target="_blank" rel="noopener" [attr.aria-label]="'Xem ' + citation.document_name + ' trang ' + (citation.page_number || 1)">
                            <span class="source-number">#{{ citation.rank }}</span>
                            <div class="source-details">
                              <strong class="source-doc-name" [title]="citation.document_name || 'Tài liệu quy chế'">
                                {{ citation.document_name || 'Tài liệu quy chế' }}
                              </strong>
                              <div class="source-meta">
                                <span class="meta-pill">
                                  <mat-icon>description</mat-icon>
                                  {{ citation.page_number ? 'Trang ' + citation.page_number : 'Không rõ trang' }}
                                </span>
                                @if (citation.clause || citation.section) {
                                  <span class="meta-pill clause-pill">
                                    <mat-icon>bookmark</mat-icon>
                                    {{ citation.clause || citation.section }}
                                  </span>
                                }
                              </div>
                            </div>
                            <mat-icon class="external-icon">open_in_new</mat-icon>
                          </a>
                        }
                      </div>
                    </div>
                  }

                </div>
              }
            </article>
          }

          <!-- Thinking Spinner -->
          @if (loading()) {
            <div class="thinking-state">
              <div class="spinner-halo">
                <mat-spinner diameter="24"></mat-spinner>
              </div>
              <div class="thinking-text">
                <strong>Hệ thống đang xử lý...</strong>
                <span>Đang tìm và đối chiếu nội dung trong văn bản quy chế…</span>
              </div>
            </div>
          }

        </section>

      </div>

      <!-- Composer stays outside the independently scrolling messages -->
      <div class="composer-container">
        <form class="composer-form" (ngSubmit)="submit()">
          <div class="composer-input-wrapper">
            <textarea
              [(ngModel)]="question" 
              name="question" 
              rows="1" 
              maxlength="2000" 
              placeholder="Nhập câu hỏi về quy chế sinh viên…"
              [disabled]="loading() || historyLoading() || !!historyError()"
              aria-label="Câu hỏi tra cứu"></textarea>
            
            <div class="composer-actions">
              <div class="composer-left">
                <span class="char-count">{{ question.length }}/2000</span>
              </div>
              <button 
                mat-flat-button 
                class="send-btn" 
                type="submit" 
                [disabled]="loading() || historyLoading() || !!historyError() || question.trim().length < 2">
                <span>Tra cứu</span>
                <mat-icon>arrow_upward</mat-icon>
              </button>
            </div>
          </div>
        </form>

        <p class="disclaimer">Thông tin AI mang tính tham khảo. Vui lòng đối chiếu văn bản chính thức.</p>
      </div>
    </section>
  `,
  styles: [`
    :host {
      display: block;
      height: 100vh;
      height: 100dvh;
      min-height: 0;
      overflow: hidden;
    }
    .page-shell {
      display: flex;
      flex-direction: column;
      height: 100%;
      min-height: 0;
      width: 100%;
      margin: 0;
    }
    .chat-layout {
      flex: 1 1 0;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
      padding: 24px 28px;
      scrollbar-gutter: stable;
    }
    .conversation { display: flex; flex-direction: column; width: 100%; max-width: 880px; min-height: 100%; margin: 0 auto; }
    .welcome-start {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      text-align: center;
      padding: 24px 0;
      margin: auto 0;
    }
    .welcome-label { display: inline-flex; align-items: center; gap: 7px; padding: 5px 12px;
      margin-bottom: 18px; border: 1px solid #c4def9; border-radius: 999px; background: #f1f7ff;
      color: #205498; font-size: 10px; font-weight: 700; letter-spacing: .5px; }
    .welcome-label > span { width: 6px; height: 6px; border-radius: 50%; background: #087db8; }
    .gradient-text { background: linear-gradient(110deg, #163666, #087db8);
      background-clip: text; -webkit-background-clip: text; color: transparent; }
    .welcome-start h1 { font-size: clamp(24px, 3vw, 36px); line-height: 1.25;
      letter-spacing: -1px; margin: 0 0 14px; color: #0f172a; }
    .welcome-start > p { font-size: 14px; line-height: 1.7; margin: 0 0 28px; color: #64748b; }
    .suggestions-list { display: flex; flex-wrap: wrap; justify-content: center; gap: 10px; max-width: 700px; }
    .suggestion-chip { display: inline-flex; align-items: center; gap: 12px; padding: 12px 16px;
      max-width: 100%; border: 1px solid #e2e8f0; border-radius: 14px; background: #fff;
      font: inherit; font-size: 13px; text-align: left; color: #475569; cursor: pointer; }
    .suggestion-chip:hover { border-color: #163666; background: #f1f6ff; color: #163666; }
    .suggestion-chip mat-icon { font-size: 16px; width: 16px; height: 16px; flex-shrink: 0; }
    .conversation-status { color: #475569; background: #f1f6ff; border: 1px solid #d5e5fa;
      padding: 12px 16px; border-radius: 12px; font-size: 13px; line-height: 1.6; }
    /* Conversation Turns */
    .turn {
      margin-bottom: 28px;
    }
    .question-row {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 18px;
    }
    .question-bubble {
      display: inline-flex;
      align-items: flex-start;
      gap: 12px;
      max-width: 85%;
      background: linear-gradient(135deg, #163666 0%, #265db1 100%);
      color: #ffffff;
      padding: 14px 20px;
      border-radius: 20px 20px 6px 20px;
      box-shadow: 0 6px 16px rgba(22,54,102, 0.2);
    }
    .question-text {
      margin: 0;
      font-size: 14.5px;
      line-height: 1.6;
      font-weight: 500;
    }
    .avatar {
      width: 30px;
      height: 30px;
      border-radius: 9px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .student {
      background: rgba(255, 255, 255, 0.2);
      color: #ffffff;
    }
    .assistant {
      background: linear-gradient(135deg, #163666 0%, #12305c 100%);
      color: #ffffff;
      box-shadow: 0 2px 8px rgba(22,54,102, 0.25);
    }
    .avatar mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }

    /* Answer Card */
    .answer-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 24px;
      padding: 26px 30px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.04), 0 8px 10px -6px rgba(0, 0, 0, 0.02);
    }
    .answer-header {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 16px;
      padding-bottom: 14px;
      border-bottom: 1px solid #f1f5f9;
    }
    .answer-badge {
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .badge-title {
      font-size: 11px;
      font-weight: 800;
      letter-spacing: 1.2px;
      color: #163666;
    }
    .verified-tag {
      display: inline-flex;
      align-items: center;
      gap: 5px;
      padding: 4px 10px;
      border-radius: 9999px;
      background: #f1f7ff;
      color: #087db8;
      font-size: 11.5px;
      font-weight: 600;
      border: 1px solid #e0efff;
    }
    .verified-tag mat-icon {
      font-size: 14px;
      width: 14px;
      height: 14px;
    }
    .answer-content {
      margin-bottom: 20px;
    }
    .answer-text {
      font-size: 14.5px;
      line-height: 1.75;
      color: #1e293b;
      white-space: pre-wrap;
      margin: 0;
    }
    .answer-text.insufficient {
      background: #fffbeb;
      border: 1px solid #fef3c7;
      color: #92400e;
      padding: 16px;
      border-radius: 14px;
      font-size: 14px;
    }

    /* Citations */
    .citations-section {
      border-top: 1px solid #f1f5f9;
      padding-top: 18px;
      margin-top: 20px;
    }
    .sources-title {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 12px;
    }
    .sources-title-text {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 700;
      color: #334155;
    }
    .sources-title-text mat-icon {
      font-size: 17px;
      width: 17px;
      height: 17px;
      color: #163666;
    }
    .sources-count {
      font-size: 11.5px;
      font-weight: 600;
      color: #64748b;
      background: #f1f5f9;
      padding: 2px 8px;
      border-radius: 9999px;
    }
    .sources-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 10px;
    }
    .source-card { text-decoration: none; color: inherit; cursor: pointer;
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 14px;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      background: #f8fafc;
      transition: all 0.2s ease;
    }
    .source-card:hover {
      border-color: #cbd5e1;
      background: #ffffff;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.03);
    }
    .source-number {
      width: 28px;
      height: 28px;
      display: grid;
      place-items: center;
      background: #eff6ff;
      color: #12305c;
      border: 1px solid #bbd5f6;
      border-radius: 9999px;
      font-size: 11.5px;
      font-weight: 700;
      flex-shrink: 0;
    }
    .source-details {
      flex: 1;
      min-width: 0;
    }
    .source-doc-name {
      display: block;
      font-size: 13px;
      color: #1e293b;
      font-weight: 600;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-bottom: 4px;
    }
    .source-meta {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
    }
    .meta-pill {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      font-size: 11px;
      font-weight: 600;
      color: #475569;
      background: #e2e8f0;
      padding: 2px 7px;
      border-radius: 6px;
    }
    .meta-pill mat-icon {
      font-size: 13px;
      width: 13px;
      height: 13px;
      color: #64748b;
    }
    .clause-pill {
      background: #e0f2fe;
      color: #0369a1;
    }
    .clause-pill mat-icon {
      color: #0284c7;
    }
    .external-icon {
      font-size: 17px;
      width: 17px;
      height: 17px;
      color: #94a3b8;
    }

    /* Thinking State */
    .thinking-state {
      display: flex;
      align-items: center;
      gap: 14px;
      padding: 16px 20px;
      margin: 16px 0;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      box-shadow: 0 4px 10px rgba(0, 0, 0, 0.03);
    }
    .spinner-halo {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: #f1f6ff;
      display: grid;
      place-items: center;
    }
    .thinking-text strong {
      display: block;
      font-size: 13.5px;
      color: #0f172a;
    }
    .thinking-text span {
      font-size: 12px;
      color: #64748b;
    }

    /* Error Notice */
    .error-notice {
      display: flex;
      gap: 12px;
      align-items: flex-start;
      color: #be123c;
      background: #fff1f2;
      border: 1px solid #fecdd3;
      padding: 14px 18px;
      border-radius: 16px;
      font-size: 13px;
      margin-bottom: 16px;
    }
    .error-notice strong {
      display: block;
      margin-bottom: 2px;
    }
    .error-notice p {
      margin: 0;
      color: #9f1239;
    }

    /* The composer is a non-scrolling flex row, so it cannot cover messages. */
    .composer-container {
      flex: 0 0 auto;
      width: 100%;
      padding: 12px 28px max(12px, env(safe-area-inset-bottom));
      border-top: 1px solid #e2e8f0;
      background: #f6f8fc;
    }
    .composer-container > * { max-width: 800px; margin-left: auto; margin-right: auto; }
    .upload-controls {
      display: flex;
      align-items: center;
      gap: 10px;
      flex-wrap: wrap;
      margin-bottom: 12px;
    }
    .upload-btn {
      border-radius: 9999px !important;
      font-size: 12.5px !important;
      font-weight: 600 !important;
      height: 36px !important;
      border-color: #cbd5e1 !important;
      color: #334155 !important;
    }
    .upload-btn mat-icon {
      font-size: 17px;
      margin-right: 4px;
      color: #163666;
    }
    .selected-file-chip {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px 4px 12px;
      border-radius: 9999px;
      background: #f1f6ff;
      border: 1px solid #d5e5fa;
      color: #163666;
      font-size: 12px;
      font-weight: 600;
    }
    .file-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    .file-name {
      max-width: 220px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .clear-file-btn {
      width: 24px !important;
      height: 24px !important;
      padding: 0 !important;
      display: grid !important;
      place-items: center !important;
    }
    .clear-file-btn mat-icon {
      font-size: 15px;
      width: 15px;
      height: 15px;
    }
    .upload-error {
      display: inline-flex;
      align-items: center;
      gap: 4px;
      color: #be123c;
      font-size: 12px;
      font-weight: 500;
    }
    .upload-error mat-icon {
      font-size: 15px;
      width: 15px;
      height: 15px;
    }

    /* Composer Form */
    .composer-form {
      position: relative;
    }
    .composer-input-wrapper {
      display: flex;
      flex-direction: column;
      border: 1.5px solid #cbd5e1;
      border-radius: 16px;
      background: #ffffff;
      padding: 10px 14px 8px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.05), 0 8px 10px -6px rgba(0, 0, 0, 0.02);
      transition: all 0.2s cubic-bezier(0.16, 1, 0.3, 1);
    }
    .composer-input-wrapper:focus-within {
      border-color: #163666;
      box-shadow: 0 0 0 3px rgba(22,54,102, 0.12), 0 12px 30px -5px rgba(0, 0, 0, 0.06);
    }
    .composer-input-wrapper textarea {
      width: 100%;
      border: 0;
      outline: 0;
      resize: none;
      min-height: 32px;
      max-height: 96px;
      font-size: 14px;
      line-height: 1.6;
      color: #0f172a;
      background: transparent;
      padding: 0;
    }
    .composer-input-wrapper textarea::placeholder {
      color: #94a3b8;
    }
    .composer-actions {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-top: 4px;
      padding-top: 4px;
    }
    .composer-left { display: flex; align-items: center; gap: 10px; }
    .attach-plus { display: grid; place-items: center; width: 32px; height: 32px; border: 1px solid #cbd5e1; border-radius: 50%; color: #163666; background: #fff; cursor: pointer; }
    .attach-plus:hover:not(:disabled) { background: #f1f6ff; border-color: #163666; }
    .attach-plus:disabled { opacity: .5; cursor: default; }
    .attach-plus mat-icon { width: 20px; height: 20px; font-size: 20px; }
    .selected-file-chip { align-self: flex-start; max-width: 100%; margin-bottom: 8px; }
    .char-count {
      font-size: 11px;
      font-weight: 500;
      color: #94a3b8;
    }
    .send-btn {
      height: 34px !important;
      border-radius: 9999px !important;
      padding: 0 16px !important;
      background: linear-gradient(135deg, #163666 0%, #12305c 100%) !important;
      color: #ffffff !important;
      box-shadow: 0 4px 12px rgba(22,54,102, 0.2) !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 6px !important;
      font-size: 13.5px !important;
      font-weight: 600 !important;
      transition: all 0.2s ease !important;
    }
    .send-btn:hover:not([disabled]) {
      box-shadow: 0 6px 16px rgba(22,54,102, 0.3) !important;
      transform: translateY(-1px);
    }
    .send-btn mat-icon {
      font-size: 17px;
      width: 17px;
      height: 17px;
    }
    .upload-privacy {
      text-align: center;
      color: #64748b;
      font-size: 11.5px;
      margin: 10px 0 4px;
    }
    .disclaimer {
      text-align: center;
      color: #94a3b8;
      font-size: 11px;
      line-height: 1.5;
      margin: 0;
    }

    @media (max-width: 860px) {
      :host { height: calc(100vh - 60px); height: calc(100dvh - 60px); }
      .chat-layout { padding: 20px 16px; }
      .composer-container { padding: 10px 16px max(10px, env(safe-area-inset-bottom)); }
      .question-bubble { max-width: 95%; }
      .answer-card { padding: 20px; }
    }
    @media (max-width: 600px) {
      .welcome-start { padding: 12px 0; }
      .welcome-start > p { margin-bottom: 18px; font-size: 13px; }
      .welcome-start h1 { letter-spacing: -.5px; }
      .suggestions-list { flex-direction: column; width: 100%; }
      .suggestion-chip { justify-content: space-between; padding: 10px 12px; }
      .composer-input-wrapper { padding: 10px 12px 8px; border-radius: 16px; }
      .composer-input-wrapper textarea { font-size: 16px; min-height: 30px; }
      .composer-actions { margin-top: 2px; padding-top: 2px; }
      .upload-controls { gap: 6px; margin-bottom: 8px; }
      .file-name { max-width: 140px; }
      .send-btn span { display: none; }
      .send-btn { padding: 0 12px !important; min-width: 40px !important; }
    }
    @media (max-height: 600px) {
      .welcome-label { margin-bottom: 10px; }
      .welcome-start { padding: 8px 0; }
      .welcome-start > p { margin-bottom: 12px; }
      .upload-privacy { display: none; }
    }
  `],
})
export class ChatComponent implements OnDestroy {
  readonly api = inject(ApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private readonly chatHistory = inject(ChatHistoryService);
  private sendRequest?: Subscription;
  readonly auth = inject(AuthService);
  @ViewChild('chatViewport') private chatViewport?: ElementRef<HTMLElement>;
  readonly historyLoading = signal(false);
  readonly historyError = signal('');
  readonly hasPrivateFileHistory = signal(false);
  readonly conversationId = signal<string | null>(null);
  readonly messages = signal<Message[]>([]);
  readonly loading = signal(false);
  question = '';
  readonly suggestions = ['Học phí được tính như thế nào?', 'Điều kiện xét học bổng là gì?', 'Cách tính điểm rèn luyện'];

  constructor() {
    this.route.queryParamMap.pipe(
      switchMap(params => {
        const id = params.get('conversation');
        // Khi lượt đầu vừa được lưu, giữ nguyên hội thoại đang hiển thị.
        if (id && id === this.conversationId() && this.messages().length) return EMPTY;
        this.sendRequest?.unsubscribe();
        this.loading.set(false);
        this.messages.set([]);
        this.question = '';
        this.historyError.set('');
        this.hasPrivateFileHistory.set(false);
        this.conversationId.set(id);
        this.historyLoading.set(false);
        if (!id) return EMPTY;
        if (!this.auth.isStudent()) {
          this.historyError.set('Vui lòng đăng nhập sinh viên để mở cuộc trò chuyện đã lưu.');
          return EMPTY;
        }
        this.historyLoading.set(true);
        return this.api.conversation(id).pipe(catchError(() => {
          this.historyLoading.set(false);
          this.historyError.set('Không mở được cuộc trò chuyện. Có thể lịch sử đã hết hạn hoặc bạn cần đăng nhập lại.');
          return EMPTY;
        }));
      }),
      takeUntilDestroyed(this.destroyRef),
    ).subscribe(turns => {
      this.messages.set(turns.map(turn => ({ question: turn.question, result: turn.result })));
      this.hasPrivateFileHistory.set(turns.some(turn => turn.source_kind === 'file'));
      this.historyLoading.set(false);
      this.scrollToEnd();
    });
  }

  ngOnDestroy(): void { this.sendRequest?.unsubscribe(); }

  submit(): void { this.ask(this.question); }

  ask(question: string): void {
    const value = question.trim();
    if (value.length < 2 || this.loading() || this.historyLoading() || this.historyError()) return;
    this.question = '';
    this.messages.update((items) => [...items, { question: value }]);
    const index = this.messages().length - 1;
    this.loading.set(true);
    this.scrollToEnd();
    const request = this.api.chat(value, this.conversationId());
    this.sendRequest = request.subscribe({
      next: (result) => {
        this.messages.update((items) => items.map((item, i) => i === index ? { ...item, result } : item));
        this.loading.set(false);
        if (result.conversation_id && this.auth.isStudent()) {
          this.conversationId.set(result.conversation_id);
          void this.router.navigate([], { relativeTo: this.route,
            queryParams: { conversation: result.conversation_id }, replaceUrl: true });
          this.chatHistory.refresh();
        }
        this.scrollToEnd();
      },
      error: (error: { error?: { message?: string } }) => {
        const message = error.error?.message || 'Chưa thể kết nối dịch vụ. Vui lòng thử lại sau.';
        this.messages.update((items) => items.map((item, i) => i === index ? { ...item, error: message } : item)); this.loading.set(false);
        this.scrollToEnd();
      },
    });
  }

  private scrollToEnd(): void {
    setTimeout(() => {
      const viewport = this.chatViewport?.nativeElement;
      viewport?.scrollTo({ top: viewport.scrollHeight, behavior: 'smooth' });
    }, 0);
  }
}
