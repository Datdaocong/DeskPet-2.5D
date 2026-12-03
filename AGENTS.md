# AGENTS.md — Quy tắc Kỹ thuật & Kiến trúc Dự án DeskPet 2.5D

Tài liệu này quy định các ràng buộc kỹ thuật bắt buộc cho AI Coding Agent khi khởi tạo, phát triển và mở rộng dự án **DeskPet 2.5D** trên Windows 11.

---

## 1. Tech Stack & Ràng buộc Tauri v2 (Windows 11)

- **Phiên bản bắt buộc:** Tauri v2 (`@tauri-apps/api` v2, `tauri` crate v2), React 18+, TypeScript, Vite. **TUYỆT ĐỐI KHÔNG** dùng cú pháp API của Tauri v1 (`@tauri-apps/api/window` kiểu cũ).
- **Cấu hình cửa sổ (`src-tauri/tauri.conf.json`):**
  - `transparent: true`
  - `decorations: false`
  - `alwaysOnTop: true`
  - `skipTaskbar: true`
  - `shadow: false` *(Bắt buộc `false` trên Windows 11 để tránh hiện tượng viền bóng mờ màu đen quanh vùng trong suốt).*
- **Phân quyền Capabilities (`src-tauri/capabilities/default.json`):**
  - Bắt buộc khai báo đầy đủ các quyền điều khiển cửa sổ cần thiết, tối thiểu gồm:
    - `core:default`
    - `core:window:allow-set-ignore-cursor-events`
    - `core:window:allow-start-dragging`
    - `core:window:allow-set-size`
    - `core:window:allow-set-position`
    - `core:window:allow-outer-position`
    - `core:window:allow-outer-size`
    - `core:window:allow-hide`
    - `core:window:allow-show`
- **Cơ chế Click-Through thông minh:**
  - Mặc định gọi `setIgnoreCursorEvents(true)` cho vùng nền trong suốt của cửa sổ.
  - Theo dõi vị trí chuột (hoặc dùng vùng hitbox DOM/Canvas): chỉ chuyển `setIgnoreCursorEvents(false)` khi con trỏ nằm trong vùng bao quanh linh vật (cộng thêm padding ~12px) hoặc khi menu điều khiển đang mở.
  - Khi kéo thả (`onMouseDown` trên linh vật), cho phép di chuyển cửa sổ mượt mà trên toàn bộ không gian màn hình Windows (hỗ trợ cả đa màn hình nếu có).

---

## 2. Chuẩn Đồ họa Pixel Art 2.5D (HTML5 Canvas)

- **Sắc nét tuyệt đối (Crisp Pixel Rendering):**
  - CSS cho thẻ `<canvas>`: `image-rendering: pixelated; image-rendering: crisp-edges;`.
  - JavaScript Context: luôn đặt `ctx.imageSmoothingEnabled = false;` mỗi khi resize hoặc khởi tạo canvas.
  - Mọi tọa độ vẽ pixel cơ sở phải làm tròn về số nguyên (`Math.round`) để tránh nhòe sub-pixel.
- **Kỹ thuật tạo khối 2.5D (Layered Depth Rendering):**
  - Không vẽ hình vector trơn tru kiểu phẳng. Linh vật được cấu tạo từ ma trận pixel (lưới chuẩn `32x32` hoặc `40x40`) chia thành nhiều lớp độ sâu (`Z-layers`):
    1. **Layer 0 (Ground Shadow):** Bóng đổ hình elip pixel bán trong suốt dưới chân linh vật; bóng tự thu nhỏ/mờ dần khi linh vật nhảy lên cao hoặc bị nhấc bổng.
    2. **Layer 1 (Back/Depth Extrusion):** Lớp tạo độ dày khối 2.5D (dịch chuyển offset nhẹ theo hướng nhìn và góc nghiêng isometric, màu tối hơn màu chính 20–30%).
    3. **Layer 2 (Main Body & Core):** Thân chính của linh vật, hỗ trợ biến dạng `scaleX` / `scaleY` (squash & stretch) từ tâm đáy (bottom-center pivot).
    4. **Layer 3 (Front Details & Rim Light):** Mặt, mắt, phụ kiện (tai nghe, màn hình LED, hạt lửa) và viền sáng cạnh trên (highlight) để tạo cảm giác nổi khối 3D giả lập.
