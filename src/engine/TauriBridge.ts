import { invoke } from '@tauri-apps/api/core';
import { listen, UnlistenFn } from '@tauri-apps/api/event';
import { ParticleStyle, PetThemeId } from '../pets/types';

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

export interface PetSlotState {
  slotId: string;
  petId: string;
  themeId: string;
  centerX: number;
  footY: number;
  scale: number;
  visible: boolean;
}

export interface SlotScalePayload {
  slotId: string;
  scale: number;
}

export interface ThemeInteractPayload {
  sourceSlot: string;
  targetSlot: string;
  themeId: PetThemeId;
  lineA: string;
  lineB: string;
  particleStyle: ParticleStyle;
  particleColors: string[];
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

export async function getRoster(): Promise<PetSlotState[]> {
  if (!isTauriRuntime()) {
    return [
      {
        slotId: 'main',
        petId: 'bytebot',
        themeId: 'classic',
        centerX: 600,
        footY: 500,
        scale: 1,
        visible: true,
      },
      {
        slotId: 'pet-1',
        petId: 'kuroneko',
        themeId: 'classic',
        centerX: 760,
        footY: 500,
        scale: 1,
        visible: true,
      },
      {
        slotId: 'pet-2',
        petId: 'shiba-inu',
        themeId: 'animals',
        centerX: 920,
        footY: 500,
        scale: 1.25,
        visible: true,
      },
    ];
  }
  return invoke<PetSlotState[]>('get_roster');
}

export async function setSlotPet(
  slotId: string,
  petId: string,
  themeId: PetThemeId,
): Promise<PetSlotState[]> {
  if (!isTauriRuntime()) return [];
  return invoke<PetSlotState[]>('set_slot_pet', { slotId, petId, themeId });
}

export async function setSlotScale(
  slotId: string,
  scale: number,
): Promise<PetSlotState[]> {
  if (!isTauriRuntime()) return [];
  return invoke<PetSlotState[]>('set_slot_scale', { slotId, scale });
}

export async function setGlobalMute(muted: boolean): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke('set_global_mute', { muted });
}

export async function addOrClonePet(
  petId: string,
  themeId: PetThemeId,
): Promise<PetSlotState[]> {
  if (!isTauriRuntime()) return [];
  return invoke<PetSlotState[]>('add_or_clone_pet', { petId, themeId });
}

export async function removePetSlot(slotId: string): Promise<PetSlotState[]> {
  if (!isTauriRuntime()) return [];
  return invoke<PetSlotState[]>('remove_pet_slot', { slotId });
}

export async function openManagerWindow(): Promise<void> {
  if (!isTauriRuntime()) return;
  await invoke('open_manager_window');
}

export async function reportPetPosition(
  slotId: string,
  centerX: number,
  footY: number,
): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('report_pet_position', { slotId, centerX, footY });
  } catch {
    // ignore
  }
}

export async function triggerThemeInteraction(
  sourceSlot: string,
  targetSlot: string,
  themeId: PetThemeId,
  lineA: string,
  lineB: string,
  particleStyle: ParticleStyle,
  particleColors: readonly string[],
): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    await invoke('trigger_theme_interaction', {
      sourceSlot,
      targetSlot,
      themeId,
      lineA,
      lineB,
      particleStyle,
      particleColors: [...particleColors],
    });
  } catch {
    // ignore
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
