import { Component, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { AuthService } from './core/auth.service';
import { NavigationEnd, Router } from '@angular/router';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, map } from 'rxjs';
import { ChatHistoryService } from './core/chat-history.service';
import { ConversationSummary } from './core/api.service';

@Component({
  selector: 'rag-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, MatIconModule, MatMenuModule],
  template: `
    @if (landingPage()) {
      <router-outlet />
    } @else {
    <div class="app-layout">
      <!-- Mobile Top Bar (only visible on small screens) -->
      <header class="mobile-topbar">
        <button mat-icon-button type="button" class="menu-toggle-btn" (click)="toggleMobileMenu()" aria-label="Mở menu điều hướng">
          <mat-icon>{{ isMobileMenuOpen() ? 'close' : 'menu' }}</mat-icon>
        </button>
        <a class="mobile-brand" routerLink="/chat" (click)="closeMobileMenu()">
          <span class="mobile-brand-mark"><img class="qnu-logo" src="assets/logoQNU.png" alt=""></span>
          <span class="brand-text">
            <strong>Trường Đại học Quy Nhơn</strong>
            <small>Hỏi đáp quy chế sinh viên</small>
          </span>
        </a>
        <span class="mobile-status-dot" title="Hệ thống trực tuyến"></span>
      </header>

      <!-- Backdrop for mobile drawer -->
      @if (isMobileMenuOpen()) {
        <div class="sidebar-backdrop" (click)="closeMobileMenu()" aria-hidden="true"></div>
      }

      <!-- Vertical Left Sidebar -->
      <aside class="app-sidebar" [class.open]="isMobileMenuOpen()">
        <!-- Sidebar Brand Header -->
        <div class="sidebar-header">
          <a class="brand" routerLink="/chat" (click)="closeMobileMenu()" aria-label="Trang chủ hỏi đáp">
            <div class="brand-mark"><img class="qnu-logo" src="assets/logoQNU.png" alt=""></div>
            <div class="brand-text">
              <strong>Trường Đại học Quy Nhơn</strong>
              <small>Hỏi đáp quy chế sinh viên</small>
            </div>
          </a>
        </div>

        <!-- Sidebar Navigation (Vertical Mode) -->
        <div class="sidebar-content">
          <div class="nav-section-label">ĐIỀU HƯỚNG CHÍNH</div>
          <nav class="sidebar-nav" aria-label="Điều hướng chính">
            <a routerLink="/chat" routerLinkActive="active" class="nav-item" (click)="closeMobileMenu()">
              <mat-icon class="nav-icon">search</mat-icon>
              <span>Tra cứu quy chế</span>
            </a>

            @if (auth.isStudent()) {
              <a routerLink="/my-documents" routerLinkActive="active" class="nav-item" (click)="closeMobileMenu()">
                <mat-icon class="nav-icon">folder_open</mat-icon>
                <span>Tài liệu của tôi</span>
              </a>
            }

            @if (auth.isAdmin()) {
              <a routerLink="/admin/upload" routerLinkActive="active" class="nav-item" (click)="closeMobileMenu()">
                <mat-icon class="nav-icon">upload_file</mat-icon>
                <span>Tải tài liệu lên</span>
              </a>
              <a routerLink="/admin/manage" routerLinkActive="active" class="nav-item" (click)="closeMobileMenu()">
                <mat-icon class="nav-icon">folder_shared</mat-icon>
                <span>Quản lý tài liệu</span>
              </a>
            }

            @if (!auth.isAuthenticated()) {
              <div class="nav-section-label sub">TÀI KHOẢN</div>
              <a routerLink="/login" routerLinkActive="active" class="nav-item" (click)="closeMobileMenu()">
                <mat-icon class="nav-icon">login</mat-icon>
                <span>Đăng nhập</span>
              </a>
              <a routerLink="/student/register" routerLinkActive="active" class="nav-item" (click)="closeMobileMenu()">
                <mat-icon class="nav-icon">person_add</mat-icon>
                <span>Đăng ký sinh viên</span>
              </a>
            }
          </nav>
          @if (auth.isStudent()) {
            <section class="recent-chats" aria-label="Các cuộc trò chuyện đã lưu">
              <button type="button" class="new-chat-btn" (click)="newChat()">
                <mat-icon>add</mat-icon> Cuộc trò chuyện mới
              </button>
              <div class="nav-section-label sub">TRÒ CHUYỆN GẦN ĐÂY</div>
              @if (chatHistory.loading() && !chatHistory.items().length) {
                <p class="history-note" role="status">Đang tải lịch sử…</p>
              } @else if (chatHistory.error()) {
                <p class="history-note" role="alert">{{ chatHistory.error() }}</p>
                <button type="button" class="history-retry" (click)="chatHistory.refresh()">Thử lại</button>
              } @else if (!chatHistory.items().length) {
                <p class="history-note">Chưa có cuộc trò chuyện nào. Câu hỏi mới sẽ được lưu tại đây.</p>
              }
              @for (item of chatHistory.items(); track item.conversation_id) {
                <div class="recent-row"><a class="recent-chat" routerLink="/chat" [queryParams]="{ conversation: item.conversation_id }"
                  routerLinkActive="selected" [routerLinkActiveOptions]="{ exact: true }"
                  [title]="item.title" (click)="closeMobileMenu()">
                  <span><strong>{{ item.title }}</strong></span>
                </a><button type="button" class="small-action conversation-menu-trigger" [matMenuTriggerFor]="conversationMenu" [attr.aria-label]="'Tùy chọn cuộc trò chuyện ' + item.title"><mat-icon>more_vert</mat-icon></button>
                  <mat-menu #conversationMenu="matMenu">
                    <button mat-menu-item type="button" (click)="chatHistory.togglePin(item)"><mat-icon>push_pin</mat-icon><span>{{ item.pinned ? 'Bỏ ghim' : 'Ghim' }}</span></button>
                    <button mat-menu-item type="button" (click)="deleteConversation(item)"><mat-icon>delete_outline</mat-icon><span>Xóa cuộc trò chuyện</span></button>
                  </mat-menu>
                </div>
              }
            </section>
          }
        </div>

        <!-- Sidebar Footer -->
        <div class="sidebar-footer">
          <!-- System Status Pill -->
          <div class="status-card">
            <div class="status-indicator">
              <span class="pulse-beacon"></span>
              <span class="status-text">Hệ thống RAG trực tuyến</span>
            </div>
            <small class="status-sub">Cơ sở tri thức đang sẵn sàng</small>
          </div>

          <!-- User session / Logout section -->
          @if (auth.isAuthenticated()) {
            <div class="user-session-card">
              <div class="user-info">
                <span class="user-avatar">
                  <mat-icon>{{ auth.isAdmin() ? 'shield' : 'school' }}</mat-icon>
                </span>
                <div class="user-meta">
                  <strong>{{ auth.isAdmin() ? 'Quản trị viên' : 'Sinh viên' }}</strong>
                  <small>Đã đăng nhập</small>
                </div>
              </div>
              <button mat-button type="button" class="logout-btn" (click)="logout()">
                <mat-icon>logout</mat-icon>
                <span>Đăng xuất</span>
              </button>
            </div>
          }
        </div>
      </aside>

      <!-- Main Content Area -->
      <div class="content-wrapper">
        <main class="app-main">
          <router-outlet />
        </main>
      </div>
    </div>
    }
  `,
  styles: [`
    .recent-chats { margin-top: 20px; }
    .recent-row { display:flex; align-items:center; min-width:0; }
    .recent-row .recent-chat { flex:1; min-width:0; }
    .small-action { border:0; background:transparent; color:#64748b; cursor:pointer; padding:5px; }
    .small-action mat-icon { font-size:18px; width:18px; height:18px; }
    .new-chat-btn { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%;
      padding: 11px; border: 1px solid #b6d7fa; border-radius: 12px; background: #f1f6ff; color: #163666;
      font: inherit; font-size: 13px; font-weight: 600; cursor: pointer; }
    .recent-chat { display: flex; align-items: center; gap: 10px; border-radius: 10px; padding: 10px;
      text-decoration: none; color: #475569; margin: 3px 0; }
    .recent-chat:hover, .recent-chat.selected { background: #f1f6ff; color: #163666; }
    .recent-chat > mat-icon { font-size: 18px; flex-shrink: 0; }
    .recent-chat > span { min-width: 0; }
    .recent-chat strong { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
      font-size: 12.5px; font-weight: 600; }
    .recent-chat small { display: block; color: #64748b; font-size: 11px; margin-top: 4px; }
    .history-note { font-size: 12px; line-height: 1.6; color: #64748b; padding: 0 10px; }
    .history-retry { color: #163666; background: transparent; border: 0; cursor: pointer; padding: 8px 10px; }
    :host {
      display: block;
      min-height: 100vh;
    }

    .app-layout {
      display: flex;
      min-height: 100vh;
      width: 100%;
    }

    /* Vertical Sidebar */
    .app-sidebar {
      width: 310px;
      flex-shrink: 0;
      height: 100vh;
      position: sticky;
      top: 0;
      background: #cde9fc;
      border-right: 1px solid #e2e8f0;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      z-index: 50;
      box-shadow: 2px 0 12px rgba(0, 0, 0, 0.02);
      transition: transform 0.25s cubic-bezier(0.16, 1, 0.3, 1);
    }

    /* Sidebar Header */
    .sidebar-header, .mobile-topbar {
      background: #103e83;
    }
    .sidebar-header {
      padding: 18px 9px;
      border-bottom: 1px solid #134e93;
    }
    .brand {
      display: flex;
      align-items: center;
      gap: 7px;
      text-decoration: none;
      color: inherit;
      transition: opacity 0.15s ease;
    }
    .brand:hover {
      opacity: 0.9;
    }
    .brand-mark {
      width: 64px;
      height: 64px;
      flex-shrink: 0;
    }
    .brand-text {
      min-width: 0;
      flex: 1;
      container-type: inline-size;
      font-family: "Segoe UI", Arial, sans-serif;
    }
    .brand-text strong {
      display: block;
      font-size: clamp(12px, 7cqi, 16px);
      font-weight: 700;
      color: #ff5252;
      white-space: nowrap;
      line-height: 1.35;
    }
    .brand-text small {
      display: block;
      font-size: 12px;
      font-weight: 500;
      color: #deedff;
      line-height: 1.4;
      margin-top: 4px;
    }

    /* Sidebar Content & Vertical Nav */
    .sidebar-content {
      flex: 1;
      padding: 20px 14px;
      overflow-y: auto;
    }
    .nav-section-label {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.8px;
      color: #94a3b8;
      padding: 0 10px 10px;
    }
    .nav-section-label.sub {
      margin-top: 20px;
    }
    .sidebar-nav {
      display: flex;
      flex-direction: column;
      gap: 5px;
    }
    .nav-item {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 11px 14px;
      border-radius: 12px;
      text-decoration: none;
      color: #475569;
      font-size: 14px;
      font-weight: 600;
      transition: all 0.15s cubic-bezier(0.16, 1, 0.3, 1);
      border: 1px solid transparent;
    }
    .nav-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
      color: #64748b;
      transition: color 0.15s ease;
      flex-shrink: 0;
    }
    .nav-item:hover {
      color: #0f172a;
      background: #f8fafc;
      border-color: #f1f5f9;
    }
    .nav-item:hover .nav-icon {
      color: #163666;
    }
    .nav-item.active {
      background: #f1f6ff;
      color: #163666;
      border-color: #d5e5fa;
      font-weight: 700;
      box-shadow: 0 1px 3px rgba(22,54,102, 0.06);
    }
    .nav-item.active .nav-icon {
      color: #163666;
    }

    /* Sidebar Footer */
    .sidebar-footer {
      padding: 16px 14px 20px;
      border-top: 1px solid #f1f5f9;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .status-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 10px 12px;
    }
    .status-indicator {
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .status-text {
      font-size: 12px;
      font-weight: 700;
      color: #163666;
    }
    .status-sub {
      display: block;
      font-size: 11px;
      color: #64748b;
      margin-top: 3px;
      margin-left: 16px;
    }
    .pulse-beacon {
      position: relative;
      width: 8px;
      height: 8px;
      background: #087db8;
      border-radius: 50%;
      flex-shrink: 0;
    }
    .pulse-beacon::after {
      content: '';
      position: absolute;
      top: -3px;
      left: -3px;
      right: -3px;
      bottom: -3px;
      border-radius: 50%;
      background: rgba(38,93,177, 0.4);
      animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite;
    }
    @keyframes pulse-ring {
      0% { transform: scale(0.8); opacity: 1; }
      100% { transform: scale(2.2); opacity: 0; }
    }

    /* User Session Card */
    .user-session-card {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 10px 12px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .user-info {
      display: flex;
      align-items: center;
      gap: 8px;
      min-width: 0;
    }
    .user-avatar {
      width: 32px;
      height: 32px;
      border-radius: 8px;
      background: #f1f6ff;
      color: #163666;
      display: grid;
      place-items: center;
      flex-shrink: 0;
      border: 1px solid #d5e5fa;
    }
    .user-avatar mat-icon {
      font-size: 18px;
      width: 18px;
      height: 18px;
    }
    .user-meta strong {
      display: block;
      font-size: 12.5px;
      color: #0f172a;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .user-meta small {
      display: block;
      font-size: 11px;
      color: #64748b;
    }
    .logout-btn {
      color: #64748b !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      border-radius: 8px !important;
      height: 32px !important;
      padding: 0 10px !important;
      display: inline-flex !important;
      align-items: center !important;
      gap: 4px !important;
      min-width: auto !important;
    }
    .logout-btn mat-icon {
      font-size: 16px;
      width: 16px;
      height: 16px;
    }
    .logout-btn:hover {
      color: #e11d48 !important;
      background: #fff1f2 !important;
    }

    /* Content Wrapper & Main */
    .content-wrapper {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      min-height: 100vh;
      background: #f6f8fc;
    }
    .app-main {
      flex: 1;
      width: 100%;
    }

    /* Mobile Header & Backdrop (Hidden on Desktop) */
    .mobile-topbar {
      display: none;
    }
    .sidebar-backdrop {
      display: none;
    }

    /* Responsive for Tablet & Mobile */
    @media (max-width: 860px) {
      .content-wrapper { min-height: calc(100vh - 60px); min-height: calc(100dvh - 60px); }
      .app-layout {
        flex-direction: column;
      }
      .mobile-topbar {
        display: flex;
        height: 60px;
        flex-shrink: 0;
        position: sticky;
        top: 0;
        z-index: 40;
        color: white;
        border-bottom: 1px solid #e2e8f0;
        align-items: center;
        justify-content: space-between;
        padding: 0 16px;
      }
      .mobile-brand {
        display: flex;
        flex: 1;
        min-width: 0;
        align-items: center;
        gap: 10px;
        text-decoration: none;
        color: #0f172a;
      }
      .mobile-brand-mark {
        width: 46px;
        height: 46px;
        flex-shrink: 0;
      }
      .mobile-topbar .menu-toggle-btn { color: white; }
      .mobile-status-dot {
        width: 8px;
        height: 8px;
        background: #087db8;
        border-radius: 50%;
        box-shadow: 0 0 0 3px #e0efff;
      }

      /* Sliding Drawer Sidebar on Mobile */
      .app-sidebar {
        position: fixed;
        top: 0;
        left: 0;
        bottom: 0;
        width: min(310px, 88vw);
        z-index: 100;
        transform: translateX(-100%);
        box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.15);
      }
      .app-sidebar.open {
        transform: translateX(0);
      }
      .sidebar-backdrop {
        display: block;
        position: fixed;
        inset: 0;
        background: rgba(15, 23, 42, 0.4);
        backdrop-filter: blur(2px);
        -webkit-backdrop-filter: blur(2px);
        z-index: 90;
      }
    }
  `],
})
export class AppComponent {
  readonly auth = inject(AuthService);
  readonly chatHistory = inject(ChatHistoryService);
  private readonly router = inject(Router);
  readonly landingPage = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map(event => event.urlAfterRedirects.split(/[?#]/)[0] === '/'),
    ),
    { initialValue: this.router.url.split(/[?#]/)[0] === '/' },
  );
  readonly isMobileMenuOpen = signal(false);

  deleteConversation(item: ConversationSummary): void {
    if (!window.confirm(`Xóa cuộc trò chuyện "${item.title}"?`)) return;
    this.chatHistory.deleteConversation(item, () => {
      if (this.router.parseUrl(this.router.url).queryParams['conversation'] === item.conversation_id) this.newChat();
    });
  }

  newChat(): void {
    this.closeMobileMenu();
    void this.router.navigate(['/chat'], { queryParams: { new: Date.now() } });
  }

  toggleMobileMenu(): void {
    this.isMobileMenuOpen.update((open) => !open);
  }

  closeMobileMenu(): void {
    this.isMobileMenuOpen.set(false);
  }

  logout(): void {
    this.auth.logout();
    this.closeMobileMenu();
    void this.router.navigate(['/chat']);
  }
}
