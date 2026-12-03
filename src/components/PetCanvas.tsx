import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PetStateMachine } from '../engine/PetStateMachine';
import { PhysicsEngine } from '../engine/PhysicsEngine';
import { Pixel25DRenderer } from '../engine/Pixel25DRenderer';
import { SoundSynth } from '../engine/SoundSynth';
import {
  addOrClonePet,
  DesktopState,
  getDesktopState,
  getRoster,
  hideToTray,
  HitRect,
  listenEvent,
  openManagerWindow,
  PetSlotState,
  removePetSlot,
  reportPetPosition,
  setDragging,
  setSlotPet,
  setSlotScale,
  setWindowBounds,
  SlotScalePayload,
  ThemeInteractPayload,
  triggerThemeInteraction,
  updateHitboxes,
} from '../engine/TauriBridge';
import { pickThemeDialogue } from '../engine/ThemeInteractions';
import {
  DEFAULT_PET,
  DEFAULT_PET_ID,
  getCachedPetById,
  getPetCatalogItem,
  loadPetById,
} from '../pets/petRegistry';
import { PetDefinition, PetThemeId } from '../pets/types';
import { QuickMenu, SpeechBubble } from './QuickMenu';

const STORAGE_PET_KEY = 'deskpet.petId';
const STORAGE_MUTE_KEY = 'deskpet.muted';

const MIN_SCALE = 0.5;
const MAX_SCALE = 2.5;
const BASE_PET_PX = 96;
const FOOT_MARGIN_BOTTOM = 12;
const TOP_UI_SPACE = 104;

function clampScale(val: number): number {
  return Math.max(MIN_SCALE, Math.min(MAX_SCALE, Math.round(val * 100) / 100));
}

function getWindowMetrics(scale: number) {
  const petSize = Math.round(BASE_PET_PX * scale);
  const width = Math.max(232, petSize + 64);
  const height = petSize + TOP_UI_SPACE + FOOT_MARGIN_BOTTOM;
  const footX = Math.round(width * 0.5);
  const footY = height - FOOT_MARGIN_BOTTOM;
  const petLeft = Math.round(footX - petSize * 0.5);
  const petTop = Math.round(footY - petSize);
  return { petSize, width, height, footX, footY, petLeft, petTop };
}

interface PetCanvasProps {
  slotId?: string;
}

