import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import * as i0 from "@angular/core";
export class ApiService {
    constructor() {
        this.http = inject(HttpClient);
    }
    chat(question) { return this.http.post(`${environment.apiUrl}/chat`, { question }); }
    chatWithFile(question, file) {
        const form = new FormData();
        form.append('question', question);
        form.append('file', file, file.name);
        return this.http.post(`${environment.apiUrl}/chat/file`, form);
    }
    feedback(answerId, rating) { return this.http.post(`${environment.apiUrl}/feedback`, { answer_id: answerId, rating }); }
    history() { return this.http.get(`${environment.apiUrl}/history`); }
    documents() { return this.http.get(`${environment.apiUrl}/documents`); }
    upload(form) { return this.http.post(`${environment.apiUrl}/documents`, form); }
    updateDocument(id, payload) { return this.http.patch(`${environment.apiUrl}/documents/${id}`, payload); }
    deactivateDocument(id) { return this.http.post(`${environment.apiUrl}/documents/${id}/deactivate`, {}); }
    static { this.ɵfac = function ApiService_Factory(__ngFactoryType__) { return new (__ngFactoryType__ || ApiService)(); }; }
    static { this.ɵprov = /*@__PURE__*/ i0.ɵɵdefineInjectable({ token: ApiService, factory: ApiService.ɵfac, providedIn: 'root' }); }
}
(() => { (typeof ngDevMode === "undefined" || ngDevMode) && i0.ɵsetClassMetadata(ApiService, [{
        type: Injectable,
        args: [{ providedIn: 'root' }]
    }], null, null); })();
