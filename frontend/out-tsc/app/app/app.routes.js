import { ChatComponent } from './features/chat/chat.component';
import { AdminComponent } from './features/admin/admin.component';
import { AdminLoginComponent } from './features/admin/admin-login.component';
import { authGuard } from './core/auth.guard';
import { studentGuard } from './core/auth.guard';
import { StudentLoginComponent } from './features/student/student-login.component';
import { HistoryComponent } from './features/student/history.component';
export const routes = [
    { path: '', pathMatch: 'full', redirectTo: 'chat' },
    { path: 'chat', component: ChatComponent },
    { path: 'admin', component: AdminLoginComponent },
    { path: 'admin/manage', component: AdminComponent, canActivate: [authGuard] },
    { path: 'student/login', component: StudentLoginComponent },
    { path: 'history', component: HistoryComponent, canActivate: [studentGuard] },
    { path: '**', redirectTo: 'chat' },
];
