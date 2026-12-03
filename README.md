# DeskPet 2.5D (V1)

Ứng dụng mini widget linh vật **Pixel Art 2.5D** chạy nổi ở góc màn hình (Always-on-Top, nền trong suốt, không khung viền) trên **Windows 11**, xây dựng bằng **Tauri v2 + React + TypeScript + HTML5 Canvas**.

---

## Tính năng chính (V1)

- **Cửa sổ nổi trong suốt & Smart Click-Through:** Vùng nền xung quanh linh vật cho phép click xuyên qua (`set_ignore_cursor_events`) xuống cửa sổ làm việc bên dưới; chỉ bắt chuột trong vùng hitbox linh vật và thanh `QuickMenu`.
- **Đồ họa Pixel Art 2.5D nhiều lớp:** Render sắc nét (`image-rendering: pixelated`), không phụ thuộc ảnh mạng, gồm 4 lớp độ sâu: bóng đổ nền co giãn theo độ cao, đùn khối chiều sâu 2.5D, thân chính có hiệu ứng *squash & stretch*, chi tiết parallax và viền sáng cạnh trên (*rim light*).
- **Vật lý & Tương tác:**
  - **Drag & Throw:** Cầm chuột trái nhấc bổng linh vật và thả để rơi theo trọng lực, nảy đàn hồi trên mép trên thanh Taskbar (hỗ trợ đa màn hình).
  - **Thu phóng mượt mà (`0.5x` – `2.5x`):** Lăn con lăn chuột trên linh vật hoặc dùng nút `+` / `-` trên `QuickMenu` (giữ cố định vị trí chân).
  - **AI Tự động:** Đi dạo dọc mép màn hình (`Patrol`), thở/chớp mắt/ngồi gõ phím (`Idle`), ngủ gật hiện `Zzz` (`Sleep`), nhảy trêu chọc kèm bong bóng thoại pixel và âm thanh 8-bit tổng hợp cục bộ qua Web Audio API.
- **Tối ưu hiệu năng chạy nền:** Giới hạn **30 FPS** khi tương tác/di chuyển, giảm xuống **14 FPS** khi đứng yên/ngủ và **0 FPS** khi thu gọn vào **System Tray**.

## 3 Linh vật mẫu (V1)

1. **ByteBot** — Robot AI lập trình viên xám bạc & màn hình LED cyan, ăng-ten nhấp nháy, động cơ phản lực mini.
2. **KuroNeko** — Mèo đen than chì đeo tai nghe neon, đuôi vẫy sin-wave 2.5D, biết cuộn tròn ngủ và tự nhảy vồ con trỏ chuột khi chuột đứng yên gần nó ≥ 5 giây.
3. **EmberSlime** — Khối thạch cam hổ phách bán trong suốt có lõi lửa trễ đàn hồi bên trong, co giãn cực dẻo khi nhảy và bắn hạt tàn lửa pixel.

---

## Cài đặt & Chạy

```powershell
# Cài đặt dependencies
npm install

# Chạy ở chế độ phát triển
npm run tauri dev

# Build gói phát hành Windows
npm run tauri build
```

## Mở rộng linh vật (V2+)

Kiến trúc sử dụng **Registry Pattern** tách biệt Engine khỏi dữ liệu linh vật:
1. Tạo file mới trong `src/pets/` (ví dụ `src/pets/myPet.ts`) export object thỏa mãn `PetDefinition` (`src/pets/types.ts`).
2. Đăng ký vào mảng `PET_REGISTRY` trong `src/pets/petRegistry.ts`.
