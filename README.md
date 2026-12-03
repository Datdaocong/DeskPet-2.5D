<div align="center">

# DeskPet 2.5D

**Linh vật Pixel Art 2.5D chạy nổi trong suốt trên màn hình Windows 11**

[![Tauri v2](https://img.shields.io/badge/Tauri-v2-24C8DB?style=for-the-badge&logo=tauri&logoColor=white)](https://tauri.app/)
[![React 18](https://img.shields.io/badge/React-18-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Rust](https://img.shields.io/badge/Rust-2021-DEA584?style=for-the-badge&logo=rust&logoColor=black)](https://www.rust-lang.org/)
[![Windows 11](https://img.shields.io/badge/Windows-11-0078D4?style=for-the-badge&logo=windows&logoColor=white)](#hướng-dẫn-cài-đặt-chi-tiết-trên-windows-11)
[![Mascots](https://img.shields.io/badge/Mascots-38%20(7%20Themes)-38BDF8?style=for-the-badge)](#bộ-sưu-tập-38-linh-vật)
[![License: MIT](https://img.shields.io/badge/License-MIT-22C55E?style=for-the-badge)](LICENSE)

![DeskPet 2.5D Hero Showcase](docs/images/hero-banner.png)

</div>

---

## Giới thiệu

**DeskPet 2.5D** là ứng dụng mini widget linh vật **Pixel Art 2.5D** chạy nổi Always-on-Top ở góc màn hình **Windows 11**, không khung viền, nền trong suốt hoàn toàn và hỗ trợ **click-through thông minh** xuống các cửa sổ làm việc bên dưới.

Toàn bộ đồ họa pixel, bảng màu, lớp chiều sâu 2.5D và âm thanh 8-bit đều được dựng cục bộ bằng **HTML5 Canvas** và **Web Audio API**, hoạt động 100% offline, nhẹ RAM/CPU khi chạy nền suốt ngày dài lập trình.

---

## Tính năng nổi bật

- **Đồ họa Pixel Art 2.5D nhiều lớp & Offscreen Cache:**
  - Mỗi linh vật được vẽ từ ma trận `32×32` gồm 4 lớp độ sâu: *Bóng đổ nền co giãn theo độ cao*, *Đùn khối chiều sâu 2.5D*, *Thân chính hỗ trợ squash & stretch*, và *Chi tiết parallax + viền sáng cạnh trên (rim light)*.
  - Cache từng frame ra offscreen canvas giúp render mượt chỉ với 1 lệnh `drawImage` mỗi khung hình.
- **Smart Click-Through trên Windows 11:**
  - Vùng nền trong suốt xung quanh linh vật tự động xuyên chuột (`set_ignore_cursor_events`), chỉ bắt tương tác khi con trỏ đi vào vùng hitbox linh vật hoặc hộp điều khiển nổi.
- **Hộp điều khiển nổi kính mờ tối giản (`QuickMenu`):**
  - Tách biệt hoàn toàn về thẩm mỹ với nhân vật pixel bên dưới: bo góc mềm, hiệu ứng kính mờ, icon SVG gọn nhẹ gồm 5 thao tác nhanh: *Mở Kho Linh Vật*, *Thu phóng `- / +`*, *Tương tác ngay*, *Nhân bản*, và *Ẩn / Đóng*.
- **Hành vi điềm tĩnh, không làm phiền (Chu kỳ 5–7 phút):**
  - Khi không có tác động, linh vật giữ nhịp tĩnh tại chỗ ở **10 FPS**, luân phiên 3 hoạt động cố định (*Thư giãn*, *Hoạt động đặc trưng*, *Ngủ nghỉ*) mỗi chu kỳ **5–7 phút** (`300–420s`) — không chạy nhảy lung tung che màn hình.
- **Kéo thả vật lý (`Drag & Throw`):**
  - Cầm chuột trái nhấc bổng linh vật hoặc thả để rơi theo trọng lực và nảy đàn hồi ngay trên mép thanh Taskbar (hỗ trợ đa màn hình).
- **Kho Linh Vật thân thiện & Phóng to/Thu nhỏ toàn diện:**
  - Thu phóng **từng linh vật** từ `0.5x` đến `2.5x` (lăn chuột trên linh vật hoặc chỉnh trực tiếp trong App / QuickMenu).
  - Thu phóng **giao diện Kho Linh Vật** từ `85%` đến `125%` (`Ctrl + +` / `Ctrl + -` / `Ctrl + 0`, `Ctrl + Wheel`, hoặc nút trên thanh tiêu đề).
  - Bật/tắt âm thanh hiệu ứng 8-bit ngay trên thanh tiêu đề của Kho Linh Vật.
- **Multi-Pet, Nhân bản & Tương tác cùng chủ đề:**
  - Cho phép tối đa **3 linh vật** xuất hiện đồng thời trên màn hình (chọn khác loại hoặc nhân bản cùng một linh vật).
  - Khi có **từ 2 linh vật cùng chủ đề trở lên**, chúng tự động quay sang đối đáp hội thoại theo chủ đề và tỏa hiệu ứng hạt riêng (hoặc bấm nút kích hoạt ngay từ Kho Linh Vật / System Tray).

---

## Giao diện Kho Linh Vật (`DeskPet Studio`)

![Kho Linh Vật DeskPet 2.5D](docs/images/studio-preview.png)

---

## Bộ sưu tập 38 Linh vật

| Chủ đề | Số lượng | Danh sách linh vật | Hiệu ứng tương tác nhóm |
| :--- | :---: | :--- | :--- |
| **Nguyên bản** | 3 | `ByteBot`, `KuroNeko`, `EmberSlime` | Tia sáng công nghệ |
| **Động vật** | 5 | `Shiba Inu`, `Gấu Trúc Đỏ`, `Vịt Lá Sen`, `Cáo Tuyết`, `Ếch Mochi` | Tim pixel đáng yêu |
| **Phương tiện** | 5 | `Pixel Coupe`, `Tàu Cao Tốc`, `Xe Tay Ga Mint`, `Đĩa Bay UFO`, `Trực Thăng Mini` | Tia lửa năng lượng |
| **Nghề nghiệp** | 5 | `Đầu Bếp Pixel`, `Phi Hành Gia`, `Bác Sĩ Tận Tâm`, `Lính Cứu Hỏa`, `Pháp Sư Code` | Ngôi sao lấp lánh |
| **Món ăn** | 5 | `Bát Phở Nóng`, `Bánh Mì Giòn`, `Trà Sữa Trân Châu`, `Tô Mì Ramen`, `Sushi Cá Hồi` | Khói ấm bốc lên |
| **Hoạt hình** | 5 | `Mèo Máy Xanh`, `Sóc Điện Vàng`, `Thuyền Trưởng Mũ Rơm`, `Ninja Làng Lá`, `Hiệp Sĩ Chibi` | Ngôi sao tình bạn |
| **Cầu thủ bóng đá** | 5 | `Tiền Đạo Số 10`, `Siêu Sao Số 7`, `Vũ Công Samba`, `Thủ Môn Số 1`, `Chiến Binh Sao Vàng` | Trái bóng sân cỏ |
| **Thể thao** | 5 | `Ngôi Sao Bóng Rổ`, `Cao Thủ Cầu Lông`, `Võ Sĩ Quyền Anh`, `Cậu Bé Trượt Ván`, `Kình Ngư Bơi Lội` | Tia nhiệt huyết |

---

## Thao tác & Phím tắt

| Thao tác | Chức năng |
| :--- | :--- |
| **Giữ chuột trái & kéo** | Nhấc bổng và di chuyển linh vật tới bất kỳ vị trí nào trên màn hình |
| **Click nhanh / Double-click** | Chọc linh vật để xem biểu cảm vui và câu thoại ngắn |
| **Lăn chuột (`Wheel`) trên linh vật** | Phóng to / Thu nhỏ linh vật mượt mà (`0.5x` – `2.5x`) |
| **Chuột phải hoặc rê giữ 0.5s** | Mở/đóng hộp điều khiển nổi (`QuickMenu`) phía trên linh vật |
| **`Ctrl + +` / `Ctrl + -` / `Ctrl + 0`** | Phóng to / Thu nhỏ / Đặt lại `100%` giao diện Kho Linh Vật |
| **System Tray Icon (khay đồng hồ)** | Click trái để Ẩn/Hiện tất cả linh vật; chuột phải mở menu Kho Linh Vật, Tương tác cùng chủ đề, Đặt lại vị trí, Thoát |

---

## Hướng dẫn cài đặt chi tiết trên Windows 11

### 1. Yêu cầu môi trường
Trước khi build từ mã nguồn, đảm bảo máy Windows 11 của bạn đã có:
- **Node.js** `v20+` (khuyến nghị LTS `v22+` hoặc `v24`): kiểm tra bằng `node -v` và `npm -v`.
- **Rust & Cargo** (`stable`): cài qua [rustup.rs](https://rustup.rs/), kiểm tra bằng `rustc -V` và `cargo -V`.
  - Hỗ trợ cả toolchain `x86_64-pc-windows-msvc` (Visual Studio C++ Build Tools) lẫn `x86_64-pc-windows-gnu` (MSYS2 UCRT64 `gcc`/`windres`).
- **Microsoft Edge WebView2 Runtime**: có sẵn mặc định trên Windows 11.

### 2. Tải mã nguồn & Cài đặt thư viện
```powershell
git clone https://github.com/Datdaocong/DeskPet-2.5D.git
cd DeskPet-2.5D
npm install
```

### 3. Chạy ứng dụng ở chế độ phát triển
```powershell
npm run tauri dev
```
Sau vài giây biên dịch lần đầu, linh vật mặc định (`ByteBot`) sẽ xuất hiện ở góc dưới bên phải ngay phía trên thanh Taskbar Windows 11, kèm biểu tượng **DeskPet 2.5D** dưới khay đồng hồ (System Tray).

### 4. Đóng gói file cài đặt Windows (`.exe` / `.msi`)
```powershell
npm run tauri build
```
Bộ cài đặt phát hành sẽ được tạo tại:
- `src-tauri/target/release/bundle/nsis/` (`.exe`)
- `src-tauri/target/release/bundle/msi/` (`.msi`)

### 5. Khắc phục sự cố thường gặp
- **Dùng toolchain Rust GNU (`x86_64-pc-windows-gnu`):** Cần đảm bảo `gcc`, `dlltool`, `windres` (ví dụ từ `C:\msys64\ucrt64\bin`) đã nằm trong `PATH` của Windows.
- **Không thấy biểu tượng trên thanh Taskbar:** DeskPet cố ý bật `skipTaskbar: true` để không chiếm chỗ thanh tác vụ; hãy mở khay **System Tray** (mũi tên `^` góc phải dưới màn hình) để thấy icon DeskPet.

---

## Kiến trúc dự án & Mở rộng linh vật

```mermaid
flowchart LR
  Tray["System Tray & Global Hook"] --> Rust["Tauri v2 Backend (src-tauri/src/lib.rs)"]
  Rust <-->|"IPC Events & Async Windows"| Canvas["PetCanvas (main / pet-1 / pet-2)"]
  Rust <-->|"Roster & Settings Sync"| Studio["ManagerApp (Kho Linh Vật)"]
  Canvas --> Engine["Pixel25DRenderer + PhysicsEngine + PetStateMachine"]
  Engine -->|"Lazy Import theo chủ đề"| Registry["petRegistry.ts (38 Mascots)"]
```

### Thêm linh vật mới
1. Tạo file định nghĩa mới trong `src/pets/themes/` (hoặc `src/pets/`) thỏa mãn interface `PetDefinition` tại `src/pets/types.ts` (có thể dùng helper `PixelGridBuilder` trong `src/pets/pixelBuilder.ts`).
2. Thêm thông tin danh mục vào `PET_CATALOG` và loader chủ đề trong `src/pets/petRegistry.ts`.

---

## Giấy phép

Phát hành theo giấy phép [MIT License](LICENSE).
