import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import * as i0 from "@angular/core";
import * as i1 from "@angular/common";
import * as i2 from "@angular/forms";
import * as i3 from "@angular/material/button";
import * as i4 from "@angular/material/card";
import * as i5 from "@angular/material/form-field";
import * as i6 from "@angular/material/input";
import * as i7 from "@angular/material/icon";
import * as i8 from "@angular/material/progress-spinner";
const _forTrack0 = ($index, $item) => $item.document_id;
function AdminComponent_Conditional_13_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 5)(1, "mat-icon");
    i0.ɵɵtext(2, "error_outline");
    i0.ɵɵelementEnd();
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(ctx_r0.error());
} }
function AdminComponent_Conditional_14_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 6)(1, "mat-icon");
    i0.ɵɵtext(2, "check_circle");
    i0.ɵɵelementEnd();
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(ctx_r0.notice());
} }
function AdminComponent_Conditional_77_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 28);
    i0.ɵɵelement(1, "mat-spinner", 32);
    i0.ɵɵelementEnd();
} }
function AdminComponent_Conditional_78_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 29)(1, "mat-icon");
    i0.ɵɵtext(2, "description");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "p");
    i0.ɵɵtext(4, "Ch\u01B0a c\u00F3 t\u00E0i li\u1EC7u n\u00E0o.");
    i0.ɵɵelementEnd()();
} }
function AdminComponent_Conditional_79_For_13_ng_container_11_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementContainerStart(0);
    i0.ɵɵtext(1);
    i0.ɵɵelementContainerEnd();
} if (rf & 2) {
    const doc_r3 = i0.ɵɵnextContext().$implicit;
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate1(" \u00B7 ", doc_r3.version);
} }
function AdminComponent_Conditional_79_For_13_Template(rf, ctx) { if (rf & 1) {
    const _r2 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "tr")(1, "td")(2, "div", 33)(3, "span", 34)(4, "mat-icon");
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(6, "span")(7, "strong");
    i0.ɵɵtext(8);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(9, "small");
    i0.ɵɵtext(10);
    i0.ɵɵtemplate(11, AdminComponent_Conditional_79_For_13_ng_container_11_Template, 2, 1, "ng-container", 35);
    i0.ɵɵelementEnd()()()();
    i0.ɵɵelementStart(12, "td", 36);
    i0.ɵɵtext(13);
    i0.ɵɵelementStart(14, "small");
    i0.ɵɵtext(15);
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(16, "td")(17, "span", 37);
    i0.ɵɵtext(18);
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(19, "td", 38)(20, "button", 39);
    i0.ɵɵlistener("click", function AdminComponent_Conditional_79_For_13_Template_button_click_20_listener() { const doc_r3 = i0.ɵɵrestoreView(_r2).$implicit; const ctx_r0 = i0.ɵɵnextContext(2); return i0.ɵɵresetView(ctx_r0.rename(doc_r3)); });
    i0.ɵɵelementStart(21, "mat-icon");
    i0.ɵɵtext(22, "edit");
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(23, "button", 40);
    i0.ɵɵlistener("click", function AdminComponent_Conditional_79_For_13_Template_button_click_23_listener() { const doc_r3 = i0.ɵɵrestoreView(_r2).$implicit; const ctx_r0 = i0.ɵɵnextContext(2); return i0.ɵɵresetView(ctx_r0.deactivate(doc_r3)); });
    i0.ɵɵelementStart(24, "mat-icon");
    i0.ɵɵtext(25, "block");
    i0.ɵɵelementEnd()()()();
} if (rf & 2) {
    const doc_r3 = ctx.$implicit;
    i0.ɵɵadvance(5);
    i0.ɵɵtextInterpolate(doc_r3.type === "PDF" ? "picture_as_pdf" : "description");
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(doc_r3.title);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(doc_r3.type);
    i0.ɵɵadvance();
    i0.ɵɵproperty("ngIf", doc_r3.version);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(doc_r3.effective_from || "Ch\u01B0a thi\u1EBFt l\u1EADp");
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(doc_r3.effective_to ? "\u0111\u1EBFn " + doc_r3.effective_to : doc_r3.effective_status === "ACTIVE" ? "\u0110ang hi\u1EC7u l\u1EF1c" : "\u0110\u00E3 h\u1EBFt hi\u1EC7u l\u1EF1c");
    i0.ɵɵadvance(2);
    i0.ɵɵclassProp("ready", doc_r3.processing_status === "READY")("failed", doc_r3.processing_status === "FAILED");
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(doc_r3.processing_status === "READY" ? "S\u1EB5n s\u00E0ng" : doc_r3.processing_status === "FAILED" ? "L\u1ED7i x\u1EED l\u00FD" : doc_r3.processing_status === "PROCESSING" ? "\u0110ang x\u1EED l\u00FD" : "\u0110\u00E3 t\u1EA3i l\u00EAn");
    i0.ɵɵadvance(5);
    i0.ɵɵproperty("disabled", doc_r3.effective_status !== "ACTIVE");
} }
function AdminComponent_Conditional_79_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 30)(1, "table")(2, "thead")(3, "tr")(4, "th");
    i0.ɵɵtext(5, "V\u0102N B\u1EA2N");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "th");
    i0.ɵɵtext(7, "HI\u1EC6U L\u1EF0C");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "th");
    i0.ɵɵtext(9, "TR\u1EA0NG TH\u00C1I");
    i0.ɵɵelementEnd();
    i0.ɵɵelement(10, "th");
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(11, "tbody");
    i0.ɵɵrepeaterCreate(12, AdminComponent_Conditional_79_For_13_Template, 26, 12, "tr", null, _forTrack0);
    i0.ɵɵelementEnd()()();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance(12);
    i0.ɵɵrepeater(ctx_r0.documents());
} }
export class AdminComponent {
    constructor() {
        this.api = inject(ApiService);
        this.auth = inject(AuthService);
        this.router = inject(Router);
        this.fb = inject(FormBuilder);
        this.documents = signal([], ...(ngDevMode ? [{ debugName: "documents" }] : /* istanbul ignore next */ []));
        this.loading = signal(false, ...(ngDevMode ? [{ debugName: "loading" }] : /* istanbul ignore next */ []));
        this.uploading = signal(false, ...(ngDevMode ? [{ debugName: "uploading" }] : /* istanbul ignore next */ []));
        this.selectedFile = signal(null, ...(ngDevMode ? [{ debugName: "selectedFile" }] : /* istanbul ignore next */ []));
        this.fileName = signal('', ...(ngDevMode ? [{ debugName: "fileName" }] : /* istanbul ignore next */ []));
        this.error = signal('', ...(ngDevMode ? [{ debugName: "error" }] : /* istanbul ignore next */ []));
        this.notice = signal('', ...(ngDevMode ? [{ debugName: "notice" }] : /* istanbul ignore next */ []));
        this.form = this.fb.nonNullable.group({
            title: ['', [Validators.required, Validators.maxLength(500)]],
            version: [''], issuing_authority: [''], issue_date: [''], effective_from: [''], effective_to: [''], replaces_document_id: [''],
        });
    }
    ngOnInit() { this.load(); }
    selectFile(event) {
        const input = event.target;
        const file = input.files?.[0] ?? null;
        this.selectedFile.set(file);
        this.fileName.set(file?.name ?? '');
    }
    load() {
        this.loading.set(true);
        this.error.set('');
        this.api.documents().subscribe({ next: (items) => { this.documents.set(items); this.loading.set(false); }, error: () => { this.loading.set(false); this.error.set('Không tải được danh sách. Hãy đăng nhập lại hoặc thử lại.'); } });
    }
    upload() {
        const file = this.selectedFile();
        if (this.form.invalid || !file)
            return;
        const data = new FormData();
        data.append('file', file);
        for (const [key, value] of Object.entries(this.form.getRawValue()))
            if (value)
                data.append(key, value);
        this.uploading.set(true);
        this.error.set('');
        this.notice.set('');
        this.api.upload(data).subscribe({
            next: (response) => { this.uploading.set(false); this.notice.set(`Đã nhận tài liệu ${response.document_id}. Đang xử lý nền.`); this.form.reset(); this.selectedFile.set(null); this.fileName.set(''); this.load(); },
            error: (err) => { this.uploading.set(false); this.error.set(err.error?.message || 'Không tải lên được tài liệu.'); },
        });
    }
    rename(document) {
        const title = window.prompt('Tên văn bản mới', document.title)?.trim();
        if (!title || title === document.title)
            return;
        this.api.updateDocument(document.document_id, { title }).subscribe({ next: () => { this.notice.set('Đã cập nhật tên văn bản.'); this.load(); }, error: () => this.error.set('Không cập nhật được văn bản.') });
    }
    deactivate(document) {
        if (!window.confirm(`Vô hiệu hóa “${document.title}”?`))
            return;
        this.api.deactivateDocument(document.document_id).subscribe({ next: () => { this.notice.set('Đã vô hiệu hóa văn bản.'); this.load(); }, error: () => this.error.set('Không vô hiệu hóa được văn bản.') });
    }
    logout() { this.auth.logout(); void this.router.navigate(['/admin']); }
    static { this.ɵfac = function AdminComponent_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || AdminComponent)(); }; }
    static { this.ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: AdminComponent, selectors: [["ng-component"]], decls: 84, vars: 10, consts: [[1, "admin-page"], [1, "admin-heading"], [1, "eyebrow"], [1, "subheading"], ["mat-stroked-button", "", 3, "click"], [1, "banner", "error"], [1, "banner", "success"], [1, "content-grid"], [1, "upload-card"], [1, "card-heading"], [1, "card-icon"], [3, "ngSubmit", "formGroup"], ["appearance", "outline", 1, "full"], ["matInput", "", "formControlName", "title", "placeholder", "Quy ch\u1EBF \u0111\u00E0o t\u1EA1o \u0111\u1EA1i h\u1ECDc"], [1, "two-col"], ["appearance", "outline"], ["matInput", "", "formControlName", "version", "placeholder", "2025"], ["matInput", "", "formControlName", "issuing_authority"], ["matInput", "", "type", "date", "formControlName", "issue_date"], ["matInput", "", "type", "date", "formControlName", "effective_from"], ["matInput", "", "type", "date", "formControlName", "effective_to"], ["matInput", "", "formControlName", "replaces_document_id"], [1, "file-picker"], ["type", "file", "accept", ".pdf,.docx", 3, "change"], ["mat-flat-button", "", "color", "primary", "type", "submit", 1, "upload-button", 3, "disabled"], [1, "library-card"], [1, "library-heading"], ["mat-icon-button", "", "aria-label", "L\u00E0m m\u1EDBi danh s\u00E1ch", 3, "click"], [1, "loading"], [1, "empty"], [1, "table-wrap"], [1, "table-footnote"], ["diameter", "26"], [1, "doc-title"], [1, "file-mark"], [4, "ngIf"], [1, "date-cell"], [1, "state"], [1, "actions"], ["mat-icon-button", "", "aria-label", "C\u1EADp nh\u1EADt t\u00EAn", 3, "click"], ["mat-icon-button", "", "aria-label", "V\u00F4 hi\u1EC7u h\u00F3a", 3, "click", "disabled"]], template: function AdminComponent_Template(rf, ctx) { if (rf & 1) {
            i0.ɵɵelementStart(0, "main", 0)(1, "section", 1)(2, "div")(3, "p", 2);
            i0.ɵɵtext(4, "KH\u00D4NG GIAN QU\u1EA2N TR\u1ECA");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(5, "h1");
            i0.ɵɵtext(6, "Th\u01B0 vi\u1EC7n v\u0103n b\u1EA3n");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(7, "p", 3);
            i0.ɵɵtext(8, "T\u1EA3i l\u00EAn v\u00E0 theo d\u00F5i nh\u1EEFng v\u0103n b\u1EA3n \u0111ang cung c\u1EA5p c\u0103n c\u1EE9 cho tr\u1EE3 l\u00FD.");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(9, "button", 4);
            i0.ɵɵlistener("click", function AdminComponent_Template_button_click_9_listener() { return ctx.logout(); });
            i0.ɵɵelementStart(10, "mat-icon");
            i0.ɵɵtext(11, "logout");
            i0.ɵɵelementEnd();
            i0.ɵɵtext(12, " \u0110\u0103ng xu\u1EA5t");
            i0.ɵɵelementEnd()();
            i0.ɵɵconditionalCreate(13, AdminComponent_Conditional_13_Template, 4, 1, "div", 5);
            i0.ɵɵconditionalCreate(14, AdminComponent_Conditional_14_Template, 4, 1, "div", 6);
            i0.ɵɵelementStart(15, "section", 7)(16, "mat-card", 8)(17, "div", 9)(18, "span", 10)(19, "mat-icon");
            i0.ɵɵtext(20, "upload_file");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(21, "div")(22, "h2");
            i0.ɵɵtext(23, "Th\u00EAm v\u0103n b\u1EA3n");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(24, "p");
            i0.ɵɵtext(25, "PDF c\u00F3 l\u1EDBp ch\u1EEF ho\u1EB7c DOCX \u00B7 t\u1ED1i \u0111a 20 MB");
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(26, "form", 11);
            i0.ɵɵlistener("ngSubmit", function AdminComponent_Template_form_ngSubmit_26_listener() { return ctx.upload(); });
            i0.ɵɵelementStart(27, "mat-form-field", 12)(28, "mat-label");
            i0.ɵɵtext(29, "T\u00EAn v\u0103n b\u1EA3n");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(30, "input", 13);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(31, "div", 14)(32, "mat-form-field", 15)(33, "mat-label");
            i0.ɵɵtext(34, "Phi\u00EAn b\u1EA3n");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(35, "input", 16);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(36, "mat-form-field", 15)(37, "mat-label");
            i0.ɵɵtext(38, "C\u01A1 quan ban h\u00E0nh");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(39, "input", 17);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(40, "div", 14)(41, "mat-form-field", 15)(42, "mat-label");
            i0.ɵɵtext(43, "Ng\u00E0y ban h\u00E0nh");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(44, "input", 18);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(45, "mat-form-field", 15)(46, "mat-label");
            i0.ɵɵtext(47, "Ng\u00E0y hi\u1EC7u l\u1EF1c");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(48, "input", 19);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(49, "mat-form-field", 12)(50, "mat-label");
            i0.ɵɵtext(51, "Ng\u00E0y h\u1EBFt hi\u1EC7u l\u1EF1c (n\u1EBFu c\u00F3)");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(52, "input", 20);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(53, "mat-form-field", 12)(54, "mat-label");
            i0.ɵɵtext(55, "Thay th\u1EBF v\u0103n b\u1EA3n (ID, n\u1EBFu c\u00F3)");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(56, "input", 21);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(57, "label", 22)(58, "input", 23);
            i0.ɵɵlistener("change", function AdminComponent_Template_input_change_58_listener($event) { return ctx.selectFile($event); });
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(59, "mat-icon");
            i0.ɵɵtext(60, "attach_file");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(61, "span");
            i0.ɵɵtext(62);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(63, "button", 24)(64, "mat-icon");
            i0.ɵɵtext(65, "cloud_upload");
            i0.ɵɵelementEnd();
            i0.ɵɵtext(66);
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(67, "mat-card", 25)(68, "div", 26)(69, "div")(70, "h2");
            i0.ɵɵtext(71, "T\u00E0i li\u1EC7u \u0111\u00E3 t\u1EA3i l\u00EAn");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(72, "p");
            i0.ɵɵtext(73);
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(74, "button", 27);
            i0.ɵɵlistener("click", function AdminComponent_Template_button_click_74_listener() { return ctx.load(); });
            i0.ɵɵelementStart(75, "mat-icon");
            i0.ɵɵtext(76, "refresh");
            i0.ɵɵelementEnd()()();
            i0.ɵɵconditionalCreate(77, AdminComponent_Conditional_77_Template, 2, 0, "div", 28);
            i0.ɵɵconditionalCreate(78, AdminComponent_Conditional_78_Template, 5, 0, "div", 29);
            i0.ɵɵconditionalCreate(79, AdminComponent_Conditional_79_Template, 14, 0, "div", 30);
            i0.ɵɵelementStart(80, "p", 31)(81, "mat-icon");
            i0.ɵɵtext(82, "info");
            i0.ɵɵelementEnd();
            i0.ɵɵtext(83, " Tr\u1EA1ng th\u00E1i x\u1EED l\u00FD v\u00E0 hi\u1EC7u l\u1EF1c \u0111\u01B0\u1EE3c qu\u1EA3n l\u00FD ri\u00EAng.");
            i0.ɵɵelementEnd()()()();
        } if (rf & 2) {
            i0.ɵɵadvance(13);
            i0.ɵɵconditional(ctx.error() ? 13 : -1);
            i0.ɵɵadvance();
            i0.ɵɵconditional(ctx.notice() ? 14 : -1);
            i0.ɵɵadvance(12);
            i0.ɵɵproperty("formGroup", ctx.form);
            i0.ɵɵadvance(36);
            i0.ɵɵtextInterpolate(ctx.fileName() || "Ch\u1ECDn t\u1EC7p PDF ho\u1EB7c DOCX");
            i0.ɵɵadvance();
            i0.ɵɵproperty("disabled", ctx.form.invalid || !ctx.selectedFile() || ctx.uploading());
            i0.ɵɵadvance(3);
            i0.ɵɵtextInterpolate(ctx.uploading() ? "\u0110ang t\u1EA3i l\u00EAn\u2026" : "T\u1EA3i l\u00EAn v\u00E0 x\u1EED l\u00FD");
            i0.ɵɵadvance(7);
            i0.ɵɵtextInterpolate1("", ctx.documents().length, " v\u0103n b\u1EA3n trong th\u01B0 vi\u1EC7n");
            i0.ɵɵadvance(4);
            i0.ɵɵconditional(ctx.loading() ? 77 : -1);
            i0.ɵɵadvance();
            i0.ɵɵconditional(!ctx.loading() && ctx.documents().length === 0 ? 78 : -1);
            i0.ɵɵadvance();
            i0.ɵɵconditional(!ctx.loading() && ctx.documents().length > 0 ? 79 : -1);
        } }, dependencies: [CommonModule, i1.NgIf, ReactiveFormsModule, i2.ɵNgNoValidate, i2.DefaultValueAccessor, i2.NgControlStatus, i2.NgControlStatusGroup, i2.FormGroupDirective, i2.FormControlName, MatButtonModule, i3.MatButton, i3.MatIconButton, MatCardModule, i4.MatCard, MatFormFieldModule, i5.MatFormField, i5.MatLabel, MatInputModule, i6.MatInput, MatIconModule, i7.MatIcon, MatProgressSpinnerModule, i8.MatProgressSpinner], styles: [".admin-page[_ngcontent-%COMP%]{max-width:1440px;margin:auto;padding:48px 6vw 60px}.admin-heading[_ngcontent-%COMP%]{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px}.eyebrow[_ngcontent-%COMP%]{font-size:10px;letter-spacing:1.7px;font-weight:800;color:#49825e;margin:0 0 10px}.admin-heading[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]{font-size:36px;letter-spacing:-1.5px;color:#1d3024;margin:0}.subheading[_ngcontent-%COMP%]{color:#79837a;font-size:14px;margin:9px 0 0}.admin-heading[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{border-radius:12px;height:42px}.admin-heading[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:17px}.content-grid[_ngcontent-%COMP%]{display:grid;grid-template-columns:370px minmax(0,1fr);gap:20px;align-items:start}.upload-card[_ngcontent-%COMP%], .library-card[_ngcontent-%COMP%]{padding:23px;border:1px solid #e8ebe5;border-radius:19px;box-shadow:0 12px 40px #203a2708}.card-heading[_ngcontent-%COMP%], .library-heading[_ngcontent-%COMP%]{display:flex;align-items:center;gap:12px;margin-bottom:21px}.card-icon[_ngcontent-%COMP%]{width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:#e8f2e9;color:#46805a}.card-heading[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%], .library-heading[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%]{font-size:16px;color:#28392d;margin:0}.card-heading[_ngcontent-%COMP%]   p[_ngcontent-%COMP%], .library-heading[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{font-size:11px;color:#879087;margin:5px 0 0}.upload-card[_ngcontent-%COMP%]   form[_ngcontent-%COMP%]{display:grid;gap:5px}.full[_ngcontent-%COMP%]{width:100%}.two-col[_ngcontent-%COMP%]{display:grid;grid-template-columns:1fr 1fr;gap:10px}.file-picker[_ngcontent-%COMP%]{height:48px;border:1px dashed #cbd8cc;background:#fafcf9;border-radius:11px;display:flex;align-items:center;gap:9px;padding:0 13px;color:#708075;font-size:12px;cursor:pointer}.file-picker[_ngcontent-%COMP%]   input[_ngcontent-%COMP%]{position:absolute;width:1px;height:1px;opacity:0}.file-picker[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:18px;color:#538264}.upload-button[_ngcontent-%COMP%]{height:44px;border-radius:11px;margin-top:8px}.upload-button[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{margin-right:8px}.library-heading[_ngcontent-%COMP%]{justify-content:space-between;margin-bottom:16px}.library-heading[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{color:#698170}.table-wrap[_ngcontent-%COMP%]{overflow:auto}table[_ngcontent-%COMP%]{border-collapse:collapse;width:100%;min-width:590px}th[_ngcontent-%COMP%]{text-align:left;font-size:9px;letter-spacing:1.1px;color:#98a098;font-weight:800;padding:11px 8px;border-bottom:1px solid #edf0eb}td[_ngcontent-%COMP%]{padding:13px 8px;border-bottom:1px solid #f0f1ed;font-size:12px;color:#59665c}.doc-title[_ngcontent-%COMP%]{display:flex;align-items:center;gap:10px}.file-mark[_ngcontent-%COMP%]{width:31px;height:31px;border-radius:9px;background:#f2f5f1;display:grid;place-items:center;color:#66816b}.file-mark[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:17px}.doc-title[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%], .doc-title[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{display:block;max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.doc-title[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{color:#344238;font-weight:650}.doc-title[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{font-size:10px;color:#929b93;margin-top:3px}.date-cell[_ngcontent-%COMP%]{white-space:nowrap;color:#78827a}.state[_ngcontent-%COMP%]{display:inline-flex;padding:5px 8px;border-radius:20px;background:#f2f3ef;color:#748076;font-size:10px;white-space:nowrap}.state.ready[_ngcontent-%COMP%]{background:#eaf5ec;color:#3e7c52}.state.failed[_ngcontent-%COMP%]{background:#fff0ed;color:#a34238}.actions[_ngcontent-%COMP%]{white-space:nowrap}.actions[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{width:31px;height:31px;color:#7c887f}.actions[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:17px}.table-footnote[_ngcontent-%COMP%]{display:flex;align-items:center;gap:6px;font-size:10px;color:#929a92;margin:15px 0 0}.table-footnote[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:14px;width:14px;height:14px}.empty[_ngcontent-%COMP%], .loading[_ngcontent-%COMP%]{min-height:200px;display:grid;place-content:center;justify-items:center;color:#849087;font-size:13px}.empty[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{color:#bdc7bd}.banner[_ngcontent-%COMP%]{display:flex;align-items:center;gap:8px;padding:12px 14px;border-radius:11px;margin:0 0 13px;font-size:13px}.banner[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:18px}.banner.error[_ngcontent-%COMP%]{background:#fff1ee;color:#a44437}.banner.success[_ngcontent-%COMP%]{background:#eef7ef;color:#3e7b51}\n    @media(max-width:1000px){.content-grid[_ngcontent-%COMP%]{grid-template-columns:1fr}.upload-card[_ngcontent-%COMP%]{max-width:none}.admin-page[_ngcontent-%COMP%]{padding:32px 20px}}\n    @media(max-width:580px){.admin-heading[_ngcontent-%COMP%]{align-items:flex-start;gap:14px}.admin-heading[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]{font-size:30px}.subheading[_ngcontent-%COMP%]{font-size:12px}.admin-heading[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{font-size:0;padding:0 9px;min-width:40px}.upload-card[_ngcontent-%COMP%], .library-card[_ngcontent-%COMP%]{padding:17px}.two-col[_ngcontent-%COMP%]{grid-template-columns:1fr;gap:0}}"] }); }
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(AdminComponent, [{
        type: Component,
        args: [{ standalone: true, imports: [CommonModule, ReactiveFormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule, MatIconModule, MatProgressSpinnerModule], template: `
    <main class="admin-page">
      <section class="admin-heading">
        <div><p class="eyebrow">KHÔNG GIAN QUẢN TRỊ</p><h1>Thư viện văn bản</h1><p class="subheading">Tải lên và theo dõi những văn bản đang cung cấp căn cứ cho trợ lý.</p></div>
        <button mat-stroked-button (click)="logout()"><mat-icon>logout</mat-icon> Đăng xuất</button>
      </section>
      @if (error()) { <div class="banner error"><mat-icon>error_outline</mat-icon>{{ error() }}</div> }
      @if (notice()) { <div class="banner success"><mat-icon>check_circle</mat-icon>{{ notice() }}</div> }
      <section class="content-grid">
        <mat-card class="upload-card">
          <div class="card-heading"><span class="card-icon"><mat-icon>upload_file</mat-icon></span><div><h2>Thêm văn bản</h2><p>PDF có lớp chữ hoặc DOCX · tối đa 20 MB</p></div></div>
          <form [formGroup]="form" (ngSubmit)="upload()">
            <mat-form-field appearance="outline" class="full"><mat-label>Tên văn bản</mat-label><input matInput formControlName="title" placeholder="Quy chế đào tạo đại học"></mat-form-field>
            <div class="two-col">
              <mat-form-field appearance="outline"><mat-label>Phiên bản</mat-label><input matInput formControlName="version" placeholder="2025"></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Cơ quan ban hành</mat-label><input matInput formControlName="issuing_authority"></mat-form-field>
            </div>
            <div class="two-col">
              <mat-form-field appearance="outline"><mat-label>Ngày ban hành</mat-label><input matInput type="date" formControlName="issue_date"></mat-form-field>
              <mat-form-field appearance="outline"><mat-label>Ngày hiệu lực</mat-label><input matInput type="date" formControlName="effective_from"></mat-form-field>
            </div>
            <mat-form-field appearance="outline" class="full"><mat-label>Ngày hết hiệu lực (nếu có)</mat-label><input matInput type="date" formControlName="effective_to"></mat-form-field>
            <mat-form-field appearance="outline" class="full"><mat-label>Thay thế văn bản (ID, nếu có)</mat-label><input matInput formControlName="replaces_document_id"></mat-form-field>
            <label class="file-picker"><input type="file" accept=".pdf,.docx" (change)="selectFile($event)"><mat-icon>attach_file</mat-icon><span>{{ fileName() || 'Chọn tệp PDF hoặc DOCX' }}</span></label>
            <button mat-flat-button color="primary" class="upload-button" type="submit" [disabled]="form.invalid || !selectedFile() || uploading()"><mat-icon>cloud_upload</mat-icon>{{ uploading() ? 'Đang tải lên…' : 'Tải lên và xử lý' }}</button>
          </form>
        </mat-card>
        <mat-card class="library-card">
          <div class="library-heading"><div><h2>Tài liệu đã tải lên</h2><p>{{ documents().length }} văn bản trong thư viện</p></div><button mat-icon-button aria-label="Làm mới danh sách" (click)="load()"><mat-icon>refresh</mat-icon></button></div>
          @if (loading()) { <div class="loading"><mat-spinner diameter="26"></mat-spinner></div> }
          @if (!loading() && documents().length === 0) { <div class="empty"><mat-icon>description</mat-icon><p>Chưa có tài liệu nào.</p></div> }
          @if (!loading() && documents().length > 0) {
            <div class="table-wrap"><table><thead><tr><th>VĂN BẢN</th><th>HIỆU LỰC</th><th>TRẠNG THÁI</th><th></th></tr></thead><tbody>
              @for (doc of documents(); track doc.document_id) {
                <tr><td><div class="doc-title"><span class="file-mark"><mat-icon>{{ doc.type === 'PDF' ? 'picture_as_pdf' : 'description' }}</mat-icon></span><span><strong>{{ doc.title }}</strong><small>{{ doc.type }}<ng-container *ngIf="doc.version"> · {{ doc.version }}</ng-container></small></span></div></td>
                  <td class="date-cell">{{ doc.effective_from || 'Chưa thiết lập' }}<small>{{ doc.effective_to ? 'đến ' + doc.effective_to : (doc.effective_status === 'ACTIVE' ? 'Đang hiệu lực' : 'Đã hết hiệu lực') }}</small></td>
                  <td><span class="state" [class.ready]="doc.processing_status === 'READY'" [class.failed]="doc.processing_status === 'FAILED'">{{ doc.processing_status === 'READY' ? 'Sẵn sàng' : doc.processing_status === 'FAILED' ? 'Lỗi xử lý' : doc.processing_status === 'PROCESSING' ? 'Đang xử lý' : 'Đã tải lên' }}</span></td>
                  <td class="actions"><button mat-icon-button aria-label="Cập nhật tên" (click)="rename(doc)"><mat-icon>edit</mat-icon></button><button mat-icon-button aria-label="Vô hiệu hóa" [disabled]="doc.effective_status !== 'ACTIVE'" (click)="deactivate(doc)"><mat-icon>block</mat-icon></button></td>
                </tr>
              }
            </tbody></table></div>
          }
          <p class="table-footnote"><mat-icon>info</mat-icon> Trạng thái xử lý và hiệu lực được quản lý riêng.</p>
        </mat-card>
      </section>
    </main>
  `, styles: ["\n    .admin-page{max-width:1440px;margin:auto;padding:48px 6vw 60px}.admin-heading{display:flex;align-items:center;justify-content:space-between;margin-bottom:28px}.eyebrow{font-size:10px;letter-spacing:1.7px;font-weight:800;color:#49825e;margin:0 0 10px}.admin-heading h1{font-size:36px;letter-spacing:-1.5px;color:#1d3024;margin:0}.subheading{color:#79837a;font-size:14px;margin:9px 0 0}.admin-heading button{border-radius:12px;height:42px}.admin-heading button mat-icon{font-size:17px}.content-grid{display:grid;grid-template-columns:370px minmax(0,1fr);gap:20px;align-items:start}.upload-card,.library-card{padding:23px;border:1px solid #e8ebe5;border-radius:19px;box-shadow:0 12px 40px #203a2708}.card-heading,.library-heading{display:flex;align-items:center;gap:12px;margin-bottom:21px}.card-icon{width:38px;height:38px;display:grid;place-items:center;border-radius:12px;background:#e8f2e9;color:#46805a}.card-heading h2,.library-heading h2{font-size:16px;color:#28392d;margin:0}.card-heading p,.library-heading p{font-size:11px;color:#879087;margin:5px 0 0}.upload-card form{display:grid;gap:5px}.full{width:100%}.two-col{display:grid;grid-template-columns:1fr 1fr;gap:10px}.file-picker{height:48px;border:1px dashed #cbd8cc;background:#fafcf9;border-radius:11px;display:flex;align-items:center;gap:9px;padding:0 13px;color:#708075;font-size:12px;cursor:pointer}.file-picker input{position:absolute;width:1px;height:1px;opacity:0}.file-picker mat-icon{font-size:18px;color:#538264}.upload-button{height:44px;border-radius:11px;margin-top:8px}.upload-button mat-icon{margin-right:8px}.library-heading{justify-content:space-between;margin-bottom:16px}.library-heading button{color:#698170}.table-wrap{overflow:auto}table{border-collapse:collapse;width:100%;min-width:590px}th{text-align:left;font-size:9px;letter-spacing:1.1px;color:#98a098;font-weight:800;padding:11px 8px;border-bottom:1px solid #edf0eb}td{padding:13px 8px;border-bottom:1px solid #f0f1ed;font-size:12px;color:#59665c}.doc-title{display:flex;align-items:center;gap:10px}.file-mark{width:31px;height:31px;border-radius:9px;background:#f2f5f1;display:grid;place-items:center;color:#66816b}.file-mark mat-icon{font-size:17px}.doc-title strong,.doc-title small{display:block;max-width:280px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.doc-title strong{color:#344238;font-weight:650}.doc-title small{font-size:10px;color:#929b93;margin-top:3px}.date-cell{white-space:nowrap;color:#78827a}.state{display:inline-flex;padding:5px 8px;border-radius:20px;background:#f2f3ef;color:#748076;font-size:10px;white-space:nowrap}.state.ready{background:#eaf5ec;color:#3e7c52}.state.failed{background:#fff0ed;color:#a34238}.actions{white-space:nowrap}.actions button{width:31px;height:31px;color:#7c887f}.actions mat-icon{font-size:17px}.table-footnote{display:flex;align-items:center;gap:6px;font-size:10px;color:#929a92;margin:15px 0 0}.table-footnote mat-icon{font-size:14px;width:14px;height:14px}.empty,.loading{min-height:200px;display:grid;place-content:center;justify-items:center;color:#849087;font-size:13px}.empty mat-icon{color:#bdc7bd}.banner{display:flex;align-items:center;gap:8px;padding:12px 14px;border-radius:11px;margin:0 0 13px;font-size:13px}.banner mat-icon{font-size:18px}.banner.error{background:#fff1ee;color:#a44437}.banner.success{background:#eef7ef;color:#3e7b51}\n    @media(max-width:1000px){.content-grid{grid-template-columns:1fr}.upload-card{max-width:none}.admin-page{padding:32px 20px}}\n    @media(max-width:580px){.admin-heading{align-items:flex-start;gap:14px}.admin-heading h1{font-size:30px}.subheading{font-size:12px}.admin-heading button{font-size:0;padding:0 9px;min-width:40px}.upload-card,.library-card{padding:17px}.two-col{grid-template-columns:1fr;gap:0}}\n  "] }]
    }], null, null); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(AdminComponent, { className: "AdminComponent", filePath: "src/app/features/admin/admin.component.ts", lineNumber: 70 }); })();
