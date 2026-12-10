import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { ChatComponent } from './features/chat/chat.component';
import { AdminComponent } from './features/admin/admin.component';
import { authGuard } from './core/auth.guard';
import { studentGuard } from './core/auth.guard';
import { StudentLoginComponent } from './features/student/student-login.component';
import { HistoryComponent } from './features/student/history.component';
import { StudentRegisterComponent } from './features/student/student-register.component';
import { StudentFilesComponent } from './features/student/student-files.component';

export const routes: Routes = [
  { path: '', pathMatch: 'full', component: HomeComponent },
  { path: 'chat', component: ChatComponent },
  { path: 'admin', pathMatch: 'full', redirectTo: 'admin/manage' },
  { path: 'admin/manage', component: AdminComponent, canActivate: [authGuard] },
  { path: 'admin/upload', component: AdminComponent, data: { uploadPage: true }, canActivate: [authGuard] },
  { path: 'login', component: StudentLoginComponent },
  { path: 'student/login', pathMatch: 'full', redirectTo: 'login' },
  { path: 'student/register', component: StudentRegisterComponent },
  { path: 'history', component: HistoryComponent, canActivate: [studentGuard] },
  { path: 'my-documents', component: StudentFilesComponent, canActivate: [studentGuard] },
  { path: '**', redirectTo: 'chat' },
];
