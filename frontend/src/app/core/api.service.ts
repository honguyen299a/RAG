import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';

export interface Citation { chunk_id: string; document_id: string; document_name: string | null; page_number: number | null; section: string | null; clause: string | null; rank: number; score: number; }
export interface ChatAnswer { found: boolean; answer: string; citations: Citation[]; answer_id: string; history_id: string | null; conversation_id: string | null; }
export interface DocumentItem { created_at: string | null; uploaded_by: string | null; document_id: string; title: string; type: string; version: string | null; issue_date: string | null; effective_from: string | null; effective_to: string | null; effective_status: string; processing_status: string; issuing_authority: string | null; }
export interface HistoryItem { history_id: string; answer_id: string; question: string; answer: string; created_at: string; conversation_id: string | null; }
export interface ConversationSummary { conversation_id: string; title: string; updated_at: string; turn_count: number; pinned: boolean; }
export interface StudentFile { file_id: string; name: string; size: number; created_at: string; }
export interface ConversationTurn extends HistoryItem { result: ChatAnswer; source_kind: string; }

export interface ReferenceDocument { document_id: string; title: string; type: string; version: string | null; effective_from: string | null; effective_to: string | null; }

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  referenceDocuments(): Observable<ReferenceDocument[]> { return this.http.get<ReferenceDocument[]>(`${environment.apiUrl}/reference-documents`); }
  referenceUrl(id: string, page: number | null = null): string {
    return `${environment.apiUrl}/reference-documents/${encodeURIComponent(id)}/content` + (page ? `#page=${page}` : '');
  }
  chat(question: string, conversationId: string | null = null): Observable<ChatAnswer> {
    return this.http.post<ChatAnswer>(`${environment.apiUrl}/chat`, { question, conversation_id: conversationId });
  }
  chatWithFile(question: string, file: File, conversationId: string | null = null): Observable<ChatAnswer> {
    const form = new FormData();
    form.append('question', question);
    form.append('file', file, file.name);
    if (conversationId) form.append('conversation_id', conversationId);
    return this.http.post<ChatAnswer>(`${environment.apiUrl}/chat/file`, form);
  }
  feedback(answerId: string, rating: number): Observable<unknown> { return this.http.post(`${environment.apiUrl}/feedback`, { answer_id: answerId, rating }); }
  history(): Observable<HistoryItem[]> { return this.http.get<HistoryItem[]>(`${environment.apiUrl}/history`); }
  conversations(): Observable<ConversationSummary[]> { return this.http.get<ConversationSummary[]>(`${environment.apiUrl}/history/conversations`); }
  pinConversation(id: string, pinned: boolean): Observable<unknown> { return this.http.put(`${environment.apiUrl}/history/conversations/${encodeURIComponent(id)}/pin`, { pinned }); }
  deleteConversation(id: string): Observable<void> { return this.http.delete<void>(`${environment.apiUrl}/history/conversations/${encodeURIComponent(id)}`); }
  studentFiles(): Observable<StudentFile[]> { return this.http.get<StudentFile[]>(`${environment.apiUrl}/student-files`); }
  uploadStudentFile(file: File): Observable<StudentFile> { const form = new FormData(); form.append('file', file); return this.http.post<StudentFile>(`${environment.apiUrl}/student-files`, form); }
  studentFileContent(id: string): Observable<Blob> { return this.http.get(`${environment.apiUrl}/student-files/${encodeURIComponent(id)}/content`, { responseType: 'blob' }); }
  deleteStudentFile(id: string): Observable<void> { return this.http.delete<void>(`${environment.apiUrl}/student-files/${encodeURIComponent(id)}`); }
  conversation(id: string): Observable<ConversationTurn[]> {
    return this.http.get<ConversationTurn[]>(`${environment.apiUrl}/history/conversations/${encodeURIComponent(id)}`);
  }
  documents(): Observable<DocumentItem[]> { return this.http.get<DocumentItem[]>(`${environment.apiUrl}/documents`); }
  upload(form: FormData): Observable<{ document_id: string; processing_status: string }> { return this.http.post<{ document_id: string; processing_status: string }>(`${environment.apiUrl}/documents`, form); }
  updateDocument(id: string, payload: Partial<DocumentItem>): Observable<DocumentItem> { return this.http.patch<DocumentItem>(`${environment.apiUrl}/documents/${id}`, payload); }
  deactivateDocument(id: string): Observable<DocumentItem> { return this.http.post<DocumentItem>(`${environment.apiUrl}/documents/${id}/deactivate`, {}); }
}
