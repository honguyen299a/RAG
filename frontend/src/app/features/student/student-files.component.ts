import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { ApiService, ReferenceDocument } from '../../core/api.service';

@Component({
  standalone: true,
  imports: [RouterLink, MatButtonModule, MatIconModule],
  template: `
    <main class="library-page">
      <header class="heading">
        <div><h1>Tài liệu tra cứu</h1><p>Văn bản quy chế do nhà trường cung cấp để tra cứu và đối chiếu.</p></div>
        <a routerLink="/chat" mat-stroked-button>Đặt câu hỏi</a>
      </header>
      @if (loading()) { <p role="status">Đang tải tài liệu…</p> }
      @if (error()) { <div class="notice" role="alert">{{ error() }} <button (click)="load()">Thử lại</button></div> }
      @if (!loading() && !error() && !items().length) { <div class="empty"><h2>Chưa có tài liệu tra cứu</h2><p>Tài liệu sẽ xuất hiện khi quản trị viên hoàn tất xử lý.</p></div> }
      <div class="file-list">
        @for (doc of items(); track doc.document_id) {
          <article class="file-card">
            <div class="file-icon"><mat-icon>description</mat-icon></div>
            <div class="file-details"><h2>{{ doc.title }}</h2><p>{{ doc.type }} {{ doc.version ? '— ' + doc.version : '' }}</p></div>
            <a mat-stroked-button [href]="api.referenceUrl(doc.document_id)" target="_blank" rel="noopener">Xem tài liệu</a>
          </article>
        }
      </div>
    </main>
  `,
  styles: [`
    .library-page { max-width: 1060px; margin: 0 auto; padding: 48px 32px 72px; }
    .heading { display: flex; justify-content: space-between; align-items: end; gap: 20px; margin-bottom: 36px; }
    .heading h1 { margin: 12px 0 8px; color: #0f172a; font-size: 30px; letter-spacing: -.7px; }
    .heading p, .empty p { color: #64748b; margin: 0; line-height: 1.6; font-size: 14px; }
    .heading a { border-radius: 12px; color: #163666; flex-shrink: 0; }
    .eyebrow { color: #163666; font-size: 11px; font-weight: 700; letter-spacing: .8px; display: flex; align-items: center; gap: 7px; }
    .eyebrow mat-icon { font-size: 17px; width: 17px; height: 17px; }
    .list-heading { display: flex; justify-content: space-between; align-items: center; color: #334155; margin-bottom: 14px; font-size: 14px; }
    .list-heading span { color: #64748b; font-size: 12px; }
    .file-list { display: grid; gap: 10px; }
    .file-card { display: flex; align-items: center; gap: 16px; padding: 18px; background: white; border: 1px solid #e2e8f0; border-radius: 16px; }
    .file-icon, .empty-icon { flex-shrink: 0; display: grid; place-items: center; background: #f1f6ff; color: #163666; border-radius: 12px; width: 46px; height: 46px; }
    .file-details { flex: 1; min-width: 0; }
    .file-details h2 { margin: 0 0 6px; color: #1e293b; font-size: 14px; overflow-wrap: anywhere; }
    .file-details p { margin: 0; color: #64748b; font-size: 12px; }
    .actions { display: flex; align-items: center; gap: 6px; color: #64748b; }
    .actions button[mat-stroked-button] { color: #163666; border-radius: 10px; }
    .empty { text-align: center; padding: 70px 20px; border: 1px dashed #cbd5e1; border-radius: 18px; background: #fff; }
    .empty-icon { margin: 0 auto 18px; width: 58px; height: 58px; }
    .empty h2 { color: #1e293b; font-size: 18px; margin: 0 0 8px; }
    .empty p { margin: 0 auto 20px; max-width: 400px; }
    .primary { background: #163666 !important; color: white !important; }
    .notice { color: #be123c; background: #fff1f2; border-radius: 12px; padding: 14px; margin-bottom: 20px; }
    .notice button { border: 0; background: transparent; color: inherit; text-decoration: underline; cursor: pointer; }
    .status { color: #64748b; }
    @media (max-width: 600px) {
      .library-page { padding: 28px 16px 50px; }
      .heading { align-items: flex-start; flex-direction: column; }
      .heading h1 { font-size: 25px; }
      .file-card { flex-wrap: wrap; gap: 12px; }
      .actions { width: 100%; justify-content: flex-end; }
    }
  `],
})
export class StudentFilesComponent {
  readonly api = inject(ApiService);
  readonly items = signal<ReferenceDocument[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');
  constructor() { this.load(); }
  load(): void {
    this.loading.set(true); this.error.set('');
    this.api.referenceDocuments().subscribe({
      next: rows => { this.items.set(rows); this.loading.set(false); },
      error: () => { this.error.set('Chưa tải được tài liệu. Bạn vui lòng thử lại.'); this.loading.set(false); },
    });
  }
}