export const PetCanvas: React.FC<PetCanvasProps> = ({ slotId = 'main' }) => {
  const scaleStorageKey = `deskpet.${slotId}.scale`;

  const [petId, setPetId] = useState<string>(() => {
    if (slotId === 'main') {
      try {
        return localStorage.getItem(STORAGE_PET_KEY) || DEFAULT_PET_ID;
      } catch {
        return DEFAULT_PET_ID;
      }
    }
    return DEFAULT_PET_ID;
  });

  const [roster, setRoster] = useState<PetSlotState[]>([]);

  const [scale, setScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(scaleStorageKey));
      return Number.isFinite(saved) && saved >= MIN_SCALE && saved <= MAX_SCALE ? saved : 1;
    } catch {
      return 1;
    }
  });

  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_MUTE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [menuOpen, setMenuOpen] = useState(false);
  const [speechText, setSpeechText] = useState<string | null>(null);
  const [visible, setVisible] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const rendererRef = useRef<Pixel25DRenderer | null>(null);
  const physicsRef = useRef<PhysicsEngine | null>(null);
  const machineRef = useRef<PetStateMachine | null>(null);
  const soundRef = useRef<SoundSynth | null>(null);

  if (!rendererRef.current) rendererRef.current = new Pixel25DRenderer();
  if (!physicsRef.current) physicsRef.current = new PhysicsEngine();
  if (!machineRef.current) machineRef.current = new PetStateMachine();
  if (!soundRef.current) soundRef.current = new SoundSynth();

  const [pet, setPet] = useState<PetDefinition>(
    () => getCachedPetById(petId) ?? DEFAULT_PET,
  );

  useEffect(() => {
    let cancelled = false;
    const cached = getCachedPetById(petId);
    if (cached) {
      setPet(cached);
      return;
    }
    void loadPetById(petId).then((loaded) => {
      if (!cancelled) {
        setPet(loaded);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [petId]);

  const metrics = useMemo(() => getWindowMetrics(scale), [scale]);

  const menuOpenRef = useRef(menuOpen);
  menuOpenRef.current = menuOpen;

  const visibleRef = useRef(visible);
  visibleRef.current = visible;

  const petRef = useRef(pet);
  petRef.current = pet;

  const metricsRef = useRef(metrics);
  metricsRef.current = metrics;

  const rosterRef = useRef(roster);
  rosterRef.current = roster;

  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const cloningRef = useRef(false);
  const dragStartScreenRef = useRef({ x: 0, y: 0, t: 0 });
  const hoverOpenTimerRef = useRef<number | null>(null);
  const autoHideMenuTimerRef = useRef<number | null>(null);
  const hoveringPetRef = useRef(false);
  const hoveringMenuRef = useRef(false);
  const lastReportedPosRef = useRef({ x: 0, y: 0, t: 0 });
  const lastSentPosRef = useRef({ x: Number.NaN, y: Number.NaN });

  const desktopRef = useRef<DesktopState>({
    cursorX: 0,
    cursorY: 0,
    leftMouseDown: false,
    winX: 900,
    winY: 600,
    scaleFactor: 1,
    workArea: { left: 0, top: 0, right: 1920, bottom: 1032 },
  });
  const lastDesktopPollRef = useRef(0);
  const pollingDesktopRef = useRef(false);

  const clearMenuTimers = useCallback(() => {
    if (hoverOpenTimerRef.current !== null) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (autoHideMenuTimerRef.current !== null) {
      window.clearTimeout(autoHideMenuTimerRef.current);
      autoHideMenuTimerRef.current = null;
    }
  }, []);

  const scheduleMenuAutoHide = useCallback(() => {
    if (autoHideMenuTimerRef.current !== null) {
      window.clearTimeout(autoHideMenuTimerRef.current);
    }
    autoHideMenuTimerRef.current = window.setTimeout(() => {
      if (!hoveringPetRef.current && !hoveringMenuRef.current) {
        setMenuOpen(false);
      }
    }, 2600);
  }, []);

  const syncHitboxesNow = useCallback(() => {
    const m = metricsRef.current;
    const rects: HitRect[] = [
      {
        x: m.petLeft - 12,
        y: m.petTop - 12,
        width: m.petSize + 24,
        height: m.petSize + 24,
      },
    ];
    if (menuOpenRef.current && menuRef.current) {
      const r = menuRef.current.getBoundingClientRect();
      if (r.width > 0 && r.height > 0) {
        rects.push({
          x: r.left - 4,
          y: r.top - 4,
          width: r.width + 8,
          height: r.height + 8,
        });
      }
    }
    void updateHitboxes(rects);
  }, []);

  // Sync mute state
  useEffect(() => {
    soundRef.current?.setMuted(muted);
    try {
      localStorage.setItem(STORAGE_MUTE_KEY, String(muted));
    } catch {
      // ignore storage errors
    }
  }, [muted]);

  // Sync pet definition changes
  useEffect(() => {
    rendererRef.current?.setPet(pet);
    machineRef.current?.resetForPet(pet);
    if (slotId === 'main') {
      try {
        localStorage.setItem(STORAGE_PET_KEY, pet.id);
      } catch {
        // ignore
      }
    }
  }, [pet, slotId]);

  // Sync roster & slot assignment
  useEffect(() => {
    let active = true;
    const applyRoster = (list: PetSlotState[]) => {
      if (!active) return;
      setRoster(list);
      const mine = list.find((s) => s.slotId === slotId);
      if (mine) {
        setPetId((curr) => (curr === mine.petId ? curr : mine.petId));
        setVisible(mine.visible);
      }
    };

    void getRoster().then((list) => {
      if (!active) return;
      if (slotId === 'main') {
        try {
          const savedId = localStorage.getItem(STORAGE_PET_KEY);
          const mine = list.find((s) => s.slotId === 'main');
          if (savedId && mine && savedId !== mine.petId) {
            const savedMeta = getPetCatalogItem(savedId);
            void setSlotPet('main', savedMeta.id, savedMeta.theme);
          }
        } catch {
          // ignore
        }
      }
      if (Math.abs(scale - 1) > 0.01) {
        void setSlotScale(slotId, scale);
      }
      applyRoster(list);
    });

    const unlistenPromises: Array<Promise<() => void>> = [];
    unlistenPromises.push(listenEvent<PetSlotState[]>('roster:updated', applyRoster));

    return () => {
      active = false;
      unlistenPromises.forEach((p) => {
        void p.then((fn) => fn());
      });
    };
  }, [slotId]);

  // Trigger a same-theme pair interaction (coordinated from primary slot)
  const triggerSameThemePair = useCallback((list: PetSlotState[]) => {
    const byTheme = new Map<PetThemeId, PetSlotState[]>();
    for (const s of list) {
      if (!s.visible) continue;
      const tid = s.themeId as PetThemeId;
      const arr = byTheme.get(tid) ?? [];
      arr.push(s);
      byTheme.set(tid, arr);
    }
    const candidates = [...byTheme.entries()].filter(([, arr]) => arr.length >= 2);
    if (candidates.length === 0) return;

    const [themeId, slots] = candidates[Math.floor(Math.random() * candidates.length)];
    const idxA = Math.floor(Math.random() * slots.length);
    let idxB = Math.floor(Math.random() * slots.length);
    if (idxB === idxA) idxB = (idxA + 1) % slots.length;

    const slotA = slots[idxA];
    const slotB = slots[idxB];
    const dialogue = pickThemeDialogue(themeId);

    void triggerThemeInteraction(
      slotA.slotId,
      slotB.slotId,
      themeId,
      dialogue.lineA,
      dialogue.lineB,
      dialogue.particleStyle,
      dialogue.particleColors,
    );
  }, []);

  // Periodic same-theme interaction coordinator (only on main slot)
  useEffect(() => {
    if (slotId !== 'main') return;
    const intervalId = window.setInterval(() => {
      if (rosterRef.current.length >= 2) {
        triggerSameThemePair(rosterRef.current);
      }
    }, 65000);
    return () => window.clearInterval(intervalId);
  }, [slotId, triggerSameThemePair]);

  // Initialize desktop work area and window size on mount & scale changes
  const initializedRef = useRef(false);
  useEffect(() => {
    let cancelled = false;
    const physics = physicsRef.current!;

    const applyBounds = async () => {
      const state = await getDesktopState();
      if (cancelled) return;
      desktopRef.current = state;
      physics.workArea = state.workArea;

      if (!initializedRef.current) {
        initializedRef.current = true;
        physics.windowWidth = 264;
        physics.windowHeight = 212;
        physics.x = state.winX;
        physics.y = state.winY;
      }

      if (physics.windowWidth !== metrics.width || physics.windowHeight !== metrics.height) {
        physics.resizePreservingFoot(metrics.width, metrics.height);
      } else {
        physics.clampToWorkArea();
      }

      await setWindowBounds(physics.x, physics.y, metrics.width, metrics.height);
      void reportPetPosition(
        slotId,
        physics.x + metrics.width * 0.5,
        physics.y + metrics.footY,
      );
      syncHitboxesNow();
    };

    void applyBounds();

    try {
      localStorage.setItem(scaleStorageKey, String(scale));
    } catch {
      // ignore
    }

    return () => {
      cancelled = true;
    };
  }, [metrics.width, metrics.height, metrics.footY, scale, scaleStorageKey, slotId, syncHitboxesNow]);

  // Sync hitboxes whenever menuOpen changes
  useEffect(() => {
    const id = window.requestAnimationFrame(() => syncHitboxesNow());
    return () => window.cancelAnimationFrame(id);
  }, [menuOpen, syncHitboxesNow]);

  // Setup physics land sound & canvas DPI
  useEffect(() => {
    const physics = physicsRef.current!;
    const sound = soundRef.current!;
    physics.onLandCallback = (impact) => {
      if (impact > 180) {
        sound.play('land');
      }
    };

    const canvas = canvasRef.current;
    if (canvas) {
      canvas.width = metrics.width;
      canvas.height = metrics.height;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.imageSmoothingEnabled = false;
      }
    }
  }, [metrics.width, metrics.height]);

  // System Tray & Theme Interaction Event Listeners
  useEffect(() => {
    const unlisteners: Array<() => void> = [];

    void listenEvent<void>('tray:reset', () => {
      const p = physicsRef.current!;
      p.resetToCorner();
      void setWindowBounds(p.x, p.y);
      machineRef.current?.resetForPet(petRef.current);
    }).then((fn) => unlisteners.push(fn));

    void listenEvent<boolean>('tray:visibility', (isVis) => {
      setVisible(isVis);
      if (!isVis) {
        setMenuOpen(false);
      }
    }).then((fn) => unlisteners.push(fn));

    void listenEvent<void>('tray:group-interact', () => {
      if (slotId === 'main') {
        void getRoster().then((list) => triggerSameThemePair(list));
      }
    }).then((fn) => unlisteners.push(fn));

    void listenEvent<SlotScalePayload>('pet:set-scale', (payload) => {
      if (payload.slotId === slotId) {
        setScale(clampScale(payload.scale));
      }
    }).then((fn) => unlisteners.push(fn));

    void listenEvent<boolean>('settings:mute', (nextMuted) => {
      setMuted(nextMuted);
    }).then((fn) => unlisteners.push(fn));

    void listenEvent<ThemeInteractPayload>('pet:theme-interact', (payload) => {
      if (payload.sourceSlot !== slotId && payload.targetSlot !== slotId) return;
      const otherSlotId = payload.sourceSlot === slotId ? payload.targetSlot : payload.sourceSlot;
      const isInitiator = payload.sourceSlot === slotId;
      const line = isInitiator ? payload.lineA : payload.lineB;
      const delayMs = isInitiator ? 0 : 1250;

      void getRoster().then((list) => {
        const physics = physicsRef.current!;
        const m = metricsRef.current;
        const myCenterX = physics.x + m.width * 0.5;
        const other = list.find((s) => s.slotId === otherSlotId);
        const targetCenterX = other ? other.centerX : myCenterX + 120;

        machineRef.current?.startBuddyInteraction(
          targetCenterX,
          myCenterX,
          line,
          delayMs,
          payload.particleStyle,
          payload.particleColors,
          physics,
        );
      });
    }).then((fn) => unlisteners.push(fn));

    return () => {
      unlisteners.forEach((u) => u());
    };
  }, [slotId, triggerSameThemePair]);

  const endDragInteraction = useCallback(() => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    void setDragging(false);

    const physics = physicsRef.current!;
    const machine = machineRef.current!;
    const elapsed = performance.now() - dragStartScreenRef.current.t;

    if (!dragMovedRef.current && elapsed < 260) {
      physics.endDrag();
      machine.triggerMischief(petRef.current, physics, soundRef.current!);
    } else {
      physics.endDrag();
      machine.onRelease(physics);
    }

    const m = metricsRef.current;
    void reportPetPosition(slotId, physics.x + m.width * 0.5, physics.y + m.footY);
  }, [slotId]);

  // Global mouseup safety handler during drag
  useEffect(() => {
    const onWinMouseUp = () => {
      if (isDraggingRef.current) {
        endDragInteraction();
      }
    };
    window.addEventListener('mouseup', onWinMouseUp);
    return () => window.removeEventListener('mouseup', onWinMouseUp);
  }, [endDragInteraction]);

  // Main smart FPS render & simulation loop
  useEffect(() => {
    if (!visible) return;

    let rafId = 0;
    let lastFrameTime = performance.now();
    let targetFps = 14;
    let lastShownSpeech: string | null = null;

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (!visibleRef.current) return;

      const minIntervalMs = 1000 / targetFps;
      const elapsedMs = now - lastFrameTime;
      if (elapsedMs < minIntervalMs) {
        return;
      }

      const dt = Math.min(0.065, elapsedMs / 1000);
      lastFrameTime = now;

      const physics = physicsRef.current!;
      const machine = machineRef.current!;
      const renderer = rendererRef.current!;
      const sound = soundRef.current!;
      const m = metricsRef.current;

      const needsCursorPoll =
        isDraggingRef.current ||
        Boolean(petRef.current.idleBehaviors.pounceCursorAfterSec && machine.mode !== 'sleep');
      const pollInterval = isDraggingRef.current ? 24 : 500;

      if (
        needsCursorPoll &&
        !pollingDesktopRef.current &&
        now - lastDesktopPollRef.current >= pollInterval
      ) {
        pollingDesktopRef.current = true;
        lastDesktopPollRef.current = now;
        void getDesktopState()
          .then((ds) => {
            desktopRef.current = ds;
            physics.workArea = ds.workArea;
            if (isDraggingRef.current && !ds.leftMouseDown) {
              endDragInteraction();
            }
          })
          .finally(() => {
            pollingDesktopRef.current = false;
          });
      }

      const ds = desktopRef.current;

      if (isDraggingRef.current) {
        const distFromStart = Math.hypot(
          ds.cursorX - dragStartScreenRef.current.x,
          ds.cursorY - dragStartScreenRef.current.y,
        );
        if (distFromStart > 5) {
          dragMovedRef.current = true;
        }
        physics.updateDrag(ds.cursorX, ds.cursorY, dt);
        const rx = Math.round(physics.x);
        const ry = Math.round(physics.y);
        if (rx !== lastSentPosRef.current.x || ry !== lastSentPosRef.current.y) {
          lastSentPosRef.current = { x: rx, y: ry };
          void setWindowBounds(physics.x, physics.y);
        }
      }

      const out = machine.update(
        dt,
        petRef.current,
        physics,
        sound,
        ds.cursorX,
        ds.cursorY,
        menuOpenRef.current,
      );

      if (!isDraggingRef.current) {
        const moved = physics.step(dt, out.patrolVx);
        if (moved) {
          const rx = Math.round(physics.x);
          const ry = Math.round(physics.y);
          if (rx !== lastSentPosRef.current.x || ry !== lastSentPosRef.current.y) {
            lastSentPosRef.current = { x: rx, y: ry };
            void setWindowBounds(physics.x, physics.y);
          }
          if (
            now - lastReportedPosRef.current.t > 240 &&
            (Math.abs(physics.x - lastReportedPosRef.current.x) > 8 ||
              Math.abs(physics.y - lastReportedPosRef.current.y) > 8)
          ) {
            lastReportedPosRef.current = { x: physics.x, y: physics.y, t: now };
            void reportPetPosition(slotId, physics.x + m.width * 0.5, physics.y + m.footY);
          }
        }
      }

      if (out.burstRequest) {
        renderer.spawnBurst(
          m.footX,
          m.footY - m.petSize * 0.7,
          out.burstRequest.style,
          out.burstRequest.colors,
          out.burstRequest.count,
        );
      }

      targetFps = isDraggingRef.current ? 30 : out.targetFps;

      if (out.speechText !== lastShownSpeech) {
        lastShownSpeech = out.speechText;
        setSpeechText(out.speechText);
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        renderer.render(ctx, m.width, m.height, {
          animState: out.animState,
          facing: physics.facing,
          squashX: physics.squashX,
          squashY: physics.squashY,
          tiltRad: physics.tiltRad,
          altitude: physics.getAltitude(),
          petSizePx: m.petSize,
          footX: m.footX,
          footY: m.footY,
          timeSec: now / 1000,
          dt,
        });
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [visible, slotId, endDragInteraction]);

  const handlePetMouseDown = async (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    e.preventDefault();
    clearMenuTimers();
    setMenuOpen(false);

    isDraggingRef.current = true;
    dragMovedRef.current = false;
    await setDragging(true);

    const ds = await getDesktopState();
    if (!isDraggingRef.current) {
      return;
    }
    desktopRef.current = ds;
    dragStartScreenRef.current = { x: ds.cursorX, y: ds.cursorY, t: performance.now() };
    if (!ds.leftMouseDown) {
      endDragInteraction();
      return;
    }
    physicsRef.current!.startDrag(ds.cursorX, ds.cursorY, ds.winX, ds.winY);
    machineRef.current!.onGrab();
  };

  const handlePetDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    machineRef.current!.triggerMischief(pet, physicsRef.current!, soundRef.current!);
  };

  const handlePetContextMenu = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    clearMenuTimers();
    setMenuOpen((prev) => {
      const next = !prev;
      if (next) scheduleMenuAutoHide();
      return next;
    });
  };

  const handlePetWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.15 : -0.15;
    setScale((prev) => {
      const next = clampScale(prev + delta);
      void setSlotScale(slotId, next);
      return next;
    });
  };

  const handlePetMouseEnter = () => {
    hoveringPetRef.current = true;
    if (autoHideMenuTimerRef.current !== null) {
      window.clearTimeout(autoHideMenuTimerRef.current);
      autoHideMenuTimerRef.current = null;
    }
    if (!menuOpenRef.current && !isDraggingRef.current) {
      hoverOpenTimerRef.current = window.setTimeout(() => {
        if (hoveringPetRef.current && !isDraggingRef.current) {
          setMenuOpen(true);
        }
      }, 500);
    }
  };

  const handlePetMouseLeave = () => {
    hoveringPetRef.current = false;
    if (hoverOpenTimerRef.current !== null) {
      window.clearTimeout(hoverOpenTimerRef.current);
      hoverOpenTimerRef.current = null;
    }
    if (menuOpenRef.current) {
      scheduleMenuAutoHide();
    }
  };

  const handleCloneClick = async () => {
    if (cloningRef.current || roster.length >= 3) return;
    cloningRef.current = true;
    soundRef.current?.play('switch');
    try {
      const updated = await addOrClonePet(pet.id, pet.theme);
      machineRef.current?.showSpeech(`Đã nhân bản ${pet.name}!`, 2.2);
      if (updated.length >= 2) {
        window.setTimeout(() => {
          triggerSameThemePair(updated);
        }, 900);
      }
    } catch {
      machineRef.current?.showSpeech('Đã đạt tối đa 3 linh vật!', 2.2);
    } finally {
      cloningRef.current = false;
    }
    scheduleMenuAutoHide();
  };

  const uiBottomPx = metrics.petSize + FOOT_MARGIN_BOTTOM + 8;

  return (
    <div className="pet-stage" onContextMenu={(e) => e.preventDefault()}>
      <canvas
        ref={canvasRef}
        className="pet-canvas"
        width={metrics.width}
        height={metrics.height}
      />

      {!menuOpen && <SpeechBubble text={speechText} bottomPx={uiBottomPx} />}

      <QuickMenu
        open={menuOpen}
        bottomPx={uiBottomPx}
        scale={scale}
        canClone={roster.length < 3}
        isPrimarySlot={slotId === 'main'}
        menuRef={menuRef}
        onOpenManager={() => {
          setMenuOpen(false);
          void openManagerWindow();
        }}
        onZoomDelta={(d) => {
          setScale((prev) => {
            const next = clampScale(prev + d);
            void setSlotScale(slotId, next);
            return next;
          });
          scheduleMenuAutoHide();
        }}
        onTriggerAction={() => {
          machineRef.current!.triggerMischief(pet, physicsRef.current!, soundRef.current!);
          scheduleMenuAutoHide();
        }}
        onClonePet={() => {
          void handleCloneClick();
        }}
        onHideOrClose={() => {
          setMenuOpen(false);
          if (slotId === 'main') {
            void hideToTray();
          } else {
            void removePetSlot(slotId);
          }
        }}
        onMouseEnterMenu={() => {
          hoveringMenuRef.current = true;
          if (autoHideMenuTimerRef.current !== null) {
            window.clearTimeout(autoHideMenuTimerRef.current);
            autoHideMenuTimerRef.current = null;
          }
        }}
        onMouseLeaveMenu={() => {
          hoveringMenuRef.current = false;
          scheduleMenuAutoHide();
        }}
      />

      <div
        role="button"
        aria-label={`${pet.name} interactive hitbox`}
        onMouseDown={handlePetMouseDown}
        onDoubleClick={handlePetDoubleClick}
        onContextMenu={handlePetContextMenu}
        onWheel={handlePetWheel}
        onMouseEnter={handlePetMouseEnter}
        onMouseLeave={handlePetMouseLeave}
        style={{
          position: 'absolute',
          left: `${metrics.petLeft - 12}px`,
          top: `${metrics.petTop - 12}px`,
          width: `${metrics.petSize + 24}px`,
          height: `${metrics.petSize + 24}px`,
          cursor: 'grab',
          background: 'transparent',
          zIndex: 10,
        }}
      />
    </div>
  );
};
