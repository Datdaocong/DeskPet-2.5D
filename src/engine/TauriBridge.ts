import { invoke } from '@tauri-apps/api/core';
import { listen, UnlistenFn } from '@tauri-apps/api/event';

export interface HitRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface WorkArea {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface DesktopState {
  cursorX: number;
  cursorY: number;
  leftMouseDown: boolean;
  winX: number;
  winY: number;
  scaleFactor: number;
  workArea: WorkArea;
}

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;
}

export async function updateHitboxes(rects: HitRect[]): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('update_hitboxes', { rects });
  } catch {
    // Ignore transient IPC errors
  }
}

export async function setDragging(dragging: boolean): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('set_dragging', { dragging });
  } catch {
    // Ignore transient IPC errors
  }
}

export async function getDesktopState(): Promise<DesktopState> {
  if (!isTauriRuntime()) {
    return {
      cursorX: 0,
      cursorY: 0,
      leftMouseDown: false,
      winX: 100,
      winY: 100,
      scaleFactor: 1,
      workArea: {
        left: 0,
        top: 0,
        right: typeof window !== 'undefined' ? window.innerWidth : 1280,
        bottom: typeof window !== 'undefined' ? window.innerHeight : 720,
      },
    };
  }
  return invoke<DesktopState>('get_desktop_state');
}

export async function setWindowBounds(
  x: number,
  y: number,
  width?: number,
  height?: number,
): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('set_window_bounds', { x, y, width, height });
  } catch {
    // Ignore transient IPC errors
  }
}

export async function hideToTray(): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke('hide_to_tray');
}

export async function quitApp(): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke('quit_app');
}

export async function listenEvent<T>(
  eventName: string,
  handler: (payload: T) => void,
): Promise<UnlistenFn> {
  if (!isTauriRuntime()) {
    return () => {};
  }
  return listen<T>(eventName, (ev) => handler(ev.payload));
}