- **Không phụ thuộc tài nguyên mạng:** Toàn bộ dữ liệu pixel, bảng màu (palette) và âm thanh (nếu có dùng Web Audio API tổng hợp tiếng bíp 8-bit nhẹ) phải nằm cục bộ trong source code, hoạt động 100% offline.

---

## 3. Tối ưu Hiệu năng & Tài nguyên Hệ thống

Vì ứng dụng chạy nền liên tục trong lúc người dùng lập trình hoặc chạy AI Agent nặng:
- **Giới hạn FPS thông minh:**
  - Trạng thái tương tác / di chuyển / kéo thả: tối đa **30 FPS**.
  - Trạng thái đứng yên / ngủ (`idle` / `sleep`): giảm xuống **12–15 FPS** để giảm tải CPU/GPU xuống mức gần như 0%.
  - Tuyệt đối không chạy vòng lặp `requestAnimationFrame` ở tốc độ 60–144Hz không kiểm soát.
- **Quản lý bộ nhớ:** Không cấp phát mảng/object mới liên tục bên trong vòng lặp `render()`. Tái sử dụng buffer và object tọa độ.

---

## 4. Kiến trúc Mở rộng Linh vật (Plugin/Registry Pattern)

Mọi linh vật phải tuân thủ cấu trúc thư mục và interface thống nhất để việc thêm linh vật ở V2+ không làm ảnh hưởng đến lõi ứng dụng:

```text
src/
├── engine/
│   ├── Pixel25DRenderer.ts   # Bộ vẽ pixel đa lớp 2.5D + hiệu ứng squash/stretch
│   ├── PhysicsEngine.ts      # Trọng lực, nảy, kéo thả, va chạm cạnh màn hình
│   └── PetStateMachine.ts    # Máy trạng thái hành vi tự động (Idle, Patrol, Grabbed, Sleep, React)
├── pets/
│   ├── types.ts              # Interface PetDefinition, AnimationFrame, LayerData
│   ├── petRegistry.ts        # Danh sách đăng ký tập trung tất cả linh vật
│   ├── byteBot.ts            # Linh vật 1: Robot AI
│   ├── kuroNeko.ts           # Linh vật 2: Mèo đen tai nghe
│   └── emberSlime.ts         # Linh vật 3: Slime lửa lập phương
└── components/
    ├── PetCanvas.tsx         # Vùng hiển thị chính + xử lý hitbox click-through
    └── QuickMenu.tsx         # Menu pixel tối giản khi chuột phải / hover
```

- **Quy tắc thêm linh vật mới (V2+):** Chỉ cần tạo file mới trong `src/pets/`, export object thỏa mãn `PetDefinition`, và thêm vào mảng trong `src/pets/petRegistry.ts`. UI và Engine tự động nhận diện linh vật mới.

---

## 5. Quy tắc Làm việc & Kiểm thử của Agent

1. **Tiết kiệm Token khi đọc/sửa file:** Khi chỉnh sửa một linh vật cụ thể trong `src/pets/`, chỉ đọc và sửa đúng file của linh vật đó, không nạp toàn bộ ma trận pixel của các linh vật khác vào ngữ cảnh nếu không cần thiết.
2. **Xác minh sau mỗi giai đoạn:**
   - Chạy `npm run build` để kiểm tra lỗi TypeScript/Vite.
   - Chạy `cargo check` trong `src-tauri/` để đảm bảo code Rust và cấu hình Tauri v2 biên dịch sạch sẽ.
3. **Giữ UI tối giản:** Bong bóng thoại pixel và menu điều khiển phải tự động ẩn sau 2.5–3 giây để không bao giờ che khuất màn hình làm việc của người dùng.