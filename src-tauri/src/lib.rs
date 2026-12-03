use serde::{Deserialize, Serialize};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, State, WebviewWindow};

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct HitRect {
    pub x: f64,
    pub y: f64,
    pub width: f64,
    pub height: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct WorkArea {
    pub left: f64,
    pub top: f64,
    pub right: f64,
    pub bottom: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct DesktopState {
    pub cursor_x: f64,
    pub cursor_y: f64,
    pub left_mouse_down: bool,
    pub win_x: f64,
    pub win_y: f64,
    pub scale_factor: f64,
    pub work_area: WorkArea,
}

pub struct AppState {
    hitboxes: Mutex<Vec<HitRect>>,
    is_dragging: AtomicBool,
    is_visible: AtomicBool,
    last_ignore_cursor: AtomicBool,
}

impl Default for AppState {
    fn default() -> Self {
        Self {
            hitboxes: Mutex::new(Vec::new()),
            is_dragging: AtomicBool::new(false),
            is_visible: AtomicBool::new(true),
            last_ignore_cursor: AtomicBool::new(true),
        }
    }
}

#[cfg(target_os = "windows")]
mod win32 {
    use std::ffi::c_void;

    #[repr(C)]
    #[derive(Clone, Copy, Default)]
    pub struct Point {
        pub x: i32,
        pub y: i32,
    }

    #[repr(C)]
    #[derive(Clone, Copy, Default)]
    pub struct Rect {
        pub left: i32,
        pub top: i32,
        pub right: i32,
        pub bottom: i32,
    }

    #[repr(C)]
    #[derive(Clone, Copy)]
    pub struct MonitorInfo {
        pub cb_size: u32,
        pub rc_monitor: Rect,
        pub rc_work: Rect,
        pub dw_flags: u32,
    }

    impl Default for MonitorInfo {
        fn default() -> Self {
            Self {
                cb_size: std::mem::size_of::<MonitorInfo>() as u32,
                rc_monitor: Rect::default(),
                rc_work: Rect::default(),
                dw_flags: 0,
            }
        }
    }

    const MONITOR_DEFAULTTONEAREST: u32 = 2;
    const VK_LBUTTON: i32 = 0x01;

    #[link(name = "user32")]
    extern "system" {
        fn GetCursorPos(lp_point: *mut Point) -> i32;
        fn GetAsyncKeyState(v_key: i32) -> i16;
        fn MonitorFromRect(lprc: *const Rect, dw_flags: u32) -> *mut c_void;
        fn GetMonitorInfoW(h_monitor: *mut c_void, lpmi: *mut MonitorInfo) -> i32;
    }

    pub fn cursor_pos() -> Option<(i32, i32)> {
        let mut pt = Point::default();
        let ok = unsafe { GetCursorPos(&mut pt) };
        if ok != 0 {
            Some((pt.x, pt.y))
        } else {
            None
        }
    }

    pub fn is_left_button_down() -> bool {
        let state = unsafe { GetAsyncKeyState(VK_LBUTTON) };
        (state as u16 & 0x8000) != 0
    }

    pub fn work_area_for_point(x: i32, y: i32) -> Rect {
        let probe = Rect {
            left: x,
            top: y,
            right: x + 1,
            bottom: y + 1,
        };
        let monitor = unsafe { MonitorFromRect(&probe, MONITOR_DEFAULTTONEAREST) };
        if !monitor.is_null() {
            let mut info = MonitorInfo::default();
            let ok = unsafe { GetMonitorInfoW(monitor, &mut info) };
            if ok != 0 {
                return info.rc_work;
            }
        }
        Rect {
            left: 0,
            top: 0,
            right: 1920,
            bottom: 1032,
        }
    }
}

#[cfg(not(target_os = "windows"))]
mod win32 {
    #[derive(Clone, Copy)]
    pub struct Rect {
        pub left: i32,
        pub top: i32,
        pub right: i32,
        pub bottom: i32,
    }

    pub fn cursor_pos() -> Option<(i32, i32)> {
        None
    }

    pub fn is_left_button_down() -> bool {
        false
    }

    pub fn work_area_for_point(_x: i32, _y: i32) -> Rect {
        Rect {
            left: 0,
            top: 0,
            right: 1920,
            bottom: 1032,
        }
    }
}

#[tauri::command]
fn update_hitboxes(rects: Vec<HitRect>, state: State<'_, Arc<AppState>>) {
    if let Ok(mut guard) = state.hitboxes.lock() {
        *guard = rects;
    }
}

#[tauri::command]
fn set_dragging(
    dragging: bool,
    window: WebviewWindow,
    state: State<'_, Arc<AppState>>,
) -> Result<(), String> {
    state.is_dragging.store(dragging, Ordering::SeqCst);
    if dragging {
        state.last_ignore_cursor.store(false, Ordering::SeqCst);
        window
            .set_ignore_cursor_events(false)
            .map_err(|e| e.to_string())?;
    }
    Ok(())
}

#[tauri::command]
fn get_desktop_state(window: WebviewWindow) -> Result<DesktopState, String> {
    let scale_factor = window.scale_factor().map_err(|e| e.to_string())?;
    let pos = window.outer_position().map_err(|e| e.to_string())?;
    let size = window.outer_size().map_err(|e| e.to_string())?;

    let (cx_phys, cy_phys) = win32::cursor_pos().unwrap_or((pos.x, pos.y));
    let center_x = pos.x + (size.width as i32) / 2;
    let center_y = pos.y + (size.height as i32) / 2;
    let work_phys = win32::work_area_for_point(center_x, center_y);

    Ok(DesktopState {
        cursor_x: (cx_phys as f64) / scale_factor,
        cursor_y: (cy_phys as f64) / scale_factor,
        left_mouse_down: win32::is_left_button_down(),
        win_x: (pos.x as f64) / scale_factor,
        win_y: (pos.y as f64) / scale_factor,
        scale_factor,
        work_area: WorkArea {
            left: (work_phys.left as f64) / scale_factor,
            top: (work_phys.top as f64) / scale_factor,
            right: (work_phys.right as f64) / scale_factor,
            bottom: (work_phys.bottom as f64) / scale_factor,
        },
    })
}

#[tauri::command]
fn set_window_bounds(
    x: f64,
    y: f64,
    width: Option<f64>,
    height: Option<f64>,
    window: WebviewWindow,
) -> Result<(), String> {
    let sf = window.scale_factor().map_err(|e| e.to_string())?;

    if let (Some(w), Some(h)) = (width, height) {
        let pw = (w * sf).round().max(64.0) as u32;
        let ph = (h * sf).round().max(64.0) as u32;
        window
            .set_size(PhysicalSize::new(pw, ph))
            .map_err(|e| e.to_string())?;
    }

    let px = (x * sf).round() as i32;
    let py = (y * sf).round() as i32;
    window
        .set_position(PhysicalPosition::new(px, py))
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
fn hide_to_tray(window: WebviewWindow, state: State<'_, Arc<AppState>>) -> Result<(), String> {
    state.is_visible.store(false, Ordering::SeqCst);
    window.hide().map_err(|e| e.to_string())?;
    let _ = window.emit("tray:visibility", false);
    Ok(())
}

#[tauri::command]
fn quit_app(app: AppHandle) {
    app.exit(0);
}

fn toggle_window_visibility(app: &AppHandle, state: &Arc<AppState>) {
    if let Some(win) = app.get_webview_window("main") {
        let currently_visible = state.is_visible.load(Ordering::SeqCst);
        if currently_visible {
            state.is_visible.store(false, Ordering::SeqCst);
            let _ = win.hide();
            let _ = win.emit("tray:visibility", false);
        } else {
            state.is_visible.store(true, Ordering::SeqCst);
            let _ = win.show();
            let _ = win.set_always_on_top(true);
            let _ = win.emit("tray:visibility", true);
        }
    }
}

fn show_window_if_hidden(app: &AppHandle, state: &Arc<AppState>) {
    if let Some(win) = app.get_webview_window("main") {
        if !state.is_visible.load(Ordering::SeqCst) {
            state.is_visible.store(true, Ordering::SeqCst);
            let _ = win.show();
            let _ = win.set_always_on_top(true);
            let _ = win.emit("tray:visibility", true);
        }
    }
}

fn spawn_click_through_watcher(app_handle: AppHandle, state: Arc<AppState>) {
    thread::spawn(move || loop {
        if !state.is_visible.load(Ordering::SeqCst) {
            thread::sleep(Duration::from_millis(140));
            continue;
        }

        if let Some(win) = app_handle.get_webview_window("main") {
            let is_drag = state.is_dragging.load(Ordering::SeqCst);
            let should_ignore = if is_drag {
                false
            } else if let (Some((cx, cy)), Ok(pos), Ok(sf)) =
                (win32::cursor_pos(), win.outer_position(), win.scale_factor())
            {
                let lx = ((cx - pos.x) as f64) / sf;
                let ly = ((cy - pos.y) as f64) / sf;
                let hit = state
                    .hitboxes
                    .lock()
                    .map(|rects| {
                        rects.iter().any(|r| {
                            lx >= r.x && lx <= r.x + r.width && ly >= r.y && ly <= r.y + r.height
                        })
                    })
                    .unwrap_or(false);
                !hit
            } else {
                true
            };

            let prev = state.last_ignore_cursor.load(Ordering::SeqCst);
            if should_ignore != prev {
                state.last_ignore_cursor.store(should_ignore, Ordering::SeqCst);
                let _ = win.set_ignore_cursor_events(should_ignore);
            }
        }

        thread::sleep(Duration::from_millis(32));
    });
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let state = Arc::new(AppState::default());

    tauri::Builder::default()
        .manage(state.clone())
        .invoke_handler(tauri::generate_handler![
            update_hitboxes,
            set_dragging,
            get_desktop_state,
            set_window_bounds,
            hide_to_tray,
            quit_app
        ])
        .setup(move |app| {
            let win = app
                .get_webview_window("main")
                .expect("main window must exist");

            // Position pet cleanly at bottom-right above Windows 11 taskbar
            let sf = win.scale_factor().unwrap_or(1.0);
            let work = win32::work_area_for_point(100, 100);
            let size = win.outer_size().unwrap_or(PhysicalSize::new(220, 212));
            let margin_right = (36.0 * sf).round() as i32;
            let foot_offset = (12.0 * sf).round() as i32;
            let init_x = (work.right - size.width as i32 - margin_right).max(work.left);
            let init_y = (work.bottom - size.height as i32 + foot_offset).max(work.top);
            let _ = win.set_position(PhysicalPosition::new(init_x, init_y));
            let _ = win.set_ignore_cursor_events(true);

            // Build System Tray Menu
            let toggle_item =
                MenuItem::with_id(app, "toggle", "Hiện / Ẩn Linh vật", true, None::<&str>)?;
            let sep1 = PredefinedMenuItem::separator(app)?;
            let pet_bytebot =
                MenuItem::with_id(app, "pet_bytebot", "1. ByteBot (Robot AI)", true, None::<&str>)?;
            let pet_kuroneko = MenuItem::with_id(
                app,
                "pet_kuroneko",
                "2. KuroNeko (Mèo Tai Nghe)",
                true,
                None::<&str>,
            )?;
            let pet_emberslime = MenuItem::with_id(
                app,
                "pet_emberslime",
                "3. EmberSlime (Slime Lửa)",
                true,
                None::<&str>,
            )?;
            let sep2 = PredefinedMenuItem::separator(app)?;
            let action_item =
                MenuItem::with_id(app, "action", "Nghịch ngợm ngay!", true, None::<&str>)?;
            let reset_item =
                MenuItem::with_id(app, "reset", "Đặt lại vị trí", true, None::<&str>)?;
            let sep3 = PredefinedMenuItem::separator(app)?;
            let quit_item = MenuItem::with_id(app, "quit", "Thoát DeskPet", true, None::<&str>)?;

            let tray_menu = Menu::with_items(
                app,
                &[
                    &toggle_item,
                    &sep1,
                    &pet_bytebot,
                    &pet_kuroneko,
                    &pet_emberslime,
                    &sep2,
                    &action_item,
                    &reset_item,
                    &sep3,
                    &quit_item,
                ],
            )?;

            let state_menu = state.clone();
            let state_tray = state.clone();

            let icon = app
                .default_window_icon()
                .cloned()
                .expect("default window icon must exist");

            TrayIconBuilder::with_id("deskpet-tray")
                .icon(icon)
                .tooltip("DeskPet 2.5D")
                .menu(&tray_menu)
                .show_menu_on_left_click(false)
                .on_menu_event(move |app, event| match event.id.as_ref() {
                    "toggle" => toggle_window_visibility(app, &state_menu),
                    "pet_bytebot" => {
                        show_window_if_hidden(app, &state_menu);
                        let _ = app.emit("tray:switch-pet", "bytebot");
                    }
                    "pet_kuroneko" => {
                        show_window_if_hidden(app, &state_menu);
                        let _ = app.emit("tray:switch-pet", "kuroneko");
                    }
                    "pet_emberslime" => {
                        show_window_if_hidden(app, &state_menu);
                        let _ = app.emit("tray:switch-pet", "emberslime");
                    }
                    "action" => {
                        show_window_if_hidden(app, &state_menu);
                        let _ = app.emit("tray:trigger-action", ());
                    }
                    "reset" => {
                        show_window_if_hidden(app, &state_menu);
                        let _ = app.emit("tray:reset", ());
                    }
                    "quit" => {
                        app.exit(0);
                    }
                    _ => {}
                })
                .on_tray_icon_event(move |tray, event| {
                    if let TrayIconEvent::Click {
                        button: MouseButton::Left,
                        button_state: MouseButtonState::Up,
                        ..
                    } = event
                    {
                        toggle_window_visibility(tray.app_handle(), &state_tray);
                    }
                })
                .build(app)?;

            spawn_click_through_watcher(app.handle().clone(), state.clone());

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running DeskPet 2.5D");
}
