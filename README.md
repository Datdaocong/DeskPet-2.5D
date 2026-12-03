# DeskPet 2.5D (V2)

Ứng dụng mini widget linh vật **Pixel Art 2.5D** chạy nổi ở góc màn hình (Always-on-Top, nền trong suốt, không khung viền) trên **Windows 11**, xây dựng bằng **Tauri v2 + React + TypeScript + HTML5 Canvas**.

---

## Tính năng nổi bật (V2)

- **Thanh điều khiển kính mờ tách biệt (`QuickMenu`):** Thiết kế dock kính mờ hiện đại (`backdrop-filter: blur`), icon SVG tối giản, tách biệt rõ với đồ họa pixel của linh vật bên dưới.
- **Kho Linh Vật (`DeskPet Studio`):** Mở cửa sổ quản lý chuyên dụng từ nút lưới trên `QuickMenu` hoặc System Tray để duyệt, lọc theo chủ đề, tìm kiếm, đổi linh vật cho từng ô hoặc nhân bản.
- **38 Linh vật chia theo 7 chủ đề + Bộ gốc:**
  - *Nguyên bản (3):* ByteBot, KuroNeko, EmberSlime
  - *Động vật (5):* Shiba Inu, Gấu Trúc Đỏ, Vịt Lá Sen, Cáo Tuyết, Ếch Mochi
  - *Phương tiện (5):* Pixel Coupe, Tàu Cao Tốc, Xe Tay Ga Mint, Đĩa Bay UFO, Trực Thăng Mini
  - *Nghề nghiệp (5):* Đầu Bếp Pixel, Phi Hành Gia, Bác Sĩ Tận Tâm, Lính Cứu Hỏa, Pháp Sư Code
  - *Món ăn (5):* Bát Phở Nóng, Bánh Mì Giòn, Trà Sữa Trân Châu, Tô Mì Ramen, Sushi Cá Hồi
  - *Hoạt hình (5):* Mèo Máy Xanh, Sóc Điện Vàng, Thuyền Trưởng Mũ Rơm, Ninja Làng Lá, Hiệp Sĩ Chibi
  - *Cầu thủ bóng đá (5):* Tiền Đạo Số 10, Siêu Sao Số 7, Vũ Công Samba, Thủ Môn Số 1, Chiến Binh Sao Vàng
  - *Thể thao (5):* Ngôi Sao Bóng Rổ, Cao Thủ Cầu Lông, Võ Sĩ Quyền Anh, Cậu Bé Trượt Ván, Kình Ngư Bơi Lội
- **Hành vi điềm tĩnh (5–7 phút/chu kỳ):** Khi không có tác động, linh vật không chạy nhảy lung tung mà giữ 3 trạng thái tĩnh cố định (*Thư giãn*, *Hoạt động đặc trưng*, *Ngủ nghỉ*), mỗi hoạt động kéo dài liên tục 5–7 phút ở **14 FPS**.
- **Multi-Pet & Nhân bản (Tối đa 3 linh vật):** Hỗ trợ nhân bản linh vật hiện tại hoặc chọn tối đa 3 linh vật bất kỳ cùng xuất hiện trên màn hình.
- **Tương tác đồng bộ cùng chủ đề:** Khi có từ **2 linh vật cùng chủ đề trở lên** trên màn hình, chúng tự động quay sang đối đáp hội thoại theo chủ đề và tỏa hiệu ứng hạt riêng (hoặc kích hoạt ngay từ Kho Linh Vật / System Tray).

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

## Mở rộng linh vật

1. Tạo file mới trong `src/pets/` hoặc `src/pets/themes/` export `PetDefinition` (`src/pets/types.ts`).
2. Đăng ký vào mảng `PET_REGISTRY` trong `src/pets/petRegistry.ts`.
