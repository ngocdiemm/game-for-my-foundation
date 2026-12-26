# Mochi's PhD

Game học toán và AI trong một ngôi làng nấm màu pastel. 54 bài, mỗi bài có bài giảng, bài tập và một màn chơi. Nội dung game bằng tiếng Anh.

| Module | Nội dung |
| --- | --- |
| 1. Linear Algebra | 8 bài, từ vector đến eigenvector |
| 2. Calculus | 8 bài, từ hàm số đến tích phân |
| 3. Probability and Statistics | 8 bài, từ biến cố đến p-value |
| 4. AI / ML / DL | Algorithms, Machine Learning, Clinical Evaluation, Deep Learning, PhD Research (22 bài) |
| → Diffusion Models | VAE, Diffusion, Score, Guidance |
| → World Models (JEPA) | World model, JEPA, Collapse, Planning |

## Chơi trên máy tính

Mở file `index.html`. Không cần cài gì và không cần mạng.

## Cấu trúc code

```
index.html              khung trang và danh sách script
assets/fonts/           phông chữ
styles/
  theme.css             toàn bộ màu sắc: đổi theme ở đây
  base.css  home.css  play.css  levels.css
src/
  core/                 hàm nền: random, math, format, dom, progress (lưu sao), audio, registry
  art/                  hình vẽ SVG: villagers (nhân vật), scenery (nhà nấm, cây, hoa), scenes (tranh lớn)
  kit/                  đồ nghề cho bài học: markup, problems, plots, level-types
  modules/              nội dung, mỗi bài một file
    curriculum.js       thứ tự module, chương và bài
    linear-algebra/  calculus/  probability-statistics/
    ai/
      algorithms/  machine-learning/  evaluation/  deep-learning/  research/
      diffusion-models/  world-models/
  app/                  các màn hình: home, home-tabs, lesson-view, level-view, results-dialog, router, backup, main
```

Code dùng script thường, không dùng ES modules, vì trình duyệt chặn ES modules khi mở file trực tiếp từ ổ đĩa. Vì vậy thứ tự thẻ `<script>` trong `index.html` là quan trọng.

### Thêm một bài mới

1. Tạo `src/modules/<module>/<id>.js` và gọi `defineLesson({ ... })`. Các trường được mô tả trong `src/core/registry.js`.
2. Thêm `id` vào đúng chương trong `src/modules/curriculum.js`.
3. Thêm một thẻ `<script>` vào `index.html`, trước `curriculum.js`.

Không đổi `id` của bài đã có: số sao được lưu theo `id`.

## Đưa lên GitHub để chơi bằng web

1. Đưa toàn bộ thư mục này lên một repository **Public**. File `index.html` phải nằm ngay ngoài cùng.
2. Vào **Settings**, chọn **Pages**. Ở **Source** chọn **Deploy from a branch**, ở **Branch** chọn `main` và `/ (root)`, bấm **Save**.
3. Đợi tối đa khoảng 10 phút. Địa chỉ game là `https://TEN-GITHUB-CUA-BAN.github.io/TEN-REPOSITORY/`.

Trang GitHub Pages là công khai: ai có đường link đều mở được.

## Giữ số sao

Số sao lưu trong trình duyệt, riêng cho từng địa chỉ web. Để chuyển sang máy khác hoặc link khác:

1. Ở chỗ cũ, kéo xuống cuối trang chính, bấm **Show and copy my code**, cất mã đó lại.
2. Ở chỗ mới, dán mã vào cùng ô đó rồi bấm **Restore from this code**.

Xóa dữ liệu duyệt web sẽ làm mất số sao, nên thỉnh thoảng hãy cất một mã mới.

## Hình vẽ và phông chữ

Các nhân vật và cảnh vật là hình SVG vẽ riêng cho game này. Phông Baloo 2 và Nunito có giấy phép SIL Open Font License, xem các file trong `assets/fonts`.
