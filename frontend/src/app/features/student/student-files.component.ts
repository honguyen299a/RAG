import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { StudentFile } from '../../core/api.service';
import { StudentFilesService } from '../../core/student-files.service';

@Component({
  standalone: true,
  imports: [DatePipe, RouterLink, MatButtonModule, MatIconModule],
  template: `
    <main class="library-page">
      <header class="heading">
        <div>
          <div class="eyebrow"><mat-icon>folder_open</mat-icon> THƯ VIỆN CÁ NHÂN</div>
          <h1>Tài liệu của tôi</h1>
          <p>Những tài liệu và hình ảnh bạn đã tải lên để hỏi đáp.</p>
        </div>
        <a routerLink="/chat" mat-stroked-button><mat-icon>add</mat-icon> Đặt câu hỏi mới</a>
      </header>

      @if (files.error()) {
        <div class="notice" role="alert">{{ files.error() }} <button type="button" (click)="files.refresh()">Thử lại</button></div>
      }
      @if (files.listLoading() && !files.items().length) {
        <p class="status" role="status">Đang tải tài liệu…</p>
      } @else if (!files.items().length && !files.error()) {
        <div class="empty">
          <span class="empty-icon"><mat-icon>folder_open</mat-icon></span>
          <h2>Chưa có tài liệu nào</h2>
          <p>Trong trang hỏi đáp, nhấn dấu + để tải tệp PDF, Word hoặc ảnh lên.</p>
          <a routerLink="/chat" mat-flat-button class="primary">Đến trang hỏi đáp</a>
        </div>
      } @else {
        <div class="list-heading"><strong>Tất cả tài liệu</strong><span>{{ files.items().length }} tệp</span></div>
        <div class="file-list">
          @for (file of files.items(); track file.file_id) {
            <article class="file-card">
              <div class="file-icon"><mat-icon>{{ isImage(file.name) ? 'image' : 'description' }}</mat-icon></div>
              <div class="file-details">
                <h2 [title]="file.name">{{ file.name }}</h2>
                <p>{{ isImage(file.name) ? 'Hình ảnh' : 'Tài liệu' }} · {{ sizeLabel(file.size) }} · {{ file.created_at | date:'dd/MM/yyyy' }}</p>
              </div>
              <div class="actions">
                <button mat-stroked-button type="button" [disabled]="files.busy()" (click)="askAbout(file)"><mat-icon>chat_bubble_outline</mat-icon> Hỏi về tệp</button>
                <button mat-icon-button type="button" [attr.aria-label]="'Xóa ' + file.name" title="Xóa tệp" (click)="remove(file)"><mat-icon>delete_outline</mat-icon></button>
              </div>
            </article>
          }
        </div>
      }
    </main>
  `,
  styles: [`
    .library-page { max-width: 1060px; margin: 0 auto; padding: 48px 32px 72px; }
    .heading { display: flex; justify-content: space-between; align-items: end; gap: 20px; margin-bottom: 36px; }
    .heading h1 { margin: 12px 0 8px; color: #0f172a; font-size: 30px; letter-spacing: -.7px; }
    .heading p, .empty p { color: #64748b; margin: 0; line-height: 1.6; font-size: 14px; }
    .heading a { border-radius: 12px; color: #0f766e; flex-shrink: 0; }
    .eyebrow { color: #0f766e; font-size: 11px; font-weight: 700; letter-spacing: .8px; display: flex; align-items: center; gap: 7px; }
    .eyebrow mat-icon { font-size: 17px; width: 17px; height: 17px; }
    .list-heading { display: flex; justify-content: space-between; align-items: center; color: #334155; margin-bottom: 14px; font-size: 14px; }
    .list-heading span { color: #64748b; font-size: 12px; }
    .file-list { display: grid; gap: 10px; }
    .file-card { display: flex; align-items: center; gap: 16px; padding: 18px; background: white; border: 1px solid #e2e8f0; border-radius: 16px; }
    .file-icon, .empty-icon { flex-shrink: 0; display: grid; place-items: center; background: #f0fdfa; color: #0f766e; border-radius: 12px; width: 46px; height: 46px; }
    .file-details { flex: 1; min-width: 0; }
    .file-details h2 { margin: 0 0 6px; color: #1e293b; font-size: 14px; overflow-wrap: anywhere; }
    .file-details p { margin: 0; color: #64748b; font-size: 12px; }
    .actions { display: flex; align-items: center; gap: 6px; color: #64748b; }
    .actions button[mat-stroked-button] { color: #0f766e; border-radius: 10px; }
    .empty { text-align: center; padding: 70px 20px; border: 1px dashed #cbd5e1; border-radius: 18px; background: #fff; }
    .empty-icon { margin: 0 auto 18px; width: 58px; height: 58px; }
    .empty h2 { color: #1e293b; font-size: 18px; margin: 0 0 8px; }
    .empty p { margin: 0 auto 20px; max-width: 400px; }
    .primary { background: #0f766e !important; color: white !important; }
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
  readonly files = inject(StudentFilesService);
  private readonly router = inject(Router);

  isImage(name: string): boolean { return /\.(png|jpe?g|tiff?|bmp)$/i.test(name); }
  sizeLabel(size: number): string { return size >= 1048576 ? `${(size / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.ceil(size / 1024))} KB`; }
  askAbout(file: StudentFile): void {
    void this.router.navigate(['/chat']).then(navigated => { if (navigated) this.files.choose(file); });
  }
  remove(file: StudentFile): void {
    if (window.confirm(`Xóa tệp "${file.name}" khỏi tài khoản?`)) this.files.remove(file);
  }
}
