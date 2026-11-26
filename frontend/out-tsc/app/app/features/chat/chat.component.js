import { Component, ViewChild, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { ApiService } from '../../core/api.service';
import { AuthService } from '../../core/auth.service';
import * as i0 from "@angular/core";
import * as i1 from "@angular/common";
import * as i2 from "@angular/forms";
import * as i3 from "@angular/material/button";
import * as i4 from "@angular/material/icon";
import * as i5 from "@angular/material/progress-spinner";
const _c0 = ["endAnchor"];
const _forTrack0 = ($index, $item) => $item.chunk_id;
function ChatComponent_Conditional_14_For_10_Template(rf, ctx) { if (rf & 1) {
    const _r2 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 25);
    i0.ɵɵlistener("click", function ChatComponent_Conditional_14_For_10_Template_button_click_0_listener() { const question_r3 = i0.ɵɵrestoreView(_r2).$implicit; const ctx_r3 = i0.ɵɵnextContext(2); return i0.ɵɵresetView(ctx_r3.ask(question_r3)); });
    i0.ɵɵelementStart(1, "mat-icon");
    i0.ɵɵtext(2, "north_east");
    i0.ɵɵelementEnd();
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const question_r3 = ctx.$implicit;
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(question_r3);
} }
function ChatComponent_Conditional_14_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 7)(1, "div", 22)(2, "mat-icon");
    i0.ɵɵtext(3, "auto_awesome");
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(4, "h2");
    i0.ɵɵtext(5, "Xin ch\u00E0o, m\u00ECnh c\u00F3 th\u1EC3 gi\u00FAp g\u00EC?");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "p");
    i0.ɵɵtext(7, "H\u00E3y h\u1ECFi m\u1ED9t c\u00E2u c\u1EE5 th\u1EC3. M\u1ED7i c\u00E2u tr\u1EA3 l\u1EDDi \u0111\u1EC1u k\u00E8m ngu\u1ED3n \u0111\u1EC3 b\u1EA1n \u0111\u1ED1i chi\u1EBFu.");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(8, "div", 23);
    i0.ɵɵrepeaterCreate(9, ChatComponent_Conditional_14_For_10_Template, 4, 1, "button", 24, i0.ɵɵrepeaterTrackByIdentity);
    i0.ɵɵelementEnd()();
} if (rf & 2) {
    const ctx_r3 = i0.ɵɵnextContext();
    i0.ɵɵadvance(9);
    i0.ɵɵrepeater(ctx_r3.suggestions);
} }
function ChatComponent_For_16_Conditional_7_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 28)(1, "mat-icon");
    i0.ɵɵtext(2, "error_outline");
    i0.ɵɵelementEnd();
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const message_r5 = i0.ɵɵnextContext().$implicit;
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(message_r5.error);
} }
function ChatComponent_For_16_Conditional_8_Conditional_9_For_6_ng_container_8_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementContainerStart(0);
    i0.ɵɵtext(1);
    i0.ɵɵelementContainerEnd();
} if (rf & 2) {
    const citation_r7 = i0.ɵɵnextContext().$implicit;
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate1(" \u00B7 ", citation_r7.clause || citation_r7.section);
} }
function ChatComponent_For_16_Conditional_8_Conditional_9_For_6_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 37)(1, "span", 38);
    i0.ɵɵtext(2);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "div")(4, "strong");
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "small");
    i0.ɵɵtext(7);
    i0.ɵɵtemplate(8, ChatComponent_For_16_Conditional_8_Conditional_9_For_6_ng_container_8_Template, 2, 1, "ng-container", 39);
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(9, "mat-icon");
    i0.ɵɵtext(10, "open_in_new");
    i0.ɵɵelementEnd()();
} if (rf & 2) {
    const citation_r7 = ctx.$implicit;
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(citation_r7.rank);
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(citation_r7.document_name || "T\u00E0i li\u1EC7u quy ch\u1EBF");
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(citation_r7.page_number ? "Trang " + citation_r7.page_number : "Kh\u00F4ng r\u00F5 trang");
    i0.ɵɵadvance();
    i0.ɵɵproperty("ngIf", citation_r7.clause || citation_r7.section);
} }
function ChatComponent_For_16_Conditional_8_Conditional_9_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 36)(1, "span");
    i0.ɵɵtext(2, "Ngu\u1ED3n tham kh\u1EA3o");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "span");
    i0.ɵɵtext(4);
    i0.ɵɵelementEnd()();
    i0.ɵɵrepeaterCreate(5, ChatComponent_For_16_Conditional_8_Conditional_9_For_6_Template, 11, 4, "div", 37, _forTrack0);
} if (rf & 2) {
    const result_r8 = i0.ɵɵnextContext();
    i0.ɵɵadvance(4);
    i0.ɵɵtextInterpolate1("", result_r8.citations.length, " tr\u00EDch d\u1EABn");
    i0.ɵɵadvance();
    i0.ɵɵrepeater(result_r8.citations);
} }
function ChatComponent_For_16_Conditional_8_Conditional_21_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "small", 35);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r3 = i0.ɵɵnextContext(3);
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(ctx_r3.feedbackMessage());
} }
function ChatComponent_For_16_Conditional_8_Template(rf, ctx) { if (rf & 1) {
    const _r6 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "div", 29)(1, "div", 30)(2, "span", 31)(3, "mat-icon");
    i0.ɵɵtext(4, "auto_awesome");
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(5, "span");
    i0.ɵɵtext(6, "TR\u1EA2 L\u1EDCI");
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(7, "p", 32);
    i0.ɵɵtext(8);
    i0.ɵɵelementEnd();
    i0.ɵɵconditionalCreate(9, ChatComponent_For_16_Conditional_8_Conditional_9_Template, 7, 1);
    i0.ɵɵelementStart(10, "div", 33)(11, "span");
    i0.ɵɵtext(12, "C\u00E2u tr\u1EA3 l\u1EDDi n\u00E0y c\u00F3 h\u1EEFu \u00EDch kh\u00F4ng?");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(13, "button", 34);
    i0.ɵɵlistener("click", function ChatComponent_For_16_Conditional_8_Template_button_click_13_listener() { const result_r8 = i0.ɵɵrestoreView(_r6); const ctx_r3 = i0.ɵɵnextContext(2); return i0.ɵɵresetView(ctx_r3.rate(result_r8.answer_id, 1)); });
    i0.ɵɵelementStart(14, "mat-icon");
    i0.ɵɵtext(15, "thumb_up");
    i0.ɵɵelementEnd();
    i0.ɵɵtext(16, " C\u00F3");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(17, "button", 34);
    i0.ɵɵlistener("click", function ChatComponent_For_16_Conditional_8_Template_button_click_17_listener() { const result_r8 = i0.ɵɵrestoreView(_r6); const ctx_r3 = i0.ɵɵnextContext(2); return i0.ɵɵresetView(ctx_r3.rate(result_r8.answer_id, 0)); });
    i0.ɵɵelementStart(18, "mat-icon");
    i0.ɵɵtext(19, "thumb_down");
    i0.ɵɵelementEnd();
    i0.ɵɵtext(20, " Ch\u01B0a");
    i0.ɵɵelementEnd()();
    i0.ɵɵconditionalCreate(21, ChatComponent_For_16_Conditional_8_Conditional_21_Template, 2, 1, "small", 35);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const result_r8 = ctx;
    const ctx_r3 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance(7);
    i0.ɵɵclassProp("insufficient", !result_r8.found);
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(result_r8.answer);
    i0.ɵɵadvance();
    i0.ɵɵconditional(result_r8.citations.length ? 9 : -1);
    i0.ɵɵadvance(12);
    i0.ɵɵconditional(ctx_r3.feedbackMessage() ? 21 : -1);
} }
function ChatComponent_For_16_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "article", 8)(1, "div", 26)(2, "span", 27)(3, "mat-icon");
    i0.ɵɵtext(4, "person");
    i0.ɵɵelementEnd()();
    i0.ɵɵelementStart(5, "span");
    i0.ɵɵtext(6);
    i0.ɵɵelementEnd()();
    i0.ɵɵconditionalCreate(7, ChatComponent_For_16_Conditional_7_Template, 4, 1, "div", 28);
    i0.ɵɵconditionalCreate(8, ChatComponent_For_16_Conditional_8_Template, 22, 5, "div", 29);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    let tmp_13_0;
    const message_r5 = ctx.$implicit;
    i0.ɵɵadvance(6);
    i0.ɵɵtextInterpolate(message_r5.question);
    i0.ɵɵadvance();
    i0.ɵɵconditional(message_r5.error ? 7 : -1);
    i0.ɵɵadvance();
    i0.ɵɵconditional((tmp_13_0 = message_r5.result) ? 8 : -1, tmp_13_0);
} }
function ChatComponent_Conditional_17_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "div", 9);
    i0.ɵɵelement(1, "mat-spinner", 40);
    i0.ɵɵelementStart(2, "span");
    i0.ɵɵtext(3);
    i0.ɵɵelementEnd()();
} if (rf & 2) {
    const ctx_r3 = i0.ɵɵnextContext();
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(ctx_r3.selectedFile() ? "\u0110ang \u0111\u1ECDc t\u1EC7p v\u00E0 t\u00ECm c\u0103n c\u1EE9\u2026" : "\u0110ang t\u00ECm trong v\u0103n b\u1EA3n quy ch\u1EBF\u2026");
} }
function ChatComponent_Conditional_34_Conditional_7_Template(rf, ctx) { if (rf & 1) {
    const _r11 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "span", 43);
    i0.ɵɵtext(1);
    i0.ɵɵelementStart(2, "button", 45);
    i0.ɵɵlistener("click", function ChatComponent_Conditional_34_Conditional_7_Template_button_click_2_listener() { i0.ɵɵrestoreView(_r11); const ctx_r3 = i0.ɵɵnextContext(2); return i0.ɵɵresetView(ctx_r3.clearFile()); });
    i0.ɵɵelementStart(3, "mat-icon");
    i0.ɵɵtext(4, "close");
    i0.ɵɵelementEnd()()();
} if (rf & 2) {
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate1("", ctx.name, " ");
} }
function ChatComponent_Conditional_34_Conditional_8_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "span", 44);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r3 = i0.ɵɵnextContext(2);
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(ctx_r3.fileError());
} }
function ChatComponent_Conditional_34_Template(rf, ctx) { if (rf & 1) {
    const _r9 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "div", 15)(1, "input", 41, 1);
    i0.ɵɵlistener("change", function ChatComponent_Conditional_34_Template_input_change_1_listener($event) { i0.ɵɵrestoreView(_r9); const ctx_r3 = i0.ɵɵnextContext(); return i0.ɵɵresetView(ctx_r3.selectFile($event)); });
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(3, "button", 42);
    i0.ɵɵlistener("click", function ChatComponent_Conditional_34_Template_button_click_3_listener() { i0.ɵɵrestoreView(_r9); const fileInput_r10 = i0.ɵɵreference(2); return i0.ɵɵresetView(fileInput_r10.click()); });
    i0.ɵɵelementStart(4, "mat-icon");
    i0.ɵɵtext(5, "attach_file");
    i0.ɵɵelementEnd();
    i0.ɵɵtext(6, " Ch\u1ECDn PDF ho\u1EB7c \u1EA3nh");
    i0.ɵɵelementEnd();
    i0.ɵɵconditionalCreate(7, ChatComponent_Conditional_34_Conditional_7_Template, 5, 1, "span", 43);
    i0.ɵɵconditionalCreate(8, ChatComponent_Conditional_34_Conditional_8_Template, 2, 1, "span", 44);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    let tmp_5_0;
    const ctx_r3 = i0.ɵɵnextContext();
    i0.ɵɵadvance();
    i0.ɵɵproperty("disabled", ctx_r3.loading());
    i0.ɵɵadvance(2);
    i0.ɵɵproperty("disabled", ctx_r3.loading());
    i0.ɵɵadvance(4);
    i0.ɵɵconditional((tmp_5_0 = ctx_r3.selectedFile()) ? 7 : -1, tmp_5_0);
    i0.ɵɵadvance();
    i0.ɵɵconditional(ctx_r3.fileError() ? 8 : -1);
} }
export class ChatComponent {
    constructor() {
        this.api = inject(ApiService);
        this.auth = inject(AuthService);
        this.messages = signal([], ...(ngDevMode ? [{ debugName: "messages" }] : /* istanbul ignore next */ []));
        this.loading = signal(false, ...(ngDevMode ? [{ debugName: "loading" }] : /* istanbul ignore next */ []));
        this.feedbackMessage = signal('', ...(ngDevMode ? [{ debugName: "feedbackMessage" }] : /* istanbul ignore next */ []));
        this.selectedFile = signal(null, ...(ngDevMode ? [{ debugName: "selectedFile" }] : /* istanbul ignore next */ []));
        this.fileError = signal('', ...(ngDevMode ? [{ debugName: "fileError" }] : /* istanbul ignore next */ []));
        this.question = '';
        this.suggestions = ['Học phí được tính như thế nào?', 'Điều kiện xét học bổng là gì?', 'Cách tính điểm rèn luyện'];
    }
    submit() { this.ask(this.question, this.selectedFile()); }
    selectFile(event) {
        const input = event.target;
        const file = input.files?.[0];
        input.value = '';
        this.fileError.set('');
        if (!file)
            return;
        this.selectedFile.set(null);
        const extension = file.name.split('.').pop()?.toLowerCase();
        if (!extension || !['pdf', 'png', 'jpg', 'jpeg', 'tif', 'tiff', 'bmp'].includes(extension)) {
            this.fileError.set('Chỉ nhận PDF hoặc ảnh PNG/JPG/TIFF/BMP.');
            return;
        }
        if (file.size > 20 * 1024 * 1024) {
            this.fileError.set('Tệp không được vượt quá 20 MB.');
            return;
        }
        this.selectedFile.set(file);
    }
    clearFile() { this.selectedFile.set(null); this.fileError.set(''); }
    ask(question, file = null) {
        if (file && !this.auth.isStudent()) {
            this.fileError.set('Student login required for file questions.');
            return;
        }
        const value = question.trim();
        if (value.length < 2 || this.loading())
            return;
        this.question = '';
        this.messages.update((items) => [...items, { question: value }]);
        const index = this.messages().length - 1;
        this.loading.set(true);
        this.feedbackMessage.set('');
        const request = file ? this.api.chatWithFile(value, file) : this.api.chat(value);
        request.subscribe({
            next: (result) => { this.messages.update((items) => items.map((item, i) => i === index ? { ...item, result } : item)); this.loading.set(false); this.scrollToEnd(); },
            error: (error) => {
                const message = error.error?.message || 'Chưa thể kết nối dịch vụ. Vui lòng thử lại sau.';
                this.messages.update((items) => items.map((item, i) => i === index ? { ...item, error: message } : item));
                this.loading.set(false);
            },
        });
    }
    rate(answerId, rating) {
        this.api.feedback(answerId, rating).subscribe({
            next: () => this.feedbackMessage.set('Cảm ơn bạn đã gửi phản hồi.'),
            error: () => this.feedbackMessage.set('Chưa gửi được phản hồi. Vui lòng thử lại.'),
        });
    }
    scrollToEnd() { setTimeout(() => this.endAnchor?.nativeElement.scrollIntoView({ behavior: 'smooth', block: 'end' }), 0); }
    static { this.ɵfac = function ChatComponent_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || ChatComponent)(); }; }
    static { this.ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: ChatComponent, selectors: [["ng-component"]], viewQuery: function ChatComponent_Query(rf, ctx) { if (rf & 1) {
            i0.ɵɵviewQuery(_c0, 5);
        } if (rf & 2) {
            let _t;
            i0.ɵɵqueryRefresh(_t = i0.ɵɵloadQuery()) && (ctx.endAnchor = _t.first);
        } }, decls: 48, vars: 7, consts: [["endAnchor", ""], ["fileInput", ""], [1, "page-shell"], [1, "intro"], [1, "eyebrow"], [1, "chat-layout"], ["aria-label", "Cu\u1ED9c tr\u00F2 chuy\u1EC7n", 1, "conversation"], [1, "welcome-card"], [1, "turn"], [1, "thinking"], [1, "side-note"], [1, "side-icon"], [1, "side-divider"], [1, "privacy"], [1, "composer-wrap"], [1, "upload-controls"], [1, "composer", 3, "ngSubmit"], ["name", "question", "rows", "1", "maxlength", "2000", "placeholder", "Nh\u1EADp c\u00E2u h\u1ECFi v\u1EC1 quy ch\u1EBF sinh vi\u00EAn\u2026", "aria-label", "C\u00E2u h\u1ECFi", 3, "ngModelChange", "ngModel", "disabled"], [1, "char-count"], ["mat-flat-button", "", "color", "primary", "type", "submit", 3, "disabled"], [1, "upload-privacy"], [1, "disclaimer"], [1, "welcome-mark"], [1, "suggestions"], ["mat-stroked-button", ""], ["mat-stroked-button", "", 3, "click"], [1, "question"], [1, "avatar", "student"], [1, "notice", "error-notice"], [1, "answer-card"], [1, "answer-label"], [1, "avatar", "assistant"], [1, "answer-text"], [1, "feedback"], ["mat-button", "", 3, "click"], [1, "feedback-message"], [1, "sources-title"], [1, "source-row"], [1, "source-number"], [4, "ngIf"], ["diameter", "20"], ["type", "file", "hidden", "", "accept", ".pdf,.png,.jpg,.jpeg,.tif,.tiff,.bmp,application/pdf,image/png,image/jpeg,image/tiff,image/bmp", 3, "change", "disabled"], ["mat-stroked-button", "", "type", "button", 3, "click", "disabled"], [1, "selected-file"], [1, "upload-error"], ["mat-icon-button", "", "type", "button", "aria-label", "B\u1ECF t\u1EC7p", 3, "click"]], template: function ChatComponent_Template(rf, ctx) { if (rf & 1) {
            const _r1 = i0.ɵɵgetCurrentView();
            i0.ɵɵelementStart(0, "section", 2)(1, "div", 3)(2, "div", 4);
            i0.ɵɵelement(3, "span");
            i0.ɵɵtext(4, " TR\u1EE2 L\u00DD QUY CH\u1EBE SINH VI\u00CAN");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(5, "h1");
            i0.ɵɵtext(6, "\u0110i\u1EC1u b\u1EA1n c\u1EA7n bi\u1EBFt,");
            i0.ɵɵelement(7, "br");
            i0.ɵɵelementStart(8, "em");
            i0.ɵɵtext(9, "c\u00F3 c\u0103n c\u1EE9 r\u00F5 r\u00E0ng.");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(10, "p");
            i0.ɵɵtext(11, "Tra c\u1EE9u quy ch\u1EBF \u0111\u00E0o t\u1EA1o, h\u1ECDc ph\u00ED, h\u1ECDc b\u1ED5ng v\u00E0 c\u00E1c quy \u0111\u1ECBnh c\u1EE7a Tr\u01B0\u1EDDng \u0110\u1EA1i h\u1ECDc Quy Nh\u01A1n.");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(12, "div", 5)(13, "section", 6);
            i0.ɵɵconditionalCreate(14, ChatComponent_Conditional_14_Template, 11, 0, "div", 7);
            i0.ɵɵrepeaterCreate(15, ChatComponent_For_16_Template, 9, 3, "article", 8, i0.ɵɵrepeaterTrackByIndex);
            i0.ɵɵconditionalCreate(17, ChatComponent_Conditional_17_Template, 4, 1, "div", 9);
            i0.ɵɵelement(18, "div", null, 0);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(20, "aside", 10)(21, "div", 11)(22, "mat-icon");
            i0.ɵɵtext(23, "verified_user");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(24, "h3");
            i0.ɵɵtext(25, "Tr\u1EA3 l\u1EDDi c\u00F3 ngu\u1ED3n");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(26, "p");
            i0.ɵɵtext(27, "H\u1EC7 th\u1ED1ng truy xu\u1EA5t v\u0103n b\u1EA3n \u0111ang hi\u1EC7u l\u1EF1c v\u00E0 d\u1EABn trang, \u0110i\u1EC1u/Kho\u1EA3n li\u00EAn quan.");
            i0.ɵɵelementEnd();
            i0.ɵɵelement(28, "div", 12);
            i0.ɵɵelementStart(29, "p", 13)(30, "mat-icon");
            i0.ɵɵtext(31, "lock");
            i0.ɵɵelementEnd();
            i0.ɵɵtext(32, " Kh\u00F4ng c\u1EA7n \u0111\u0103ng nh\u1EADp \u0111\u1EC3 \u0111\u1EB7t c\u00E2u h\u1ECFi.");
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(33, "div", 14);
            i0.ɵɵconditionalCreate(34, ChatComponent_Conditional_34_Template, 9, 4, "div", 15);
            i0.ɵɵelementStart(35, "form", 16);
            i0.ɵɵlistener("ngSubmit", function ChatComponent_Template_form_ngSubmit_35_listener() { return ctx.submit(); });
            i0.ɵɵelementStart(36, "textarea", 17);
            i0.ɵɵtwoWayListener("ngModelChange", function ChatComponent_Template_textarea_ngModelChange_36_listener($event) { i0.ɵɵrestoreView(_r1); i0.ɵɵtwoWayBindingSet(ctx.question, $event) || (ctx.question = $event); return i0.ɵɵresetView($event); });
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(37, "span", 18);
            i0.ɵɵtext(38);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(39, "button", 19)(40, "span");
            i0.ɵɵtext(41, "G\u1EEDi c\u00E2u h\u1ECFi");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(42, "mat-icon");
            i0.ɵɵtext(43, "arrow_upward");
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(44, "p", 20);
            i0.ɵɵtext(45, "T\u1EC7p ch\u1EC9 \u0111\u01B0\u1EE3c x\u1EED l\u00FD cho c\u00E2u h\u1ECFi, kh\u00F4ng \u0111\u01B0a v\u00E0o kho t\u00E0i li\u1EC7u qu\u1EA3n tr\u1ECB v\u00E0 \u0111\u01B0\u1EE3c x\u00F3a kh\u1ECFi m\u00E1y ch\u1EE7 sau khi x\u1EED l\u00FD.");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(46, "p", 21);
            i0.ɵɵtext(47, "Th\u00F4ng tin ch\u1EC9 mang t\u00EDnh tham kh\u1EA3o; vui l\u00F2ng \u0111\u1ED1i chi\u1EBFu v\u0103n b\u1EA3n ch\u00EDnh th\u1EE9c ho\u1EB7c li\u00EAn h\u1EC7 \u0111\u01A1n v\u1ECB ph\u1EE5 tr\u00E1ch.");
            i0.ɵɵelementEnd()()();
        } if (rf & 2) {
            i0.ɵɵadvance(14);
            i0.ɵɵconditional(ctx.messages().length === 0 ? 14 : -1);
            i0.ɵɵadvance();
            i0.ɵɵrepeater(ctx.messages());
            i0.ɵɵadvance(2);
            i0.ɵɵconditional(ctx.loading() ? 17 : -1);
            i0.ɵɵadvance(17);
            i0.ɵɵconditional(ctx.auth.isStudent() ? 34 : -1);
            i0.ɵɵadvance(2);
            i0.ɵɵtwoWayProperty("ngModel", ctx.question);
            i0.ɵɵproperty("disabled", ctx.loading());
            i0.ɵɵadvance(2);
            i0.ɵɵtextInterpolate1("", ctx.question.length, "/2000");
            i0.ɵɵadvance();
            i0.ɵɵproperty("disabled", ctx.loading() || ctx.question.trim().length < 2);
        } }, dependencies: [CommonModule, i1.NgIf, FormsModule, i2.ɵNgNoValidate, i2.DefaultValueAccessor, i2.NgControlStatus, i2.NgControlStatusGroup, i2.MaxLengthValidator, i2.NgModel, i2.NgForm, MatButtonModule, i3.MatButton, i3.MatIconButton, MatCardModule, MatIconModule, i4.MatIcon, MatProgressSpinnerModule, i5.MatProgressSpinner], styles: [".page-shell[_ngcontent-%COMP%]{max-width:1440px;margin:0 auto;padding:48px 6vw 36px}.intro[_ngcontent-%COMP%]{max-width:760px;margin:0 auto 36px;text-align:center}.eyebrow[_ngcontent-%COMP%]{display:inline-flex;align-items:center;gap:9px;color:#46805b;font-size:10px;font-weight:800;letter-spacing:1.8px}.eyebrow[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{width:7px;height:7px;background:#5b9c70;border-radius:50%}.intro[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]{font-size:clamp(37px,4.2vw,58px);line-height:1.08;letter-spacing:-2.5px;color:#1b3023;margin:17px 0}.intro[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]   em[_ngcontent-%COMP%]{font-family:Georgia,serif;font-weight:400;color:#498263}.intro[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{font-size:15px;color:#737d74;max-width:600px;margin:0 auto;line-height:1.65}.chat-layout[_ngcontent-%COMP%]{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:30px;align-items:start;max-width:1050px;margin:0 auto}.conversation[_ngcontent-%COMP%]{min-height:280px}.welcome-card[_ngcontent-%COMP%], .answer-card[_ngcontent-%COMP%]{background:#fff;border:1px solid #e9eae4;border-radius:20px;padding:24px 28px;box-shadow:0 10px 35px #263c2a08}.welcome-mark[_ngcontent-%COMP%]{width:44px;height:44px;display:grid;place-items:center;border-radius:14px;background:#eef5ee;color:#4b8a61}.welcome-card[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%]{font-size:19px;color:#26362c;margin:18px 0 7px}.welcome-card[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{font-size:13px;color:#7e877f;margin:0 0 19px}.suggestions[_ngcontent-%COMP%]{display:flex;flex-wrap:wrap;gap:9px}.suggestions[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{border-radius:24px;font-size:12px;color:#46614d;border-color:#dce6dd}.suggestions[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:15px;width:16px;height:16px;margin-right:4px}.turn[_ngcontent-%COMP%]{margin-bottom:22px}.question[_ngcontent-%COMP%]{display:flex;gap:12px;align-items:center;justify-content:flex-end;color:#29362d;font-size:14px;margin:0 6px 14px 15%;line-height:1.5}.avatar[_ngcontent-%COMP%]{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;flex:none}.avatar[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:17px;width:17px;height:17px}.student[_ngcontent-%COMP%]{background:#e8eee9;color:#68766c}.assistant[_ngcontent-%COMP%]{background:#e7f2e8;color:#39764f}.answer-card[_ngcontent-%COMP%]{padding:22px 25px}.answer-label[_ngcontent-%COMP%]{display:flex;align-items:center;gap:10px;color:#78847a;font-size:10px;font-weight:800;letter-spacing:1.4px}.answer-text[_ngcontent-%COMP%]{font-size:14px;line-height:1.75;color:#2b382e;white-space:pre-wrap;margin:16px 0 20px}.answer-text.insufficient[_ngcontent-%COMP%]{background:#fff7e8;color:#765722;padding:13px;border-radius:12px}.sources-title[_ngcontent-%COMP%]{display:flex;justify-content:space-between;align-items:center;color:#4a5c4e;font-size:12px;font-weight:700;border-top:1px solid #eff0eb;padding:16px 0 7px}.sources-title[_ngcontent-%COMP%]   span[_ngcontent-%COMP%] + span[_ngcontent-%COMP%]{font-weight:500;color:#8a938b;font-size:11px}.source-row[_ngcontent-%COMP%]{display:flex;align-items:center;gap:12px;padding:10px 11px;border:1px solid #edf0eb;border-radius:12px;margin-top:7px}.source-number[_ngcontent-%COMP%]{width:25px;height:25px;display:grid;place-items:center;background:#edf5ee;color:#407b54;border-radius:8px;font-size:11px;font-weight:700}.source-row[_ngcontent-%COMP%]   div[_ngcontent-%COMP%]{flex:1;min-width:0}.source-row[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%], .source-row[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.source-row[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{font-size:12px;color:#344339}.source-row[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{font-size:11px;color:#828b83;margin-top:4px}.source-row[_ngcontent-%COMP%] > mat-icon[_ngcontent-%COMP%]{font-size:16px;color:#8b968d}.feedback[_ngcontent-%COMP%]{border-top:1px solid #eff0eb;margin-top:16px;padding-top:10px;display:flex;align-items:center;gap:3px;color:#899188;font-size:11px}.feedback[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{flex:1}.feedback[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{font-size:11px;min-width:auto;padding:0 8px}.feedback[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:15px;width:16px;height:16px}.feedback-message[_ngcontent-%COMP%]{color:#4c805e}.side-note[_ngcontent-%COMP%]{border:1px solid #e7ebe4;background:#fbfcf9;border-radius:18px;padding:20px}.side-icon[_ngcontent-%COMP%]{width:36px;height:36px;display:grid;place-items:center;background:#e7f2e8;color:#43815a;border-radius:12px}.side-icon[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:19px}.side-note[_ngcontent-%COMP%]   h3[_ngcontent-%COMP%]{font-size:14px;color:#2c4131;margin:15px 0 7px}.side-note[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{font-size:12px;line-height:1.65;color:#778078;margin:0}.side-divider[_ngcontent-%COMP%]{height:1px;background:#e8ebe5;margin:17px 0}.side-note[_ngcontent-%COMP%]   .privacy[_ngcontent-%COMP%]{display:flex;gap:7px;align-items:center;font-size:11px}.privacy[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:15px;width:16px;height:16px;color:#63846b}.composer-wrap[_ngcontent-%COMP%]{max-width:1050px;margin:24px auto 0}.composer[_ngcontent-%COMP%]{position:relative;display:flex;align-items:center;gap:12px;border:1px solid #dfe5de;border-radius:18px;background:#fff;padding:10px 12px 10px 19px;box-shadow:0 9px 32px #223a270b}.composer[_ngcontent-%COMP%]   textarea[_ngcontent-%COMP%]{font:inherit;flex:1;border:0;outline:0;resize:vertical;max-height:160px;min-height:32px;padding:8px 0;color:#2c382f;font-size:14px}.composer[_ngcontent-%COMP%]   textarea[_ngcontent-%COMP%]::placeholder{color:#a2aaa2}.char-count[_ngcontent-%COMP%]{position:absolute;right:145px;bottom:5px;font-size:9px;color:#a0a79f}.composer[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{height:42px;border-radius:12px;padding:0 15px;white-space:nowrap}.composer[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{margin-left:6px}.disclaimer[_ngcontent-%COMP%]{text-align:center;color:#9aa099;font-size:10px;margin:13px 0}.thinking[_ngcontent-%COMP%]{display:flex;align-items:center;gap:11px;margin:20px 12px;color:#6d796f;font-size:13px}.error-notice[_ngcontent-%COMP%]{display:flex;gap:9px;align-items:center;color:#ad4337;background:#fff1ef;padding:13px;border-radius:12px;font-size:13px}.error-notice[_ngcontent-%COMP%]   mat-icon[_ngcontent-%COMP%]{font-size:18px}.notice[_ngcontent-%COMP%]{margin:8px 0}.login-card[_ngcontent-%COMP%]{color:#243529}\n    .upload-controls[_ngcontent-%COMP%]{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:9px}.selected-file[_ngcontent-%COMP%]{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:10px;background:#eef5ee;color:#3b6045;font-size:12px}.selected-file[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{width:30px;height:30px;line-height:30px}.upload-error[_ngcontent-%COMP%]{color:#ad4337;font-size:12px}.upload-privacy[_ngcontent-%COMP%]{text-align:center;color:#89918a;font-size:11px;margin:8px 0}\n    @media(max-width:850px){.chat-layout[_ngcontent-%COMP%]{grid-template-columns:1fr}.side-note[_ngcontent-%COMP%]{display:none}.page-shell[_ngcontent-%COMP%]{padding:36px 20px}.intro[_ngcontent-%COMP%]{margin-bottom:26px}.question[_ngcontent-%COMP%]{margin-left:3%}}\n    @media(max-width:540px){.page-shell[_ngcontent-%COMP%]{padding:28px 14px}.intro[_ngcontent-%COMP%]   h1[_ngcontent-%COMP%]{letter-spacing:-1.5px}.welcome-card[_ngcontent-%COMP%], .answer-card[_ngcontent-%COMP%]{padding:19px}.suggestions[_ngcontent-%COMP%]{display:grid}.composer[_ngcontent-%COMP%]{align-items:flex-end;padding-left:14px}.composer[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{display:none}.composer[_ngcontent-%COMP%]   button[_ngcontent-%COMP%]{padding:0 10px}.char-count[_ngcontent-%COMP%]{right:62px}.feedback[_ngcontent-%COMP%]{flex-wrap:wrap}.feedback[_ngcontent-%COMP%]   span[_ngcontent-%COMP%]{min-width:100%}}"] }); }
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(ChatComponent, [{
        type: Component,
        args: [{ standalone: true, imports: [CommonModule, FormsModule, MatButtonModule, MatCardModule, MatIconModule, MatProgressSpinnerModule], template: `
    <section class="page-shell">
      <div class="intro">
        <div class="eyebrow"><span></span> TRỢ LÝ QUY CHẾ SINH VIÊN</div>
        <h1>Điều bạn cần biết,<br><em>có căn cứ rõ ràng.</em></h1>
        <p>Tra cứu quy chế đào tạo, học phí, học bổng và các quy định của Trường Đại học Quy Nhơn.</p>
      </div>
      <div class="chat-layout">
        <section class="conversation" aria-label="Cuộc trò chuyện">
          @if (messages().length === 0) {
            <div class="welcome-card">
              <div class="welcome-mark"><mat-icon>auto_awesome</mat-icon></div>
              <h2>Xin chào, mình có thể giúp gì?</h2>
              <p>Hãy hỏi một câu cụ thể. Mỗi câu trả lời đều kèm nguồn để bạn đối chiếu.</p>
              <div class="suggestions">
                @for (question of suggestions; track question) {
                  <button mat-stroked-button (click)="ask(question)"><mat-icon>north_east</mat-icon>{{ question }}</button>
                }
              </div>
            </div>
          }
          @for (message of messages(); track $index) {
            <article class="turn">
              <div class="question"><span class="avatar student"><mat-icon>person</mat-icon></span><span>{{ message.question }}</span></div>
              @if (message.error) { <div class="notice error-notice"><mat-icon>error_outline</mat-icon>{{ message.error }}</div> }
              @if (message.result; as result) {
                <div class="answer-card">
                  <div class="answer-label"><span class="avatar assistant"><mat-icon>auto_awesome</mat-icon></span><span>TRẢ LỜI</span></div>
                  <p class="answer-text" [class.insufficient]="!result.found">{{ result.answer }}</p>
                  @if (result.citations.length) {
                    <div class="sources-title"><span>Nguồn tham khảo</span><span>{{ result.citations.length }} trích dẫn</span></div>
                    @for (citation of result.citations; track citation.chunk_id) {
                      <div class="source-row">
                        <span class="source-number">{{ citation.rank }}</span>
                        <div><strong>{{ citation.document_name || 'Tài liệu quy chế' }}</strong><small>{{ citation.page_number ? 'Trang ' + citation.page_number : 'Không rõ trang' }}<ng-container *ngIf="citation.clause || citation.section"> · {{ citation.clause || citation.section }}</ng-container></small></div>
                        <mat-icon>open_in_new</mat-icon>
                      </div>
                    }
                  }
                  <div class="feedback"><span>Câu trả lời này có hữu ích không?</span><button mat-button (click)="rate(result.answer_id, 1)"><mat-icon>thumb_up</mat-icon> Có</button><button mat-button (click)="rate(result.answer_id, 0)"><mat-icon>thumb_down</mat-icon> Chưa</button></div>
                  @if (feedbackMessage()) { <small class="feedback-message">{{ feedbackMessage() }}</small> }
                </div>
              }
            </article>
          }
          @if (loading()) { <div class="thinking"><mat-spinner diameter="20"></mat-spinner><span>{{ selectedFile() ? 'Đang đọc tệp và tìm căn cứ…' : 'Đang tìm trong văn bản quy chế…' }}</span></div> }
          <div #endAnchor></div>
        </section>
        <aside class="side-note">
          <div class="side-icon"><mat-icon>verified_user</mat-icon></div>
          <h3>Trả lời có nguồn</h3><p>Hệ thống truy xuất văn bản đang hiệu lực và dẫn trang, Điều/Khoản liên quan.</p>
          <div class="side-divider"></div>
          <p class="privacy"><mat-icon>lock</mat-icon> Không cần đăng nhập để đặt câu hỏi.</p>
        </aside>
      </div>
      <div class="composer-wrap">
        @if (auth.isStudent()) { <div class="upload-controls">
          <input #fileInput type="file" hidden accept=".pdf,.png,.jpg,.jpeg,.tif,.tiff,.bmp,application/pdf,image/png,image/jpeg,image/tiff,image/bmp" (change)="selectFile($event)" [disabled]="loading()">
          <button mat-stroked-button type="button" (click)="fileInput.click()" [disabled]="loading()"><mat-icon>attach_file</mat-icon> Chọn PDF hoặc ảnh</button>
          @if (selectedFile(); as file) {
            <span class="selected-file">{{ file.name }} <button mat-icon-button type="button" aria-label="Bỏ tệp" (click)="clearFile()"><mat-icon>close</mat-icon></button></span>
          }
          @if (fileError()) { <span class="upload-error">{{ fileError() }}</span> }
        </div> }
        <form class="composer" (ngSubmit)="submit()">
          <textarea [(ngModel)]="question" name="question" rows="1" maxlength="2000" placeholder="Nhập câu hỏi về quy chế sinh viên…" [disabled]="loading()" aria-label="Câu hỏi"></textarea>
          <span class="char-count">{{ question.length }}/2000</span>
          <button mat-flat-button color="primary" type="submit" [disabled]="loading() || question.trim().length < 2"><span>Gửi câu hỏi</span><mat-icon>arrow_upward</mat-icon></button>
        </form>
        <p class="upload-privacy">Tệp chỉ được xử lý cho câu hỏi, không đưa vào kho tài liệu quản trị và được xóa khỏi máy chủ sau khi xử lý.</p>
        <p class="disclaimer">Thông tin chỉ mang tính tham khảo; vui lòng đối chiếu văn bản chính thức hoặc liên hệ đơn vị phụ trách.</p>
      </div>
    </section>
  `, styles: ["\n    .page-shell{max-width:1440px;margin:0 auto;padding:48px 6vw 36px}.intro{max-width:760px;margin:0 auto 36px;text-align:center}.eyebrow{display:inline-flex;align-items:center;gap:9px;color:#46805b;font-size:10px;font-weight:800;letter-spacing:1.8px}.eyebrow span{width:7px;height:7px;background:#5b9c70;border-radius:50%}.intro h1{font-size:clamp(37px,4.2vw,58px);line-height:1.08;letter-spacing:-2.5px;color:#1b3023;margin:17px 0}.intro h1 em{font-family:Georgia,serif;font-weight:400;color:#498263}.intro p{font-size:15px;color:#737d74;max-width:600px;margin:0 auto;line-height:1.65}.chat-layout{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:30px;align-items:start;max-width:1050px;margin:0 auto}.conversation{min-height:280px}.welcome-card,.answer-card{background:#fff;border:1px solid #e9eae4;border-radius:20px;padding:24px 28px;box-shadow:0 10px 35px #263c2a08}.welcome-mark{width:44px;height:44px;display:grid;place-items:center;border-radius:14px;background:#eef5ee;color:#4b8a61}.welcome-card h2{font-size:19px;color:#26362c;margin:18px 0 7px}.welcome-card p{font-size:13px;color:#7e877f;margin:0 0 19px}.suggestions{display:flex;flex-wrap:wrap;gap:9px}.suggestions button{border-radius:24px;font-size:12px;color:#46614d;border-color:#dce6dd}.suggestions mat-icon{font-size:15px;width:16px;height:16px;margin-right:4px}.turn{margin-bottom:22px}.question{display:flex;gap:12px;align-items:center;justify-content:flex-end;color:#29362d;font-size:14px;margin:0 6px 14px 15%;line-height:1.5}.avatar{width:30px;height:30px;border-radius:10px;display:grid;place-items:center;flex:none}.avatar mat-icon{font-size:17px;width:17px;height:17px}.student{background:#e8eee9;color:#68766c}.assistant{background:#e7f2e8;color:#39764f}.answer-card{padding:22px 25px}.answer-label{display:flex;align-items:center;gap:10px;color:#78847a;font-size:10px;font-weight:800;letter-spacing:1.4px}.answer-text{font-size:14px;line-height:1.75;color:#2b382e;white-space:pre-wrap;margin:16px 0 20px}.answer-text.insufficient{background:#fff7e8;color:#765722;padding:13px;border-radius:12px}.sources-title{display:flex;justify-content:space-between;align-items:center;color:#4a5c4e;font-size:12px;font-weight:700;border-top:1px solid #eff0eb;padding:16px 0 7px}.sources-title span+span{font-weight:500;color:#8a938b;font-size:11px}.source-row{display:flex;align-items:center;gap:12px;padding:10px 11px;border:1px solid #edf0eb;border-radius:12px;margin-top:7px}.source-number{width:25px;height:25px;display:grid;place-items:center;background:#edf5ee;color:#407b54;border-radius:8px;font-size:11px;font-weight:700}.source-row div{flex:1;min-width:0}.source-row strong,.source-row small{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.source-row strong{font-size:12px;color:#344339}.source-row small{font-size:11px;color:#828b83;margin-top:4px}.source-row>mat-icon{font-size:16px;color:#8b968d}.feedback{border-top:1px solid #eff0eb;margin-top:16px;padding-top:10px;display:flex;align-items:center;gap:3px;color:#899188;font-size:11px}.feedback span{flex:1}.feedback button{font-size:11px;min-width:auto;padding:0 8px}.feedback mat-icon{font-size:15px;width:16px;height:16px}.feedback-message{color:#4c805e}.side-note{border:1px solid #e7ebe4;background:#fbfcf9;border-radius:18px;padding:20px}.side-icon{width:36px;height:36px;display:grid;place-items:center;background:#e7f2e8;color:#43815a;border-radius:12px}.side-icon mat-icon{font-size:19px}.side-note h3{font-size:14px;color:#2c4131;margin:15px 0 7px}.side-note p{font-size:12px;line-height:1.65;color:#778078;margin:0}.side-divider{height:1px;background:#e8ebe5;margin:17px 0}.side-note .privacy{display:flex;gap:7px;align-items:center;font-size:11px}.privacy mat-icon{font-size:15px;width:16px;height:16px;color:#63846b}.composer-wrap{max-width:1050px;margin:24px auto 0}.composer{position:relative;display:flex;align-items:center;gap:12px;border:1px solid #dfe5de;border-radius:18px;background:#fff;padding:10px 12px 10px 19px;box-shadow:0 9px 32px #223a270b}.composer textarea{font:inherit;flex:1;border:0;outline:0;resize:vertical;max-height:160px;min-height:32px;padding:8px 0;color:#2c382f;font-size:14px}.composer textarea::placeholder{color:#a2aaa2}.char-count{position:absolute;right:145px;bottom:5px;font-size:9px;color:#a0a79f}.composer button{height:42px;border-radius:12px;padding:0 15px;white-space:nowrap}.composer button mat-icon{margin-left:6px}.disclaimer{text-align:center;color:#9aa099;font-size:10px;margin:13px 0}.thinking{display:flex;align-items:center;gap:11px;margin:20px 12px;color:#6d796f;font-size:13px}.error-notice{display:flex;gap:9px;align-items:center;color:#ad4337;background:#fff1ef;padding:13px;border-radius:12px;font-size:13px}.error-notice mat-icon{font-size:18px}.notice{margin:8px 0}.login-card{color:#243529}\n    .upload-controls{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:9px}.selected-file{display:inline-flex;align-items:center;gap:4px;padding:3px 8px;border-radius:10px;background:#eef5ee;color:#3b6045;font-size:12px}.selected-file button{width:30px;height:30px;line-height:30px}.upload-error{color:#ad4337;font-size:12px}.upload-privacy{text-align:center;color:#89918a;font-size:11px;margin:8px 0}\n    @media(max-width:850px){.chat-layout{grid-template-columns:1fr}.side-note{display:none}.page-shell{padding:36px 20px}.intro{margin-bottom:26px}.question{margin-left:3%}}\n    @media(max-width:540px){.page-shell{padding:28px 14px}.intro h1{letter-spacing:-1.5px}.welcome-card,.answer-card{padding:19px}.suggestions{display:grid}.composer{align-items:flex-end;padding-left:14px}.composer button span{display:none}.composer button{padding:0 10px}.char-count{right:62px}.feedback{flex-wrap:wrap}.feedback span{min-width:100%}}\n  "] }]
    }], null, { endAnchor: [{
            type: ViewChild,
            args: ['endAnchor']
        }] }); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(ChatComponent, { className: "ChatComponent", filePath: "src/app/features/chat/chat.component.ts", lineNumber: 97 }); })();
