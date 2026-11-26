import { Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from './core/auth.service';
import { Router } from '@angular/router';
import * as i0 from "@angular/core";
import * as i1 from "@angular/material/button";
import * as i2 from "@angular/material/icon";
function AppComponent_Conditional_15_Template(rf, ctx) { if (rf & 1) {
    const _r1 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "a", 9);
    i0.ɵɵtext(1, "L\u1ECBch s\u1EED");
    i0.ɵɵelementEnd();
    i0.ɵɵelementStart(2, "button", 10);
    i0.ɵɵlistener("click", function AppComponent_Conditional_15_Template_button_click_2_listener() { i0.ɵɵrestoreView(_r1); const ctx_r1 = i0.ɵɵnextContext(); return i0.ɵɵresetView(ctx_r1.logout()); });
    i0.ɵɵtext(3, "\u0110\u0103ng xu\u1EA5t");
    i0.ɵɵelementEnd();
} }
function AppComponent_Conditional_16_Template(rf, ctx) { if (rf & 1) {
    i0.ɵɵelementStart(0, "a", 6);
    i0.ɵɵtext(1, "\u0110\u0103ng nh\u1EADp sinh vi\u00EAn");
    i0.ɵɵelementEnd();
} }
function AppComponent_Conditional_17_Template(rf, ctx) { if (rf & 1) {
    const _r3 = i0.ɵɵgetCurrentView();
    i0.ɵɵelementStart(0, "button", 10);
    i0.ɵɵlistener("click", function AppComponent_Conditional_17_Template_button_click_0_listener() { i0.ɵɵrestoreView(_r3); const ctx_r1 = i0.ɵɵnextContext(); return i0.ɵɵresetView(ctx_r1.logout()); });
    i0.ɵɵtext(1, "\u0110\u0103ng xu\u1EA5t");
    i0.ɵɵelementEnd();
} }
export class AppComponent {
    constructor() {
        this.auth = inject(AuthService);
        this.router = inject(Router);
    }
    logout() {
        this.auth.logout();
        void this.router.navigate(['/chat']);
    }
    static { this.ɵfac = function AppComponent_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || AppComponent)(); }; }
    static { this.ɵcmp = /*@__PURE__*/ i0.ɵɵdefineComponent({ type: AppComponent, selectors: [["rag-root"]], decls: 23, vars: 1, consts: [[1, "topbar"], ["routerLink", "/chat", "aria-label", "Trang h\u1ECFi \u0111\u00E1p", 1, "brand"], [1, "brand-mark"], ["aria-label", "\u0110i\u1EC1u h\u01B0\u1EDBng ch\u00EDnh"], ["routerLink", "/chat", "routerLinkActive", "active"], ["routerLink", "/admin", "routerLinkActive", "active"], ["routerLink", "/student/login", "routerLinkActive", "active"], ["mat-button", "", "type", "button"], [1, "status-pill"], ["routerLink", "/history", "routerLinkActive", "active"], ["mat-button", "", "type", "button", 3, "click"]], template: function AppComponent_Template(rf, ctx) { if (rf & 1) {
            i0.ɵɵelementStart(0, "header", 0)(1, "a", 1)(2, "span", 2)(3, "mat-icon");
            i0.ɵɵtext(4, "school");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(5, "span")(6, "strong");
            i0.ɵɵtext(7, "Quy ch\u1EBF sinh vi\u00EAn");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(8, "small");
            i0.ɵɵtext(9, "\u0110\u1EA1i h\u1ECDc Quy Nh\u01A1n");
            i0.ɵɵelementEnd()()();
            i0.ɵɵelementStart(10, "nav", 3)(11, "a", 4);
            i0.ɵɵtext(12, "Tra c\u1EE9u");
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(13, "a", 5);
            i0.ɵɵtext(14, "Qu\u1EA3n tr\u1ECB");
            i0.ɵɵelementEnd();
            i0.ɵɵconditionalCreate(15, AppComponent_Conditional_15_Template, 4, 0)(16, AppComponent_Conditional_16_Template, 2, 0, "a", 6)(17, AppComponent_Conditional_17_Template, 2, 0, "button", 7);
            i0.ɵɵelementEnd();
            i0.ɵɵelementStart(18, "span", 8);
            i0.ɵɵelement(19, "i");
            i0.ɵɵtext(20, " H\u1EC7 th\u1ED1ng tra c\u1EE9u");
            i0.ɵɵelementEnd()();
            i0.ɵɵelementStart(21, "main");
            i0.ɵɵelement(22, "router-outlet");
            i0.ɵɵelementEnd();
        } if (rf & 2) {
            i0.ɵɵadvance(15);
            i0.ɵɵconditional(ctx.auth.isStudent() ? 15 : !ctx.auth.isAdmin() ? 16 : 17);
        } }, dependencies: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, i1.MatButton, MatIconModule, i2.MatIcon], styles: ["[_nghost-%COMP%] { display:block; min-height:100vh; }\n    .topbar[_ngcontent-%COMP%] { height:76px; display:flex; align-items:center; justify-content:space-between; padding:0 max(5vw,32px); border-bottom:1px solid #e8e8e1; background:#fbfbf8; }\n    .brand[_ngcontent-%COMP%] { display:flex; gap:12px; align-items:center; color:#17291f; text-decoration:none; }\n    .brand-mark[_ngcontent-%COMP%] { width:42px;height:42px;display:grid;place-items:center;background:#dcecdf;border-radius:14px;color:#226443; }\n    .brand[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%], .brand[_ngcontent-%COMP%]   small[_ngcontent-%COMP%] { display:block; }.brand[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{font-size:15px;letter-spacing:-.2px}.brand[_ngcontent-%COMP%]   small[_ngcontent-%COMP%]{font-size:12px;color:#778078;margin-top:3px}\n    nav[_ngcontent-%COMP%] { display:flex;gap:8px; }.topbar[_ngcontent-%COMP%]   nav[_ngcontent-%COMP%]   a[_ngcontent-%COMP%] { padding:10px 15px;border-radius:24px;text-decoration:none;color:#66716a;font-size:14px;font-weight:600; }.topbar[_ngcontent-%COMP%]   nav[_ngcontent-%COMP%]   a.active[_ngcontent-%COMP%] { background:#e7f0e8;color:#246442; }\n    .status-pill[_ngcontent-%COMP%] { color:#6d786f;font-size:12px;display:flex;align-items:center;gap:8px; }.status-pill[_ngcontent-%COMP%]   i[_ngcontent-%COMP%]{width:7px;height:7px;background:#4d9a69;border-radius:50%;box-shadow:0 0 0 4px #e2f0e5}\n    @media(max-width:760px){.topbar[_ngcontent-%COMP%]{padding:0 18px}.status-pill[_ngcontent-%COMP%]{display:none}.brand[_ngcontent-%COMP%]   strong[_ngcontent-%COMP%]{font-size:13px}}"] }); }
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(AppComponent, [{
        type: Component,
        args: [{ selector: 'rag-root', standalone: true, imports: [RouterOutlet, RouterLink, RouterLinkActive, MatButtonModule, MatIconModule], template: `
    <header class="topbar">
      <a class="brand" routerLink="/chat" aria-label="Trang hỏi đáp">
        <span class="brand-mark"><mat-icon>school</mat-icon></span>
        <span><strong>Quy chế sinh viên</strong><small>Đại học Quy Nhơn</small></span>
      </a>
      <nav aria-label="Điều hướng chính">
        <a routerLink="/chat" routerLinkActive="active">Tra cứu</a>
        <a routerLink="/admin" routerLinkActive="active">Quản trị</a>
        @if (auth.isStudent()) { <a routerLink="/history" routerLinkActive="active">Lịch sử</a><button mat-button type="button" (click)="logout()">Đăng xuất</button> }
        @else if (!auth.isAdmin()) { <a routerLink="/student/login" routerLinkActive="active">Đăng nhập sinh viên</a> }
        @else { <button mat-button type="button" (click)="logout()">Đăng xuất</button> }
      </nav>
      <span class="status-pill"><i></i> Hệ thống tra cứu</span>
    </header>
    <main><router-outlet /></main>
  `, styles: ["\n    :host { display:block; min-height:100vh; }\n    .topbar { height:76px; display:flex; align-items:center; justify-content:space-between; padding:0 max(5vw,32px); border-bottom:1px solid #e8e8e1; background:#fbfbf8; }\n    .brand { display:flex; gap:12px; align-items:center; color:#17291f; text-decoration:none; }\n    .brand-mark { width:42px;height:42px;display:grid;place-items:center;background:#dcecdf;border-radius:14px;color:#226443; }\n    .brand strong,.brand small { display:block; }.brand strong{font-size:15px;letter-spacing:-.2px}.brand small{font-size:12px;color:#778078;margin-top:3px}\n    nav { display:flex;gap:8px; }.topbar nav a { padding:10px 15px;border-radius:24px;text-decoration:none;color:#66716a;font-size:14px;font-weight:600; }.topbar nav a.active { background:#e7f0e8;color:#246442; }\n    .status-pill { color:#6d786f;font-size:12px;display:flex;align-items:center;gap:8px; }.status-pill i{width:7px;height:7px;background:#4d9a69;border-radius:50%;box-shadow:0 0 0 4px #e2f0e5}\n    @media(max-width:760px){.topbar{padding:0 18px}.status-pill{display:none}.brand strong{font-size:13px}}\n  "] }]
    }], null, null); })();
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassDebugInfo(AppComponent, { className: "AppComponent", filePath: "src/app/app.component.ts", lineNumber: 40 }); })();
