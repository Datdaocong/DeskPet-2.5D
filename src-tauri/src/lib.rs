use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::sync::atomic::{AtomicBool, AtomicU64, Ordering};
use std::sync::{Arc, Mutex};
use std::thread;
use std::time::Duration;
use tauri::menu::{Menu, MenuItem, PredefinedMenuItem};
use tauri::tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent};
use tauri::{
    AppHandle, Emitter, Manager, PhysicalPosition, PhysicalSize, RunEvent, State, WebviewUrl,
    WebviewWindow, WebviewWindowBuilder,
};

const MAX_PETS: usize = 3;
const SLOT_IDS: [&str; MAX_PETS] = ["main", "pet-1", "pet-2"];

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

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct PetSlotState {
    pub slot_id: String,
    pub pet_id: String,
    pub theme_id: String,
    pub center_x: f64,
    pub foot_y: f64,
    pub scale: f64,
    pub visible: bool,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct SlotScalePayload {
    pub slot_id: String,
    pub scale: f64,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
#[serde(rename_all = "camelCase")]
pub struct ThemeInteractPayload {
    pub source_slot: String,
    pub target_slot: String,
    pub theme_id: String,
    pub line_a: String,
    pub line_b: String,
    pub particle_style: String,
    pub particle_colors: Vec<String>,
}

#[derive(Debug, Clone)]
struct WindowClickState {
    hitboxes: Vec<HitRect>,
    is_dragging: bool,
    is_visible: bool,
    last_ignore_cursor: bool,
    win_x_phys: i32,
    win_y_phys: i32,
    scale_factor: f64,
}

impl Default for WindowClickState {
    fn default() -> Self {
        Self {
            hitboxes: Vec::new(),
            is_dragging: false,
            is_visible: true,
            last_ignore_cursor: true,
            win_x_phys: 0,
            win_y_phys: 0,
            scale_factor: 1.0,
        }
    }
}

pub struct AppState {
    click_states: Mutex<HashMap<String, WindowClickState>>,
    roster: Mutex<Vec<PetSlotState>>,
    state_version: AtomicU64,
    is_spawning: AtomicBool,
    allow_exit: AtomicBool,
}

impl Default for AppState {
    fn default() -> Self {
        let mut click_states = HashMap::new();
        click_states.insert("main".to_string(), WindowClickState::default());

        let initial_roster = vec![PetSlotState {
            slot_id: "main".to_string(),
            pet_id: "bytebot".to_string(),
            theme_id: "classic".to_string(),
            center_x: 1000.0,
            foot_y: 900.0,
            scale: 1.0,
            visible: true,
        }];

        Self {
            click_states: Mutex::new(click_states),
            roster: Mutex::new(initial_roster),
            state_version: AtomicU64::new(1),
            is_spawning: AtomicBool::new(false),
            allow_exit: AtomicBool::new(false),
        }
    }
}

impl AppState {
    #[inline]
    fn bump_version(&self) {
        self.state_version.fetch_add(1, Ordering::Relaxed);
    }
}

struct SpawnGuard<'a>(&'a AtomicBool);
impl<'a> Drop for SpawnGuard<'a> {
    fn drop(&mut self) {
        self.0.store(false, Ordering::SeqCst);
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

fn emit_roster_updated(app: &AppHandle, state: &Arc<AppState>) {
    if let Ok(guard) = state.roster.lock() {
        let _ = app.emit("roster:updated", guard.clone());
    }
}

fn sync_window_pos_cache(state: &Arc<AppState>, label: &str, px: i32, py: i32, sf: f64) {
    if let Ok(mut map) = state.click_states.lock() {
        let entry = map.entry(label.to_string()).or_default();
        entry.win_x_phys = px;
        entry.win_y_phys = py;
        entry.scale_factor = sf;
    }
    state.bump_version();
}

fn position_pet_window_corner(win: &WebviewWindow, offset_idx: usize, state: &Arc<AppState>) {
    let sf = win.scale_factor().unwrap_or(1.0);
    let work = win32::work_area_for_point(100, 100);
    let size = win.outer_size().unwrap_or(PhysicalSize::new(264, 212));
    let margin_right = ((36.0 + (offset_idx as f64) * 145.0) * sf).round() as i32;
    let foot_offset = (12.0 * sf).round() as i32;
    let init_x = (work.right - size.width as i32 - margin_right).max(work.left);
    let init_y = (work.bottom - size.height as i32 + foot_offset).max(work.top);
    let _ = win.set_position(PhysicalPosition::new(init_x, init_y));
    sync_window_pos_cache(state, win.label(), init_x, init_y, sf);
}

fn ensure_pet_window(
    app: &AppHandle,
    state: &Arc<AppState>,
    slot_id: &str,
    offset_idx: usize,
) -> Result<WebviewWindow, String> {
    if let Some(existing) = app.get_webview_window(slot_id) {
        let _ = existing.show();
        let _ = existing.set_always_on_top(true);
        if let Ok(mut map) = state.click_states.lock() {
            let entry = map.entry(slot_id.to_string()).or_default();
            entry.is_visible = true;
        }
        state.bump_version();
        return Ok(existing);
    }

    let url = format!("index.html?view=pet&slot={slot_id}");
    let win = WebviewWindowBuilder::new(app, slot_id, WebviewUrl::App(url.into()))
        .title("DeskPet 2.5D")
        .inner_size(264.0, 212.0)
        .resizable(false)
        .transparent(true)
        .decorations(false)
        .always_on_top(true)
        .skip_taskbar(true)
        .shadow(false)
        .focused(false)
        .build()
        .map_err(|e| e.to_string())?;

    if let Ok(mut map) = state.click_states.lock() {
        map.insert(slot_id.to_string(), WindowClickState::default());
    }
    position_pet_window_corner(&win, offset_idx, state);
    let _ = win.set_ignore_cursor_events(true);

    Ok(win)
}

fn open_manager_window_internal(app: &AppHandle) -> Result<(), String> {
    if let Some(win) = app.get_webview_window("manager") {
        let _ = win.show();
        let _ = win.unminimize();
        let _ = win.set_focus();
        return Ok(());
    }

    WebviewWindowBuilder::new(app, "manager", WebviewUrl::App("index.html?view=manager".into()))
        .title("DeskPet 2.5D — Kho Linh Vật")
        .inner_size(920.0, 650.0)
        .min_inner_size(720.0, 520.0)
        .resizable(true)
        .transparent(false)
        .decorations(true)
        .center()
        .build()
        .map_err(|e| e.to_string())?;

    Ok(())
}

#[tauri::command]
fn update_hitboxes(
    rects: Vec<HitRect>,
    window: WebviewWindow,
    state: State<'_, Arc<AppState>>,
) {
    let label = window.label().to_string();
    if let Ok(mut map) = state.click_states.lock() {
        let entry = map.entry(label).or_default();
        entry.hitboxes = rects;
    }
    state.bump_version();
}

#[tauri::command]
fn set_dragging(
    dragging: bool,
    window: WebviewWindow,
    state: State<'_, Arc<AppState>>,
) -> Result<(), String> {
    let label = window.label().to_string();
    if let Ok(mut map) = state.click_states.lock() {
        let entry = map.entry(label).or_default();
        entry.is_dragging = dragging;
        if dragging {
            entry.last_ignore_cursor = false;
        }
    }
    state.bump_version();
    if dragging {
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
    state: State<'_, Arc<AppState>>,
) -> Result<(), String> {
    let sf = window.scale_factor().map_err(|e| e.to_string())?;
    let px = (x * sf).round() as i32;
    let py = (y * sf).round() as i32;
    let has_resize = width.is_some() && height.is_some();

    if !has_resize {
        if let Ok(map) = state.click_states.lock() {
            if let Some(entry) = map.get(window.label()) {
                if entry.win_x_phys == px
                    && entry.win_y_phys == py
                    && (entry.scale_factor - sf).abs() < 0.001
                {
                    return Ok(());
                }
            }
        }
    }

    if let (Some(w), Some(h)) = (width, height) {
        let pw = (w * sf).round().max(64.0) as u32;
        let ph = (h * sf).round().max(64.0) as u32;
        window
            .set_size(PhysicalSize::new(pw, ph))
            .map_err(|e| e.to_string())?;
    }

    window
        .set_position(PhysicalPosition::new(px, py))
        .map_err(|e| e.to_string())?;

    sync_window_pos_cache(&state, window.label(), px, py, sf);
    Ok(())
}

#[tauri::command]
fn get_roster(state: State<'_, Arc<AppState>>) -> Vec<PetSlotState> {
    state.roster.lock().map(|g| g.clone()).unwrap_or_default()
}

#[tauri::command]
async fn set_slot_pet(
    slot_id: String,
    pet_id: String,
    theme_id: String,
    app: AppHandle,
    state: State<'_, Arc<AppState>>,
) -> Result<Vec<PetSlotState>, String> {
    let updated = {
        let mut guard = state.roster.lock().map_err(|e| e.to_string())?;
        if let Some(slot) = guard.iter_mut().find(|s| s.slot_id == slot_id) {
            slot.pet_id = pet_id;
            slot.theme_id = theme_id;
            slot.visible = true;
        }
        guard.clone()
    };

    show_all_pets(&app, &state);
    emit_roster_updated(&app, &state);
    Ok(updated)
}

#[tauri::command]
async fn add_or_clone_pet(
    pet_id: String,
    theme_id: String,
    app: AppHandle,
    state: State<'_, Arc<AppState>>,
) -> Result<Vec<PetSlotState>, String> {
    if state
        .is_spawning
        .compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst)
        .is_err()
    {
        return Err("Đang tạo linh vật, vui lòng đợi...".to_string());
    }
    let _spawn_guard = SpawnGuard(&state.is_spawning);

    let next_slot_id: Option<(String, usize)>;
    {
        let guard = state.roster.lock().map_err(|e| e.to_string())?;
        if guard.len() >= MAX_PETS {
            return Err("Đã đạt tối đa 3 linh vật trên màn hình.".to_string());
        }
        let available = SLOT_IDS
            .iter()
            .find(|candidate| !guard.iter().any(|s| s.slot_id == **candidate))
            .map(|s| s.to_string());
        next_slot_id = available.map(|id| (id, guard.len()));
    }

    let (slot_id, offset_idx) = next_slot_id.ok_or_else(|| "Không còn ô trống.".to_string())?;

    {
        let mut guard = state.roster.lock().map_err(|e| e.to_string())?;
        guard.push(PetSlotState {
            slot_id: slot_id.clone(),
            pet_id,
            theme_id,
            center_x: 900.0 - (offset_idx as f64) * 145.0,
            foot_y: 900.0,
            scale: 1.0,
            visible: true,
        });
    }

    if let Err(err) = ensure_pet_window(&app, &state, &slot_id, offset_idx) {
        if let Ok(mut guard) = state.roster.lock() {
            guard.retain(|s| s.slot_id != slot_id);
        }
        return Err(err);
    }

    show_all_pets(&app, &state);
    emit_roster_updated(&app, &state);

    Ok(state.roster.lock().map(|g| g.clone()).unwrap_or_default())
}

#[tauri::command]
async fn remove_pet_slot(
    slot_id: String,
    app: AppHandle,
    state: State<'_, Arc<AppState>>,
) -> Result<Vec<PetSlotState>, String> {
    let mut window_to_close: Option<String> = None;

    {
        let mut guard = state.roster.lock().map_err(|e| e.to_string())?;
        if guard.len() <= 1 {
            return Err("Cần giữ lại ít nhất 1 linh vật (hoặc dùng nút ẩn vào System Tray).".to_string());
        }

        if slot_id == "main" {
            if let Some(last_slot) = guard.pop() {
                if let Some(main_slot) = guard.iter_mut().find(|s| s.slot_id == "main") {
                    main_slot.pet_id = last_slot.pet_id;
                    main_slot.theme_id = last_slot.theme_id;
                }
                window_to_close = Some(last_slot.slot_id);
            }
        } else if let Some(pos) = guard.iter().position(|s| s.slot_id == slot_id) {
            guard.remove(pos);
            window_to_close = Some(slot_id);
        }
    }

    if let Some(close_label) = window_to_close {
        if let Ok(mut map) = state.click_states.lock() {
            map.remove(&close_label);
        }
        state.bump_version();
        if let Some(win) = app.get_webview_window(&close_label) {
            let _ = win.close();
        }
    }

    emit_roster_updated(&app, &state);
    Ok(state.roster.lock().map(|g| g.clone()).unwrap_or_default())
}

#[tauri::command]
async fn set_slot_scale(
    slot_id: String,
    scale: f64,
    app: AppHandle,
    state: State<'_, Arc<AppState>>,
) -> Result<Vec<PetSlotState>, String> {
    let clamped = (scale.clamp(0.5, 2.5) * 100.0).round() / 100.0;
    let updated = {
        let mut guard = state.roster.lock().map_err(|e| e.to_string())?;
        if let Some(slot) = guard.iter_mut().find(|s| s.slot_id == slot_id) {
            slot.scale = clamped;
        }
        guard.clone()
    };

    let _ = app.emit(
        "pet:set-scale",
        SlotScalePayload {
            slot_id,
            scale: clamped,
        },
    );
    emit_roster_updated(&app, &state);
    Ok(updated)
}

#[tauri::command]
fn set_global_mute(muted: bool, app: AppHandle) -> Result<(), String> {
    app.emit("settings:mute", muted).map_err(|e| e.to_string())
}

#[tauri::command]
async fn open_manager_window(app: AppHandle) -> Result<(), String> {
    open_manager_window_internal(&app)
}

#[tauri::command]
fn report_pet_position(
    slot_id: String,
    center_x: f64,
    foot_y: f64,
    state: State<'_, Arc<AppState>>,
) {
    if let Ok(mut guard) = state.roster.lock() {
        if let Some(slot) = guard.iter_mut().find(|s| s.slot_id == slot_id) {
            slot.center_x = center_x;
            slot.foot_y = foot_y;
        }
    }
}

#[tauri::command]
fn trigger_theme_interaction(
    source_slot: String,
    target_slot: String,
    theme_id: String,
    line_a: String,
    line_b: String,
    particle_style: String,
    particle_colors: Vec<String>,
    app: AppHandle,
) -> Result<(), String> {
    app.emit(
        "pet:theme-interact",
        ThemeInteractPayload {
            source_slot,
            target_slot,
            theme_id,
            line_a,
            line_b,
            particle_style,
            particle_colors,
        },
    )
    .map_err(|e| e.to_string())
}

#[tauri::command]
async fn hide_to_tray(app: AppHandle, state: State<'_, Arc<AppState>>) -> Result<(), String> {
    hide_all_pets(&app, &state);
    Ok(())
}

#[tauri::command]
fn quit_app(app: AppHandle, state: State<'_, Arc<AppState>>) {
    state.allow_exit.store(true, Ordering::SeqCst);
    app.exit(0);
}

fn hide_all_pets(app: &AppHandle, state: &Arc<AppState>) {
    let slot_ids: Vec<String> = state
        .roster
        .lock()
        .map(|mut g| {
            g.iter_mut().for_each(|s| s.visible = false);
            g.iter().map(|s| s.slot_id.clone()).collect()
        })
        .unwrap_or_default();

    if let Ok(mut map) = state.click_states.lock() {
        for id in &slot_ids {
            if let Some(entry) = map.get_mut(id) {
                entry.is_visible = false;
            }
        }
    }
    state.bump_version();

    for id in &slot_ids {
        if let Some(win) = app.get_webview_window(id) {
            let _ = win.hide();
        }
    }

    let _ = app.emit("tray:visibility", false);
    emit_roster_updated(app, state);
}

fn show_all_pets(app: &AppHandle, state: &Arc<AppState>) {
    let slot_ids: Vec<String> = state
        .roster
        .lock()
        .map(|mut g| {
            g.iter_mut().for_each(|s| s.visible = true);
            g.iter().map(|s| s.slot_id.clone()).collect()
        })
        .unwrap_or_default();

    if let Ok(mut map) = state.click_states.lock() {
        for id in &slot_ids {
            let entry = map.entry(id.clone()).or_default();
            entry.is_visible = true;
        }
    }
    state.bump_version();

    for id in &slot_ids {
        if let Some(win) = app.get_webview_window(id) {
            let _ = win.show();
            let _ = win.set_always_on_top(true);
        }
    }

    let _ = app.emit("tray:visibility", true);
    emit_roster_updated(app, state);
}

fn toggle_all_pets_visibility(app: &AppHandle, state: &Arc<AppState>) {
    let any_visible = state
        .roster
        .lock()
        .map(|g| g.iter().any(|s| s.visible))
        .unwrap_or(true);
    if any_visible {
        hide_all_pets(app, state);
    } else {
        show_all_pets(app, state);
    }
}

fn spawn_click_through_watcher(app_handle: AppHandle, state: Arc<AppState>) {
    thread::spawn(move || {
        let mut prev_cursor: Option<(i32, i32)> = None;
        let mut prev_version: u64 = 0;

        loop {
            let cursor = win32::cursor_pos();
            let ver = state.state_version.load(Ordering::Relaxed);

            if cursor == prev_cursor && ver == prev_version {
                let any_vis = state
                    .click_states
                    .lock()
                    .map(|m| m.values().any(|v| v.is_visible))
                    .unwrap_or(false);
                thread::sleep(Duration::from_millis(if any_vis { 45 } else { 220 }));
                continue;
            }

            prev_cursor = cursor;
            prev_version = ver;

            let snapshot: Vec<(String, WindowClickState)> = state
                .click_states
                .lock()
                .map(|m| m.iter().map(|(k, v)| (k.clone(), v.clone())).collect())
                .unwrap_or_default();

            let mut any_visible = false;
            let mut updates: Vec<(String, bool)> = Vec::new();

            for (label, cstate) in &snapshot {
                if !cstate.is_visible {
                    continue;
                }
                any_visible = true;

                let should_ignore = if cstate.is_dragging {
                    false
                } else if let Some((cx, cy)) = cursor {
                    let sf = if cstate.scale_factor > 0.0 {
                        cstate.scale_factor
                    } else {
                        1.0
                    };
                    let lx = ((cx - cstate.win_x_phys) as f64) / sf;
                    let ly = ((cy - cstate.win_y_phys) as f64) / sf;
                    let hit = cstate.hitboxes.iter().any(|r| {
                        lx >= r.x && lx <= r.x + r.width && ly >= r.y && ly <= r.y + r.height
                    });
                    !hit
                } else {
                    true
                };

                if should_ignore != cstate.last_ignore_cursor {
                    if let Some(win) = app_handle.get_webview_window(label) {
                        let _ = win.set_ignore_cursor_events(should_ignore);
                        updates.push((label.clone(), should_ignore));
                    }
                }
            }

            if !updates.is_empty() {
                if let Ok(mut map) = state.click_states.lock() {
                    for (label, ignore) in updates {
                        if let Some(entry) = map.get_mut(&label) {
                            entry.last_ignore_cursor = ignore;
                        }
                    }
                }
            }

            thread::sleep(Duration::from_millis(if any_visible { 45 } else { 220 }));
        }
    });
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let state = Arc::new(AppState::default());
    let state_setup = state.clone();
    let state_run = state.clone();

    let app = tauri::Builder::default()
        .manage(state)
        .invoke_handler(tauri::generate_handler![
            update_hitboxes,
            set_dragging,
            get_desktop_state,
            set_window_bounds,
            get_roster,
            set_slot_pet,
            set_slot_scale,
            set_global_mute,
            add_or_clone_pet,
            remove_pet_slot,
            open_manager_window,
            report_pet_position,
            trigger_theme_interaction,
            hide_to_tray,
            quit_app
        ])
        .setup(move |app| {
            let win = app
                .get_webview_window("main")
                .expect("main window must exist");

            position_pet_window_corner(&win, 0, &state_setup);
            let _ = win.set_ignore_cursor_events(true);

            let manager_item =
                MenuItem::with_id(app, "open_manager", "Mở Kho Linh Vật", true, None::<&str>)?;
            let toggle_item =
                MenuItem::with_id(app, "toggle", "Hiện / Ẩn Linh vật", true, None::<&str>)?;
            let sep1 = PredefinedMenuItem::separator(app)?;
            let group_interact_item = MenuItem::with_id(
                app,
                "group_interact",
                "Tương tác cùng chủ đề ngay",
                true,
                None::<&str>,
            )?;
            let reset_item =
                MenuItem::with_id(app, "reset", "Đặt lại vị trí", true, None::<&str>)?;
            let sep2 = PredefinedMenuItem::separator(app)?;
            let quit_item = MenuItem::with_id(app, "quit", "Thoát DeskPet", true, None::<&str>)?;

            let tray_menu = Menu::with_items(
                app,
                &[
                    &manager_item,
                    &toggle_item,
                    &sep1,
                    &group_interact_item,
                    &reset_item,
                    &sep2,
                    &quit_item,
                ],
            )?;

            let state_menu = state_setup.clone();
            let state_tray = state_setup.clone();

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
                    "open_manager" => {
                        let app_clone = app.clone();
                        tauri::async_runtime::spawn(async move {
                            let _ = open_manager_window_internal(&app_clone);
                        });
                    }
                    "toggle" => toggle_all_pets_visibility(app, &state_menu),
                    "group_interact" => {
                        show_all_pets(app, &state_menu);
                        let _ = app.emit("tray:group-interact", ());
                    }
                    "reset" => {
                        show_all_pets(app, &state_menu);
                        let _ = app.emit("tray:reset", ());
                    }
                    "quit" => {
                        state_menu.allow_exit.store(true, Ordering::SeqCst);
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
                        toggle_all_pets_visibility(tray.app_handle(), &state_tray);
                    }
                })
                .build(app)?;

            spawn_click_through_watcher(app.handle().clone(), state_setup.clone());

            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building DeskPet 2.5D");

    app.run(move |_app_handle, event| {
        if let RunEvent::ExitRequested { api, .. } = event {
            if !state_run.allow_exit.load(Ordering::SeqCst) {
                api.prevent_exit();
            }
        }
    });
}
