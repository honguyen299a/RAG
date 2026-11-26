import { Component, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import * as i0 from "@angular/core";
const _forTrack0 = ($index, $item) => $item.history_id;
function HistoryComponent_Conditional_7_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p", 3);
    i0.ɵɵtext(1);
    i0.ɵɵelementEnd();
} if (rf & 2) {
    const ctx_r0 = i0.ɵɵnextContext();
    i0.ɵɵadvance();
    i0.ɵɵtextInterpolate(ctx_r0.error());
} }
function HistoryComponent_Conditional_8_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "\u0110ang t\u1EA3i l\u1ECBch s\u1EED\u2026");
    i0.ɵɵelementEnd();
} }
function HistoryComponent_Conditional_9_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "p");
    i0.ɵɵtext(1, "B\u1EA1n ch\u01B0a c\u00F3 c\u00E2u h\u1ECFi n\u00E0o \u0111\u01B0\u1EE3c l\u01B0u.");
    i0.ɵɵelementEnd();
} }
function HistoryComponent_For_11_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "article")(1, "time");
    i0.ɵɵtext(2);
    i0.ɵɵpipe(3, "date");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(4, "h2");
    i0.ɵɵtext(5);
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(6, "p");
    i0.ɵɵtext(7);
    i0.ɵɵelementEnd()();
} if (rf & 2) {
    const item_r2 = ctx.$implicit;
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(i0.ɵɵpipeBind2(3, 3, item_r2.created_at, "dd/MM/yyyy HH:mm"));
    i0.ɵɵadvance(3);
    i0.ɵɵtextInterpolate(item_r2.question);
    i0.ɵɵadvance(2);
    i0.ɵɵtextInterpolate(item_r2.answer);
} }
export class HistoryComponent {
    constructor() {
        this.api = inject(ApiService);
        this.items = signal([], ...(ngDevMode ? [{ debugName: "items" }] : /* istanbul ignore next */ []));
        this.loaded = signal(false, ...(ngDevMode ? [{ debugName: "loaded" }] : /* istanbul ignore next */ []));
        this.error = signal('', ...(ngDevMode ? [{ debugName: "error" }] : /* istanbul ignore next */ []));
        this.api.history().subscribe({
            next: (items) => { this.items.set(items); this.loaded.set(true); },
            error: () => { this.error.set('Không tải được lịch sử. Vui lòng đăng nhập lại.'); this.loaded.set(true); },
        });
    }
    static { this.ɵfac = function HistoryComponent_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || HistoryComponent)(); }; }
    static { this.ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: HistoryComponent, selectors: [["ng-component"]], decls: 12, vars: 2, consts: [[1, "history"], ["routerLink", "/chat"], [1, "muted"], [1, "error"]], template: function HistoryComponent_Template(rf, ctx) { if (rf & 1) {
            i0.ɵɵelementStart(0, "main", 0)(1, "a", 1);
            i0.ɵɵtext(2, "\u2190 Tr\u1EDF l\u1EA1i chat");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(3, "h1");
            i0.ɵɵtext(4, "L\u1ECBch s\u1EED h\u1ECFi \u0111\u00E1p");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(5, "p", 2);
            i0.ɵɵtext(6, "Ch\u1EC9 b\u1EA1n xem \u0111\u01B0\u1EE3c l\u1ECBch s\u1EED c\u1EE7a t\u00E0i kho\u1EA3n n\u00E0y.");
            i0.ɵɵelementEnd();
            i0.ɵɵconditionalCreate(7, HistoryComponent_Conditional_7_Template, 2, 1, "p", 3);
            i0.ɵɵconditionalCreate(8, HistoryComponent_Conditional_8_Template, 2, 0, "p")(9, HistoryComponent_Conditional_9_Template, 2, 0, "p");
            i0.ɵɵrepeaterCreate(10, HistoryComponent_For_11_Template, 8, 6, "article", null, _forTrack0);
            i0.ɵɵelementEnd();
        } if (rf & 2) {
            i0.ɵɵadvance(7);
            i0.ɵɵconditional(ctx.error() ? 7 : -1);
            i0.ɵɵadvance();
            i0.ɵɵconditional(!ctx.loaded() ? 8 : !ctx.items().length ? 9 : -1);
            i0.ɵɵadvance(2);
            i0.ɵɵrepeater(ctx.items());
        } }, dependencies: [RouterLink, DatePipe], styles: [".history[_ngcontent-%COMP%]{max-width:900px;margin:48px auto;padding:0 24px}.history[_ngcontent-%COMP%] > a[_ngcontent-%COMP%]{color:#39764f}h1[_ngcontent-%COMP%]{color:#243529}.muted[_ngcontent-%COMP%], time[_ngcontent-%COMP%]{color:#778078;font-size:13px}article[_ngcontent-%COMP%]{background:#fff;border:1px solid #e8ebe5;border-radius:16px;padding:20px 24px;margin:16px 0}article[_ngcontent-%COMP%]   h2[_ngcontent-%COMP%]{font-size:16px}article[_ngcontent-%COMP%]   p[_ngcontent-%COMP%]{white-space:pre-wrap;line-height:1.7;color:#455148}.error[_ngcontent-%COMP%]{color:#b84035}"] }); }
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(HistoryComponent, [{
        type: Component,
        args: [{ standalone: true, imports: [DatePipe, RouterLink], template: `<main class="history"><a routerLink="/chat">← Trở lại chat</a><h1>Lịch sử hỏi đáp</h1><p class="muted">Chỉ bạn xem được lịch sử của tài khoản này.</p>@if (error()) { <p class="error">{{ error() }}</p> }@if (!loaded()) { <p>Đang tải lịch sử…</p> }@else if (!items().length) { <p>Bạn chưa có câu hỏi nào được lưu.</p> }@for (item of items(); track item.history_id) { <article><time>{{ item.created_at | date:'dd/MM/yyyy HH:mm' }}</time><h2>{{ item.question }}</h2><p>{{ item.answer }}</p></article>}</main>`, styles: [".history{max-width:900px;margin:48px auto;padding:0 24px}.history>a{color:#39764f}h1{color:#243529}.muted,time{color:#778078;font-size:13px}article{background:#fff;border:1px solid #e8ebe5;border-radius:16px;padding:20px 24px;margin:16px 0}article h2{font-size:16px}article p{white-space:pre-wrap;line-height:1.7;color:#455148}.error{color:#b84035}"] }]
    }], () => [], null); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(HistoryComponent, { className: "HistoryComponent", filePath: "src/app/features/student/history.component.ts", lineNumber: 12 }); })();
