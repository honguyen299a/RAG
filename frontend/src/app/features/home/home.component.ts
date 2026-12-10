import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  standalone: true,
  imports: [RouterLink, MatIconModule],
  template: `
    <div class="landing">
      <header>
        <a class="brand" routerLink="/" aria-label="Trang chủ">
          <img class="portal-banner" src="assets/Logo-Portal.png" width="1160" height="130" alt="Trường Đại học Quy Nhơn — Quy Nhon University">
        </a>
      </header>
      <div class="entry-bar"><span>Hỏi đáp quy chế sinh viên</span><a class="login" routerLink="/login">Đăng nhập</a></div>
      <main>
        <section class="hero">
          <div class="copy">
            <p class="eyebrow">ĐỒNG HÀNH CÙNG SINH VIÊN QNU</p>
            <h1>Hiểu rõ quy chế.<br><span>Chủ động học tập.</span></h1>
            <p class="intro">Tìm hiểu quy định của nhà trường bằng những câu hỏi gần gũi. Tra cứu thông tin về học tập, học phí và học bổng, cùng nguồn văn bản để đối chiếu.</p>
            <a routerLink="/chat" class="start">Bắt đầu hỏi đáp <mat-icon>arrow_forward</mat-icon></a>
            <p class="note">Bạn có thể đặt câu hỏi ngay, không cần đăng nhập.</p>
          </div>
          <aside aria-label="Hướng dẫn tra cứu">
            <div class="panel-title"><mat-icon>auto_stories</mat-icon><h2>Từ câu hỏi đến văn bản gốc</h2></div>
            <div class="example"><small>GỢI Ý CÂU HỎI</small><p>“Điều kiện xét học bổng là gì?”</p></div>
            <div class="step"><mat-icon>search</mat-icon><div><h3>Đặt câu hỏi</h3><p>Nêu vấn đề bạn cần biết bằng ngôn ngữ tự nhiên.</p></div></div>
            <div class="step"><mat-icon>forum</mat-icon><div><h3>Nhận câu trả lời</h3><p>Hệ thống tìm nội dung liên quan trong kho quy chế của nhà trường.</p></div></div>
            <div class="step"><mat-icon>open_in_new</mat-icon><div><h3>Đối chiếu nguồn</h3><p>Mở trích dẫn để đọc nội dung trong văn bản gốc.</p></div></div>
          </aside>
        </section>
        <section class="topics" aria-labelledby="topics-heading">
          <p class="eyebrow">THÔNG TIN BẠN CẦN</p>
          <h2 id="topics-heading">Tra cứu theo điều bạn quan tâm</h2>
          <div class="cards">
            <article><mat-icon>school</mat-icon><h3>Học tập & đào tạo</h3><p>Đăng ký học phần, kết quả học tập và quy định trong quá trình học.</p></article>
            <article><mat-icon>payments</mat-icon><h3>Học phí & học bổng</h3><p>Điều kiện, chính sách và quy định hỗ trợ sinh viên trong văn bản hiện có.</p></article>
            <article><mat-icon>verified_user</mat-icon><h3>Công tác sinh viên</h3><p>Đánh giá rèn luyện, quyền lợi và trách nhiệm của sinh viên.</p></article>
          </div>
        </section>
      </main>
      <footer>Thông tin trả lời mang tính tham khảo. Với trường hợp cần xác nhận chính thức, vui lòng liên hệ đơn vị phụ trách của nhà trường.</footer>
    </div>
  `,
  styles: [`
    :host { display: block; min-height: 100vh; background: #f4f8fd; color: #163666; }
    .landing { max-width: 1280px; margin: auto; padding: 24px 48px; }
    header { overflow: hidden; border-radius: 14px 14px 0 0; background: #154486; }
    .entry-bar { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 14px 20px; background: #e5effc; border: 1px solid #d9e5f3; border-radius: 0 0 14px 14px; }
    .entry-bar > span { font-size: 14px; font-weight: 600; }
    a { text-decoration: none; }
    a:focus-visible { outline: 3px solid #087db8; outline-offset: 5px; }
    .brand { display: flex; align-items: center; gap: 14px; color: #163666; }
    .brand .portal-banner { display: block; width: 100%; height: auto; object-fit: contain; }
    .brand strong { display: block; font-size: 18px; line-height: 1.4; }
    .brand small { display: block; color: #64748b; margin-top: 5px; font-size: 13px; }
    .login { border: 1px solid #c7d8ec; border-radius: 10px; padding: 10px 18px; color: #163666; font-size: 14px; font-weight: 600; white-space: nowrap; }
    .login:hover { background: #e5effc; }
    .hero { display: grid; grid-template-columns: 1.2fr 1fr; gap: 64px; align-items: center; padding: 72px 0; }
    .eyebrow { color: #265db1; font-size: 11px; font-weight: 700; letter-spacing: 1.2px; margin: 0 0 16px; }
    h1 { margin: 0 0 24px; font-size: clamp(38px, 4.3vw, 60px); line-height: 1.15; letter-spacing: -1.6px; }
    h1 span { color: #265db1; }
    .intro { color: #52647a; font-size: 17px; line-height: 1.9; margin: 0 0 30px; }
    .start { display: inline-flex; align-items: center; gap: 20px; border-radius: 12px; background: #163666; color: white; padding: 17px 24px; font-size: 16px; font-weight: 650; box-shadow: 0 8px 20px #16366622; }
    .start:hover { background: #265db1; }
    .note { color: #64748b; font-size: 12px; margin: 16px 0 0; }
    aside { background: white; border: 1px solid #d9e5f3; border-radius: 24px; box-shadow: 0 18px 48px #1636660a; padding: 28px; }
    .panel-title { display: flex; align-items: center; gap: 12px; }
    .panel-title mat-icon { color: #265db1; flex-shrink: 0; }
    h2 { margin: 0; font-size: 24px; line-height: 1.4; letter-spacing: -.5px; }
    .panel-title h2 { font-size: 18px; }
    .example { background: #edf5ff; border-radius: 12px; padding: 20px; margin: 24px 0; }
    .example small { font-size: 10px; letter-spacing: 1px; color: #526984; }
    .example p { margin: 8px 0 0; font-size: 18px; line-height: 1.5; font-weight: 600; }
    .step { display: flex; gap: 14px; margin-top: 22px; }
    .step mat-icon { color: #265db1; flex-shrink: 0; margin-top: 2px; }
    h3 { margin: 0 0 7px; font-size: 15px; line-height: 1.5; }
    .step p, article p { margin: 0; color: #64748b; font-size: 13px; line-height: 1.8; }
    .topics { padding: 36px 0; border-top: 1px solid #d9e5f3; }
    .topics .eyebrow { margin-bottom: 8px; }
    .cards { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 20px; margin-top: 24px; }
    article { background: white; border: 1px solid #dfe8f4; padding: 26px; border-radius: 16px; }
    article mat-icon { color: #265db1; margin-bottom: 16px; }
    footer { padding: 24px 0 8px; color: #64748b; font-size: 11px; line-height: 1.8; }
    @media (max-width: 900px) { .hero { gap: 32px; padding: 48px 0; } .landing { padding: 24px; } h1 { font-size: 40px; } }
    @media (max-width: 700px) { .hero, .cards { grid-template-columns: 1fr; } .intro { font-size: 15px; } .brand img { width: 48px; height: 48px; } .brand strong { font-size: 14px; } .brand small { font-size: 11px; } .login { padding: 8px 10px; font-size: 12px; } aside { padding: 24px; } .landing { padding: 20px; } }
  `],
})
export class HomeComponent {}
