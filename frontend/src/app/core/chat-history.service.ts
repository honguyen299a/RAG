import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { ApiService, ConversationSummary } from './api.service';
import { AuthService } from './auth.service';
import { Subscription } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class ChatHistoryService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private request?: Subscription;
  readonly items = signal<ConversationSummary[]>([]);
  readonly loading = signal(false);
  readonly error = signal('');

  constructor() {
    effect(() => {
      const student = this.auth.isStudent();
      const token = this.auth.token();
      untracked(() => {
        this.request?.unsubscribe();
        this.items.set([]);
        this.error.set('');
        this.loading.set(false);
        if (student && token) this.refresh();
      });
    });
  }

  refresh(): void {
    this.request?.unsubscribe();
    if (!this.auth.isStudent()) { this.items.set([]); return; }
    this.loading.set(true);
    this.error.set('');
    this.request = this.api.conversations().subscribe({
      next: items => { this.items.set(items); this.loading.set(false); },
      error: () => { this.error.set('Không tải được lịch sử.'); this.loading.set(false); },
    });
  }

  togglePin(item: ConversationSummary): void {
    this.api.pinConversation(item.conversation_id, !item.pinned).subscribe({
      next: () => this.refresh(),
      error: () => this.error.set('Không thể cập nhật ghim. Vui lòng thử lại.'),
    });
  }

  deleteConversation(item: ConversationSummary, onDeleted: () => void): void {
    this.api.deleteConversation(item.conversation_id).subscribe({
      next: () => { this.refresh(); onDeleted(); },
      error: () => this.error.set('Không thể xóa cuộc trò chuyện. Vui lòng thử lại.'),
    });
  }
}
