import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MAT_DATE_LOCALE, provideNativeDateAdapter } from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService, DocumentItem } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';

@Component({
  standalone: true,
  providers: [provideNativeDateAdapter(), { provide: MAT_DATE_LOCALE, useValue: "vi-VN" }],
  imports: [MatDatepickerModule, CommonModule, RouterLink, ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatIconModule, MatProgressSpinnerModule],
  template: `
    <main class="admin-page">
      <!-- Admin Page Header -->
      <section class="admin-heading">
        <div class="heading-left">
          <div class="eyebrow-badge">
            <span class="badge-dot"></span>
            <span>HỆ THỐNG QUẢN TRỊ TRI THỨC</span>
          </div>
          <h1>{{ uploadPage ? 'Tải tài liệu lên' : 'Quản lý tài liệu' }}</h1>
        </div>
        <div class="heading-actions">
          <button mat-stroked-button class="logout-btn" (click)="logout()">
            <mat-icon>logout</mat-icon> Đăng xuất
          </button>
        </div>
      </section>

      <!-- Alert Banners -->
      @if (error()) {
        <div class="banner error">
          <mat-icon>error_outline</mat-icon>
          <div class="banner-body">
            <strong>Thông báo lỗi</strong>
            <p>{{ error() }}</p>
          </div>
        </div>
      }
      @if (notice()) {
        <div class="banner success" role="status">
          <mat-icon>check_circle</mat-icon>
          <div class="banner-body">
            <strong>Thành công</strong>
            <p>{{ notice() }}</p>
          </div>
        </div>
      }

      <!-- Main Content Grid -->
      <section class="content-grid">
        @if (uploadPage) {
        <!-- Upload Card -->
        <div class="card-panel upload-card">
          <div class="card-heading">
            <span class="card-icon"><mat-icon>upload_file</mat-icon></span>
            <div>
              <h2>Thêm văn bản mới</h2>
              <p>Hỗ trợ tệp định dạng PDF (có text layer) hoặc DOCX · Tối đa 20 MB</p>
            </div>
          </div>

          <form [formGroup]="form" (ngSubmit)="upload(successDialog)">
            <mat-form-field appearance="outline" class="full">
              <mat-label>Tên văn bản quy chế</mat-label>
              <input matInput formControlName="title" placeholder="VD: Quy chế đào tạo trình độ đại học chính quy">
            </mat-form-field>

            <div class="two-col">
              <mat-form-field appearance="outline">
                <mat-label>Số hiệu / Phiên bản</mat-label>
                <input matInput formControlName="version" placeholder="VD: 2024 / QĐ-ĐHQN">
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Cơ quan ban hành</mat-label>
                <input matInput formControlName="issuing_authority" placeholder="VD: Trường ĐH Quy Nhơn">
              </mat-form-field>
            </div>

            <div class="two-col">
              <mat-form-field appearance="outline">
                <mat-label>Ngày ban hành</mat-label>
                <input matInput [matDatepicker]="dateissuedate0" formControlName="issue_date" readonly placeholder="Chọn ngày" (dateChange)="setDate(form.controls.issue_date, $event.value)"><mat-datepicker-toggle matSuffix [for]="dateissuedate0"></mat-datepicker-toggle><mat-datepicker #dateissuedate0 panelClass="qnu-calendar"><mat-datepicker-actions><button mat-button type="button" (click)="form.controls.issue_date.setValue(''); dateissuedate0.close()">Xóa ngày</button><button mat-flat-button matDatepickerApply>Chọn ngày</button></mat-datepicker-actions></mat-datepicker>
              </mat-form-field>
              <mat-form-field appearance="outline">
                <mat-label>Ngày bắt đầu hiệu lực</mat-label>
                <input matInput [matDatepicker]="dateeffectivefrom0" formControlName="effective_from" readonly placeholder="Chọn ngày" (dateChange)="setDate(form.controls.effective_from, $event.value)"><mat-datepicker-toggle matSuffix [for]="dateeffectivefrom0"></mat-datepicker-toggle><mat-datepicker #dateeffectivefrom0 panelClass="qnu-calendar"><mat-datepicker-actions><button mat-button type="button" (click)="form.controls.effective_from.setValue(''); dateeffectivefrom0.close()">Xóa ngày</button><button mat-flat-button matDatepickerApply>Chọn ngày</button></mat-datepicker-actions></mat-datepicker>
              </mat-form-field>
            </div>

            <mat-form-field appearance="outline" class="full">
              <mat-label>Ngày hết hiệu lực (nếu có)</mat-label>
              <input matInput [matDatepicker]="dateeffectiveto0" formControlName="effective_to" readonly placeholder="Chọn ngày" (dateChange)="setDate(form.controls.effective_to, $event.value)"><mat-datepicker-toggle matSuffix [for]="dateeffectiveto0"></mat-datepicker-toggle><mat-datepicker #dateeffectiveto0 panelClass="qnu-calendar"><mat-datepicker-actions><button mat-button type="button" (click)="form.controls.effective_to.setValue(''); dateeffectiveto0.close()">Xóa ngày</button><button mat-flat-button matDatepickerApply>Chọn ngày</button></mat-datepicker-actions></mat-datepicker>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full">
              <mat-label>Thay thế văn bản (ID văn bản cũ, nếu có)</mat-label>
              <input matInput formControlName="replaces_document_id" placeholder="ID văn bản">
            </mat-form-field>

            <!-- File Upload Picker -->
            <label class="file-picker" [class.has-file]="selectedFile()">
              <input type="file" accept=".pdf,.docx" (change)="selectFile($event)">
              <div class="file-picker-inner">
                <mat-icon>{{ selectedFile() ? 'check_circle' : 'cloud_upload' }}</mat-icon>
                <div class="file-picker-text">
                  <strong>{{ fileName() || 'Nhấp để chọn tệp PDF hoặc DOCX' }}</strong>
                  <small>{{ selectedFile() ? 'Tệp đã sẵn sàng tải lên' : 'Kéo thả hoặc duyệt tệp từ máy tính' }}</small>
                </div>
              </div>
            </label>

            <button 
              mat-flat-button 
              class="upload-button" 
              type="submit" 
              [disabled]="form.invalid || !selectedFile() || uploading()">
              @if (uploading()) {
                <mat-spinner diameter="18" class="inline-spinner"></mat-spinner>
                <span>Đang tải lên và xử lý...</span>
              } @else {
                <mat-icon>cloud_upload</mat-icon>
                <span>Tải lên và xử lý văn bản</span>
              }
            </button>
          </form>
        </div>

        } @else {
        <div class="card-panel library-card">
          <div class="library-heading">
            <div>
              <h2>Danh mục tài liệu hiện có</h2>
              <p>Hiện có <strong>{{ documents().length }}</strong> văn bản trong kho tri thức</p>
            </div>
            <button mat-icon-button class="refresh-btn" aria-label="Làm mới danh sách" (click)="load()" title="Làm mới danh sách">
              <mat-icon>refresh</mat-icon>
            </button>
          </div>

          @if (loading()) {
            <div class="loading-state">
              <mat-spinner diameter="32"></mat-spinner>
              <p>Đang tải danh sách tài liệu...</p>
            </div>
          }

          @if (!loading() && documents().length === 0) {
            <div class="empty-state">
              <div class="empty-icon"><mat-icon>folder_open</mat-icon></div>
              <h3>Chưa có tài liệu nào</h3>
              <a routerLink="/admin/upload">Tải văn bản đầu tiên lên</a>
            </div>
          }

          @if (!loading() && documents().length > 0) {
            <div class="table-wrap">
              <table class="doc-table">
                <thead>
                  <tr>
                    <th>VĂN BẢN QUY CHẾ</th>
                    <th>LỊCH SỬ TẢI LÊN</th>
                    <th>HIỆU LỰC</th>
                    <th>TRẠNG THÁI XỬ LÝ</th>
                    <th class="text-right">THAO TÁC</th>
                  </tr>
                </thead>
                <tbody>
                  @for (doc of documents(); track doc.document_id) {
                    @let state = documentState(doc);
                    <tr>
                      <td>
                        <div class="doc-cell">
                          <span class="file-type-badge" [class.pdf]="doc.type === 'PDF'" [class.docx]="doc.type !== 'PDF'">
                            <mat-icon>{{ doc.type === 'PDF' ? 'picture_as_pdf' : 'description' }}</mat-icon>
                          </span>
                          <div class="doc-meta-info">
                            <strong class="doc-title-text" [title]="doc.title">{{ doc.title }}</strong>
                            <div class="doc-subtags">
                              <span class="type-tag">{{ doc.type }}</span>
                              @if (doc.version) {
                                <span class="version-tag">v{{ doc.version }}</span>
                              }
                            </div>
                          </div>
                        </div>
                      </td>

                      <td class="date-cell">
                        <div class="date-info">
                          <span>{{ doc.created_at ? ((doc.created_at + 'Z') | date:'dd/MM/yyyy HH:mm':'+0700') : 'Chưa ghi nhận' }}</span>
                          <span>{{ doc.uploaded_by || 'Chưa ghi nhận tài khoản' }}</span>
                        </div>
                      </td>
                      <td class="date-cell">
                        <div class="date-info">
                          <span class="date-main">{{ doc.effective_from || 'Chưa thiết lập' }}</span>
                          <span class="validity-status" [class.active]="state !== 'expired'" [class.expired]="state === 'expired'">
                            {{ doc.effective_to ? 'Đến ' + doc.effective_to : (state === 'expired' ? 'Hết hiệu lực' : 'Không có ngày kết thúc') }}
                          </span>
                        </div>
                      </td>

                      <td>
                        <span class="state-badge" [ngClass]="state">
                          <span class="state-dot"></span>
                          {{ stateLabels[state] }}
                        </span>
                      </td>

                      <td class="actions-cell">
                        <div class="actions-group">
                          <button mat-icon-button class="action-btn edit" aria-label="Chỉnh sửa thông tin văn bản" (click)="openEdit(doc)" title="Chỉnh sửa thông tin">
                            <mat-icon>edit</mat-icon>
                          </button>
                          <button mat-icon-button class="action-btn disable" aria-label="Vô hiệu hóa" [disabled]="doc.effective_status !== 'ACTIVE' || deactivating()" (click)="toDeactivate.set(doc); confirmDialog.showModal()" title="Vô hiệu hóa">
                            <mat-icon>block</mat-icon>
                          </button>
                        </div>
                      </td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }

          <div class="table-footnote">
            <mat-icon>info</mat-icon>
            <span>Trạng thái xử lý (READY/PROCESSING) và trạng thái hiệu lực pháp lý được quản lý độc lập.</span>
          </div>
        </div>
        }
      </section>
      @if (editing(); as document) {
        <div class="edit-backdrop" (click)="closeEdit()">
          <section class="edit-dialog" role="dialog" aria-modal="true" aria-labelledby="edit-heading" (click)="$event.stopPropagation()">
            <div class="edit-heading"><div><h2 id="edit-heading">Chỉnh sửa thông tin</h2><p>Tệp {{ document.type }} đã tải lên được giữ nguyên.</p></div>
              <button mat-icon-button type="button" aria-label="Đóng" [disabled]="savingEdit()" (click)="closeEdit()"><mat-icon>close</mat-icon></button>
            </div>
            <form [formGroup]="editForm" (ngSubmit)="saveEdit()">
              <mat-form-field appearance="outline" class="full"><mat-label>Tên văn bản</mat-label><input matInput formControlName="title" required maxlength="500"></mat-form-field>
              <div class="two-col">
                <mat-form-field appearance="outline"><mat-label>Số hiệu / Phiên bản</mat-label><input matInput formControlName="version" maxlength="100"></mat-form-field>
                <mat-form-field appearance="outline"><mat-label>Cơ quan ban hành</mat-label><input matInput formControlName="issuing_authority" maxlength="255"></mat-form-field>
              </div>
              <div class="two-col">
                <mat-form-field appearance="outline"><mat-label>Ngày ban hành</mat-label><input matInput [matDatepicker]="dateissuedate1" formControlName="issue_date" readonly placeholder="Chọn ngày" (dateChange)="setDate(editForm.controls.issue_date, $event.value)"><mat-datepicker-toggle matSuffix [for]="dateissuedate1"></mat-datepicker-toggle><mat-datepicker #dateissuedate1 panelClass="qnu-calendar"><mat-datepicker-actions><button mat-button type="button" (click)="editForm.controls.issue_date.setValue(''); dateissuedate1.close()">Xóa ngày</button><button mat-flat-button matDatepickerApply>Chọn ngày</button></mat-datepicker-actions></mat-datepicker></mat-form-field>
                <mat-form-field appearance="outline"><mat-label>Ngày bắt đầu hiệu lực</mat-label><input matInput [matDatepicker]="dateeffectivefrom1" formControlName="effective_from" readonly placeholder="Chọn ngày" (dateChange)="setDate(editForm.controls.effective_from, $event.value)"><mat-datepicker-toggle matSuffix [for]="dateeffectivefrom1"></mat-datepicker-toggle><mat-datepicker #dateeffectivefrom1 panelClass="qnu-calendar"><mat-datepicker-actions><button mat-button type="button" (click)="editForm.controls.effective_from.setValue(''); dateeffectivefrom1.close()">Xóa ngày</button><button mat-flat-button matDatepickerApply>Chọn ngày</button></mat-datepicker-actions></mat-datepicker></mat-form-field>
              </div>
              <mat-form-field appearance="outline" class="full"><mat-label>Ngày hết hiệu lực (nếu có)</mat-label><input matInput [matDatepicker]="dateeffectiveto1" formControlName="effective_to" readonly placeholder="Chọn ngày" (dateChange)="setDate(editForm.controls.effective_to, $event.value)"><mat-datepicker-toggle matSuffix [for]="dateeffectiveto1"></mat-datepicker-toggle><mat-datepicker #dateeffectiveto1 panelClass="qnu-calendar"><mat-datepicker-actions><button mat-button type="button" (click)="editForm.controls.effective_to.setValue(''); dateeffectiveto1.close()">Xóa ngày</button><button mat-flat-button matDatepickerApply>Chọn ngày</button></mat-datepicker-actions></mat-datepicker></mat-form-field>
              @if (editError()) { <p class="edit-error" role="alert">{{ editError() }}</p> }
              <p class="edit-note">Gia hạn văn bản hết hiệu lực sẽ kích hoạt lại văn bản theo thời hạn mới.</p>
              <div class="edit-actions"><button mat-stroked-button type="button" [disabled]="savingEdit()" (click)="closeEdit()">Hủy</button><button mat-flat-button class="edit-save" type="submit" [disabled]="savingEdit() || editForm.invalid">{{ savingEdit() ? 'Đang lưu…' : 'Lưu thay đổi' }}</button></div>
            </form>
          </section>
        </div>
      }
      <dialog #successDialog class="confirm-dialog" aria-labelledby="upload-heading" aria-describedby="upload-message">
        <mat-icon class="success-icon">check_circle</mat-icon>
        <h2 id="upload-heading">Tải tài liệu lên thành công</h2>
        <p id="upload-message">Đã nhận “{{ uploadedTitle() }}”. Bạn có thể theo dõi tiến độ xử lý trong mục Quản lý tài liệu.</p>
        <div class="confirm-actions">
          <button mat-stroked-button type="button" autofocus (click)="successDialog.close()">Đóng</button>
          <a mat-flat-button routerLink="/admin/manage" (click)="successDialog.close()">Quản lý tài liệu</a>
        </div>
      </dialog>
      <dialog #confirmDialog class="confirm-dialog" aria-labelledby="confirm-heading" aria-describedby="confirm-message" (close)="toDeactivate.set(null)">
        <mat-icon class="confirm-icon">block</mat-icon>
        <h2 id="confirm-heading">Vô hiệu hóa văn bản?</h2>
        <p id="confirm-message">“{{ toDeactivate()?.title }}” sẽ ngừng được dùng để trả lời câu hỏi và vẫn được lưu trong danh mục.</p>
        <div class="confirm-actions">
          <button mat-stroked-button type="button" autofocus (click)="confirmDialog.close()">Hủy</button>
          <button mat-flat-button class="confirm-disable" type="button" (click)="deactivate(); confirmDialog.close()">Vô hiệu hóa</button>
        </div>
      </dialog>
    </main>
  `,
  styles: [`
    .confirm-dialog { width: min(420px, calc(100% - 32px)); padding: 28px; border: 1px solid #dbe3ef; border-radius: 20px; color: #163666; box-shadow: 0 20px 70px #10294a33; }
    .confirm-dialog::backdrop { background: rgba(15, 30, 54, .48); }
    .success-icon { color: #167443; background: #ecfdf3; border-radius: 12px; padding: 10px; box-sizing: content-box; }
    .confirm-icon { background: #fff1f2; color: #b42339; padding: 10px; box-sizing: content-box; border-radius: 12px; }
    .confirm-dialog h2 { margin: 16px 0 8px; font-size: 20px; }
    .confirm-dialog p { margin: 0; color: #475569; line-height: 1.6; overflow-wrap: anywhere; }
    .confirm-actions { margin-top: 24px; display: flex; justify-content: flex-end; gap: 10px; }
    .confirm-actions .confirm-disable { background: #b42339; color: white; }
    .admin-page {
      max-width: 1320px;
      margin: 0 auto;
      padding: 40px 24px 60px;
    }

    /* Heading */
    .admin-heading {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 20px;
      margin-bottom: 32px;
    }
    .eyebrow-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 5px 14px;
      background: #f1f7ff;
      border: 1px solid #c4def9;
      border-radius: 9999px;
      color: #205498;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 1px;
      margin-bottom: 12px;
    }
    .badge-dot {
      width: 7px;
      height: 7px;
      background: #087db8;
      border-radius: 50%;
    }
    .admin-heading h1 {
      font-size: 32px;
      font-weight: 800;
      letter-spacing: -1px;
      color: #0f172a;
      margin: 0 0 8px;
    }
    .subheading {
      color: #64748b;
      font-size: 14.5px;
      line-height: 1.6;
      margin: 0;
    }
    .logout-btn {
      border-radius: 9999px !important;
      border-color: #cbd5e1 !important;
      color: #475569 !important;
      font-weight: 600 !important;
      height: 40px !important;
      padding: 0 16px !important;
    }
    .logout-btn:hover {
      background: #fff1f2 !important;
      color: #be123c !important;
      border-color: #fecdd3 !important;
    }
    .logout-btn mat-icon {
      font-size: 18px;
      margin-right: 6px;
    }

    /* Banners */
    .banner {
      display: flex;
      align-items: flex-start;
      gap: 12px;
      padding: 14px 18px;
      border-radius: 16px;
      margin-bottom: 24px;
      font-size: 13.5px;
    }
    .banner-body strong {
      display: block;
      margin-bottom: 2px;
    }
    .banner-body p {
      margin: 0;
    }
    .banner.error {
      background: #fff1f2;
      border: 1px solid #fecdd3;
      color: #9f1239;
    }
    .banner.error mat-icon {
      color: #e11d48;
    }
    .banner.success {
      background: #f1f7ff;
      border: 1px solid #c4def9;
      color: #12305c;
    }
    .banner.success mat-icon {
      color: #087db8;
    }

    /* Content Grid */
    .content-grid {
      display: grid;
      grid-template-columns: minmax(0, 1fr);
      gap: 24px;
      align-items: start;
    }
    .card-panel {
      width: 100%;
      min-width: 0;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 24px;
      padding: 28px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.04), 0 8px 10px -6px rgba(0, 0, 0, 0.02);
    }

    .upload-card { max-width: 780px; justify-self: center; }

    /* Card Heading */
    .card-heading {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 24px;
      padding-bottom: 16px;
      border-bottom: 1px solid #f1f5f9;
    }
    .card-icon {
      width: 44px;
      height: 44px;
      display: grid;
      place-items: center;
      border-radius: 12px;
      background: #f1f6ff;
      color: #163666;
      border: 1px solid #d5e5fa;
      flex-shrink: 0;
    }
    .card-heading h2 {
      font-size: 17px;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 4px;
    }
    .card-heading p {
      font-size: 12px;
      color: #64748b;
      margin: 0;
    }

    /* Form */
    .full {
      width: 100%;
    }
    .two-col {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    /* File Picker */
    .file-picker {
      display: block;
      border: 2px dashed #cbd5e1;
      background: #f8fafc;
      border-radius: 16px;
      padding: 20px 16px;
      margin: 8px 0 18px;
      cursor: pointer;
      transition: all 0.2s ease;
    }
    .file-picker:hover {
      border-color: #163666;
      background: #f1f6ff;
    }
    .file-picker.has-file {
      border-color: #087db8;
      background: #eff6ff;
    }
    .file-picker input {
      position: absolute;
      width: 1px;
      height: 1px;
      opacity: 0;
      pointer-events: none;
    }
    .file-picker-inner {
      display: flex;
      align-items: center;
      gap: 14px;
    }
    .file-picker-inner mat-icon {
      font-size: 28px;
      width: 28px;
      height: 28px;
      color: #163666;
    }
    .file-picker.has-file .file-picker-inner mat-icon {
      color: #087db8;
    }
    .file-picker-text strong {
      display: block;
      font-size: 13px;
      color: #1e293b;
      word-break: break-all;
    }
    .file-picker-text small {
      display: block;
      font-size: 11.5px;
      color: #64748b;
      margin-top: 2px;
    }

    /* Upload Button */
    .upload-button {
      width: 100%;
      height: 46px !important;
      border-radius: 12px !important;
      background: linear-gradient(135deg, #163666 0%, #12305c 100%) !important;
      color: #ffffff !important;
      font-weight: 600 !important;
      font-size: 14px !important;
      box-shadow: 0 4px 12px rgba(22,54,102, 0.2) !important;
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      gap: 8px !important;
    }
    .upload-button mat-icon {
      font-size: 20px;
    }
    .inline-spinner {
      display: inline-block;
      margin-right: 6px;
    }

    /* Library Card */
    .library-heading {
      display: flex;
      align-items: center;
      justify-content: space-between;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid #f1f5f9;
    }
    .library-heading h2 {
      font-size: 18px;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 4px;
    }
    .library-heading p {
      font-size: 13px;
      color: #64748b;
      margin: 0;
    }
    .refresh-btn {
      color: #64748b !important;
      border-radius: 9999px !important;
    }
    .refresh-btn:hover {
      color: #163666 !important;
      background: #f1f6ff !important;
    }

    /* Table */
    .table-wrap {
      overflow-x: auto;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
    }
    .doc-table {
      width: 100%;
      border-collapse: collapse;
      min-width: 540px;
      text-align: left;
    }
    .doc-table th {
      background: #f8fafc;
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 0.8px;
      color: #475569;
      padding: 12px 16px;
      border-bottom: 1px solid #e2e8f0;
    }
    .doc-table td {
      padding: 14px 16px;
      border-bottom: 1px solid #f1f5f9;
      font-size: 13px;
      color: #334155;
    }
    .doc-table tr:last-child td {
      border-bottom: none;
    }
    .doc-table tr:hover td {
      background: #fafaf9;
    }

    /* Doc Cell */
    .doc-cell {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .file-type-badge {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .file-type-badge.pdf {
      background: #fff1f2;
      color: #e11d48;
      border: 1px solid #fecdd3;
    }
    .file-type-badge.docx {
      background: #eff6ff;
      color: #2563eb;
      border: 1px solid #bfdbfe;
    }
    .file-type-badge mat-icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    .doc-meta-info {
      min-width: 0;
    }
    .doc-title-text {
      display: block;
      color: #0f172a;
      font-weight: 600;
      font-size: 13.5px;
      max-width: 320px;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      margin-bottom: 4px;
    }
    .doc-subtags {
      display: flex;
      gap: 6px;
    }
    .type-tag, .version-tag {
      font-size: 10.5px;
      font-weight: 600;
      padding: 1px 6px;
      border-radius: 4px;
      background: #f1f5f9;
      color: #64748b;
    }
    .version-tag {
      background: #f1f7ff;
      color: #087db8;
    }

    /* Date Cell */
    .date-info {
      display: flex;
      flex-direction: column;
      gap: 3px;
    }
    .date-main {
      font-weight: 600;
      color: #1e293b;
      font-size: 12.5px;
    }
    .validity-status {
      font-size: 11px;
      color: #94a3b8;
    }
    .validity-status.active {
      color: #087db8;
      font-weight: 600;
    }

    /* Status Badges */
    .state-badge {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 10px;
      border-radius: 9999px;
      font-size: 11.5px;
      font-weight: 600;
      background: #f1f5f9;
      color: #64748b;
    }
    .state-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
    }
    .state-badge.ready {
      background: #ecfdf3;
      color: #166534;
      border: 1px solid #bbf7d0;
    }
    .validity-status.expired { color: #be123c; }
    .state-badge.expired,
    .state-badge.failed {
      background: #fff1f2;
      color: #be123c;
      border: 1px solid #fecdd3;
    }
    .state-badge.waiting,
    .state-badge.pending,
    .state-badge.processing {
      background: #fefce8;
      color: #b45309;
      border: 1px solid #fef08a;
    }

    /* Actions */
    .text-right {
      text-align: right;
    }
    .actions-cell {
      text-align: right;
    }
    .actions-group {
      display: inline-flex;
      gap: 4px;
    }
    .action-btn {
      width: 32px !important;
      height: 32px !important;
      padding: 0 !important;
      border-radius: 8px !important;
      color: #64748b !important;
    }
    .action-btn mat-icon {
      font-size: 18px;
    }
    .action-btn.edit:hover {
      color: #163666 !important;
      background: #f1f6ff !important;
    }
    .action-btn.disable:hover {
      color: #e11d48 !important;
      background: #fff1f2 !important;
    }
    .edit-backdrop { position: fixed; inset: 0; z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 16px; background: rgba(15, 23, 42, .55); }
    .edit-dialog { width: min(660px, 100%); max-height: 90vh; overflow-y: auto; background: #fff; border-radius: 20px; padding: 26px; box-shadow: 0 20px 55px rgba(15,23,42,.2); }
    .edit-heading { display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; margin-bottom: 20px; }
    .edit-heading h2 { margin: 0 0 6px; font-size: 20px; color: #0f172a; }
    .edit-heading p, .edit-note { margin: 0; color: #64748b; font-size: 13px; }
    .edit-error { color: #be123c; font-size: 13px; margin: 0 0 12px; }
    .edit-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 20px; }
    .edit-save { background: #163666 !important; color: #fff !important; }

    /* States */
    .loading-state, .empty-state {
      padding: 48px 24px;
      text-align: center;
      display: grid;
      place-items: center;
      gap: 12px;
      color: #64748b;
    }
    .empty-icon {
      width: 56px;
      height: 56px;
      border-radius: 16px;
      background: #f1f5f9;
      display: grid;
      place-items: center;
      color: #94a3b8;
    }
    .empty-icon mat-icon {
      font-size: 32px;
      width: 32px;
      height: 32px;
    }
    .empty-state h3 {
      font-size: 16px;
      font-weight: 700;
      color: #1e293b;
      margin: 0;
    }
    .empty-state p {
      font-size: 13px;
      max-width: 380px;
      margin: 0;
      line-height: 1.5;
    }
    .table-footnote {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-top: 16px;
      font-size: 11.5px;
      color: #94a3b8;
    }
    .table-footnote mat-icon {
      font-size: 15px;
      width: 15px;
      height: 15px;
    }

    /* Responsive */
    @media (max-width: 1060px) {
      .content-grid {
        grid-template-columns: 1fr;
      }
    }
    @media (max-width: 640px) {
      .admin-heading {
        flex-direction: column;
      }
      .admin-page {
        padding: 24px 16px 40px;
      }
      .two-col {
        grid-template-columns: 1fr;
      }
      .card-panel {
      min-width: 0;
        padding: 20px;
      }
    }
  `],
})
export class AdminComponent implements OnInit {
  private readonly api = inject(ApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  readonly uploadPage = inject(ActivatedRoute).snapshot.data['uploadPage'] === true;
  private readonly fb = inject(FormBuilder);
  readonly documents = signal<DocumentItem[]>([]);
  readonly loading = signal(false);
  readonly uploading = signal(false);
  readonly selectedFile = signal<File | null>(null);
  readonly fileName = signal('');
  readonly error = signal('');
  readonly notice = signal('');
  readonly editing = signal<DocumentItem | null>(null);
  readonly savingEdit = signal(false);
  readonly editError = signal('');
  readonly editForm = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(500)]],
    version: ['', Validators.maxLength(100)], issuing_authority: ['', Validators.maxLength(255)],
    issue_date: [''], effective_from: [''], effective_to: [''],
  });
  readonly form = this.fb.nonNullable.group({
    title: ['', [Validators.required, Validators.maxLength(500)]],
    version: [''], issuing_authority: [''], issue_date: [''], effective_from: [''], effective_to: [''], replaces_document_id: [''],
  });

  setDate(control: { setValue(value: string): void }, date: Date | null): void {
    control.setValue(date ? [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-') : '');
  }

  ngOnInit(): void { if (!this.uploadPage) this.load(); }

  readonly stateLabels = {
    ready: 'Sẵn sàng tra cứu', pending: 'Chờ xử lý', processing: 'Đang phân tích',
    waiting: 'Chờ hiệu lực', expired: 'Hết hiệu lực', failed: 'Lỗi xử lý',
  };

  documentState(doc: DocumentItem): keyof typeof this.stateLabels {
    const now = new Date();
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-');
    if (doc.effective_status === 'EXPIRED' || (doc.effective_to && doc.effective_to < today)) return 'expired';
    if (doc.processing_status === 'FAILED') return 'failed';
    if (doc.processing_status === 'PROCESSING') return 'processing';
    if (doc.processing_status !== 'READY') return 'pending';
    if (!doc.effective_from || doc.effective_from > today) return 'waiting';
    return 'ready';
  }

  selectFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;
    this.selectedFile.set(file); this.fileName.set(file?.name ?? '');
  }

  load(): void {
    this.loading.set(true); this.error.set('');
    this.api.documents().subscribe({ next: (items) => { this.documents.set(items); this.loading.set(false); }, error: () => { this.loading.set(false); this.error.set('Không tải được danh sách. Hãy đăng nhập lại hoặc thử lại.'); } });
  }

  readonly uploadedTitle = signal('');

  upload(successDialog: HTMLDialogElement): void {
    const file = this.selectedFile();
    if (this.form.invalid || !file) return;
    const data = new FormData();
    data.append('file', file);
    for (const [key, value] of Object.entries(this.form.getRawValue())) if (value) data.append(key, value);
    this.uploading.set(true); this.error.set(''); this.notice.set('');
    const title = this.form.controls.title.value.trim();
    this.api.upload(data).subscribe({
      next: () => {
        this.uploading.set(false);
        this.uploadedTitle.set(title);
        this.form.reset();
        this.selectedFile.set(null);
        this.fileName.set('');
        if (successDialog.isConnected) successDialog.showModal();
      },
      error: (err: { error?: { message?: string } }) => { this.uploading.set(false); this.error.set(err.error?.message || 'Không tải lên được tài liệu.'); },
    });
  }

  openEdit(document: DocumentItem): void {
    this.editError.set('');
    this.editForm.reset({ title: document.title, version: document.version ?? '', issuing_authority: document.issuing_authority ?? '', issue_date: document.issue_date ?? '', effective_from: document.effective_from ?? '', effective_to: document.effective_to ?? '' });
    this.editing.set(document);
  }

  closeEdit(): void { if (!this.savingEdit()) this.editing.set(null); }

  private localToday(): string {
    const date = new Date();
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');
  }

  saveEdit(): void {
    const document = this.editing();
    if (!document || this.savingEdit() || this.editForm.invalid) return;
    const values = this.editForm.getRawValue();
    if (!values.title.trim()) { this.editError.set('Vui lòng nhập tên văn bản.'); return; }
    if (values.effective_from && values.effective_to && values.effective_to < values.effective_from) { this.editError.set('Ngày hết hiệu lực phải sau hoặc bằng ngày bắt đầu.'); return; }
    this.savingEdit.set(true); this.editError.set(''); this.notice.set('');
    this.api.updateDocument(document.document_id, {
      ...(document.effective_status === 'EXPIRED' &&
          values.effective_from && (!values.effective_to || values.effective_to >= this.localToday())
          ? { effective_status: 'ACTIVE' } : {}),
      title: values.title.trim(), version: values.version.trim() || null,
      issuing_authority: values.issuing_authority.trim() || null, issue_date: values.issue_date || null,
      effective_from: values.effective_from || null, effective_to: values.effective_to || null,
    }).subscribe({
      next: () => { this.savingEdit.set(false); this.editing.set(null); this.notice.set('Đã cập nhật thông tin văn bản.'); this.load(); },
      error: (err: { error?: { message?: string } }) => { this.savingEdit.set(false); this.editError.set(err.error?.message || 'Không cập nhật được văn bản. Vui lòng thử lại.'); },
    });
  }

  readonly toDeactivate = signal<DocumentItem | null>(null);
  readonly deactivating = signal(false);

  deactivate(): void {
    const document = this.toDeactivate();
    if (!document || this.deactivating()) return;
    this.deactivating.set(true);
    this.notice.set('');
    this.error.set('');
    this.api.deactivateDocument(document.document_id).subscribe({
      next: () => {
        this.deactivating.set(false);
        this.notice.set(`Đã vô hiệu hóa “${document.title}”.`);
        this.load();
      },
      error: () => {
        this.deactivating.set(false);
        this.error.set('Chưa thể vô hiệu hóa văn bản. Bạn vui lòng thử lại.');
      },
    });
  }

  logout(): void { this.auth.logout(); void this.router.navigate(['/login']); }
}
