import { Injectable, effect, inject, signal, untracked } from '@angular/core';
import { ApiService, StudentFile } from './api.service';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class StudentFilesService {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private generation = 0;
  readonly items = signal<StudentFile[]>([]);
  readonly selected = signal<File | null>(null);
  readonly busy = signal(false);
  readonly listLoading = signal(false);
  readonly error = signal('');
  constructor() {
    effect(() => {
      const student = this.auth.isStudent();
      const token = this.auth.token();
      untracked(() => { this.generation++; this.items.set([]); this.selected.set(null); this.error.set(''); this.busy.set(false); this.listLoading.set(false); if (student && token) this.refresh(); });
    });
  }
  refresh(): void {
    const generation = this.generation;
    this.listLoading.set(true);
    this.error.set('');
    this.api.studentFiles().subscribe({ next: items => { if (generation === this.generation) { this.items.set(items); this.listLoading.set(false); } }, error: () => { if (generation === this.generation) { this.listLoading.set(false); this.error.set('Không tải được kho tệp.'); } } });
  }
  upload(file: File): void {
    const generation = this.generation;
    this.busy.set(true); this.error.set('');
    this.api.uploadStudentFile(file).subscribe({
      next: () => { if (generation !== this.generation) return; this.selected.set(file); this.busy.set(false); this.refresh(); },
      error: () => { if (generation !== this.generation) return; this.busy.set(false); this.error.set('Không lưu được tệp. Kiểm tra định dạng, dung lượng và kết nối.'); },
    });
  }
  choose(item: StudentFile): void {
    const generation = this.generation;
    this.busy.set(true); this.error.set('');
    this.api.studentFileContent(item.file_id).subscribe({
      next: blob => { if (generation !== this.generation) return; this.selected.set(new File([blob], item.name)); this.busy.set(false); },
      error: () => { if (generation !== this.generation) return; this.busy.set(false); this.error.set('Không mở được tệp.'); },
    });
  }
  remove(item: StudentFile): void {
    const generation = this.generation;
    this.api.deleteStudentFile(item.file_id).subscribe({ next: () => { if (generation === this.generation) { if (this.selected()?.name === item.name) this.selected.set(null); this.refresh(); } }, error: () => { if (generation === this.generation) this.error.set('Không xóa được tệp.'); } });
  }
}
