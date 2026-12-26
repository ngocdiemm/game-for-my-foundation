# Mochi's PhD

Game học toán và AI trong một ngôi làng nấm màu pastel. 138 bài trong 23 chương. Mỗi bài gồm các thẻ đọc ngắn, câu hỏi trắc nghiệm sau từng phần, bộ bài tập và một quiz 10 câu. Nội dung game bằng tiếng Anh.

| Module | Chương |
| --- | --- |
| A. Linear Algebra (21 bài) | Vectors and Matrices, Linear Systems, Vector Spaces, Orthogonality, Eigenvalues and SVD |
| B. Calculus (20 bài) | Functions and Limits, Derivatives, Using Derivatives, Integrals and Series, Several Variables |
| C. Probability and Statistics (23 bài) | Probability, Random Variables, Random Processes, Estimation, Testing, Information Theory |
| D. AI / ML / DL (74 bài) | Algorithms, Machine Learning, Clinical Evaluation, Deep Learning, PhD Research, Diffusion Models, World Models (JEPA) |

## Cách học

Đi theo thứ tự: module A → B → C → D. Mỗi bài có mã riêng (B.III.1 là bài 1 của chương III trong module B) và ghi rõ cần học bài nào trước.

1. Đọc từng thẻ, trả lời câu hỏi ngay bên dưới. Game nhớ thẻ đang đọc dở.
2. Làm bộ bài tập từ dễ đến khó. Số trong đề đổi mỗi lần làm lại.
3. Làm quiz 10 câu: đúng 5 câu được 1 sao, 7 câu được 2 sao, 9 câu được 3 sao.
4. Cuối chương có bài kiểm tra 10 câu, cuối module có bài thi 20 câu. Đạt từ 80%.

## Chơi trên máy tính

Mở file `index.html`. Không cần cài gì và không cần mạng.

## Cấu trúc code

```
index.html              khung trang và danh sách script
assets/fonts/           phông chữ
styles/
  theme.css             toàn bộ màu sắc: đổi theme ở đây
  base.css  home.css  play.css
src/
  core/                 hàm nền: random, math, format, dom, progress (lưu sao), audio, registry
  art/                  hình vẽ SVG: villagers (nhân vật), scenery (nhà nấm, cây, hoa), scenes (tranh lớn)
  kit/                  đồ nghề cho bài học: markup, problems, figures (hình minh họa)
  modules/              nội dung, mỗi bài một file
    curriculum.js       thứ tự module, chương và bài (mã bài B.III.1 tự sinh từ đây)
    prerequisites.js    mỗi bài cần học bài nào trước
    linear-algebra/  calculus/  probability-statistics/
    ai/
      algorithms/  machine-learning/  evaluation/  deep-learning/  research/
      diffusion-models/  world-models/
  app/                  các màn hình: home, home-tabs, lesson-view, quiz-view, exam-view, results-dialog, router, backup, main
```

Code dùng script thường, không dùng ES modules, vì trình duyệt chặn ES modules khi mở file trực tiếp từ ổ đĩa. Vì vậy thứ tự thẻ `<script>` trong `index.html` là quan trọng.

### Thêm một bài mới

1. Tạo `src/modules/<module>/<id>.js` và gọi `defineLesson({ ... })`. Các trường được mô tả trong `src/core/registry.js`.
2. Thêm `id` vào đúng chương trong `src/modules/curriculum.js`, và ghi bài cần học trước trong `src/modules/prerequisites.js`.
3. Thêm một thẻ `<script>` vào `index.html`, trước `curriculum.js`.

Không đổi `id` của bài đã có: số sao được lưu theo `id`.

## Đưa lên GitHub để chơi bằng web

1. Đưa toàn bộ thư mục này lên một repository **Public**. File `index.html` phải nằm ngay ngoài cùng.
2. Vào **Settings**, chọn **Pages**. Ở **Source** chọn **Deploy from a branch**, ở **Branch** chọn `main` và `/ (root)`, bấm **Save**.
3. Đợi tối đa khoảng 10 phút. Địa chỉ game là `https://TEN-GITHUB-CUA-BAN.github.io/TEN-REPOSITORY/`.

Mỗi lần cập nhật code, tăng số `?v=` ở mọi link trong `index.html` để trình duyệt tải file mới thay vì dùng file cũ.

Trang GitHub Pages là công khai: ai có đường link đều mở được.

## Giữ số sao

Số sao lưu trong trình duyệt, riêng cho từng địa chỉ web. Để chuyển sang máy khác hoặc link khác:

1. Ở chỗ cũ, kéo xuống cuối trang chính, bấm **Show and copy my code**, cất mã đó lại.
2. Ở chỗ mới, dán mã vào cùng ô đó rồi bấm **Restore from this code**.

Xóa dữ liệu duyệt web sẽ làm mất số sao, nên thỉnh thoảng hãy cất một mã mới.

## Hình vẽ và phông chữ

Các nhân vật và cảnh vật là hình SVG vẽ riêng cho game này. Phông Baloo 2 có giấy phép SIL Open Font License, xem các file trong `assets/fonts`.
