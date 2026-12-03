import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PetStateMachine } from '../engine/PetStateMachine';
import { PhysicsEngine } from '../engine/PhysicsEngine';
import { Pixel25DRenderer } from '../engine/Pixel25DRenderer';
import { SoundSynth } from '../engine/SoundSynth';
import {
  DesktopState,
  getDesktopState,
  hideToTray,
  HitRect,
  listenEvent,
  setDragging,
  setWindowBounds,
  updateHitboxes,
} from '../engine/TauriBridge';
import { DEFAULT_PET_ID, getPetById } from '../pets/petRegistry';
import { QuickMenu, SpeechBubble } from './QuickMenu';

const STORAGE_PET_KEY = 'deskpet.petId';
const STORAGE_SCALE_KEY = 'deskpet.scale';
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
  const width = Math.max(264, petSize + 64);
  const height = petSize + TOP_UI_SPACE + FOOT_MARGIN_BOTTOM;
  const footX = Math.round(width * 0.5);
  const footY = height - FOOT_MARGIN_BOTTOM;
  const petLeft = Math.round(footX - petSize * 0.5);
  const petTop = Math.round(footY - petSize);
  return { petSize, width, height, footX, footY, petLeft, petTop };
}

export const PetCanvas: React.FC = () => {
  const [petId, setPetId] = useState<string>(() => {
    try {
      return localStorage.getItem(STORAGE_PET_KEY) || DEFAULT_PET_ID;
    } catch {
      return DEFAULT_PET_ID;
    }
  });

  const [scale, setScale] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_SCALE_KEY));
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

  const pet = useMemo(() => getPetById(petId), [petId]);
  const metrics = useMemo(() => getWindowMetrics(scale), [scale]);

  const menuOpenRef = useRef(menuOpen);
  menuOpenRef.current = menuOpen;

  const visibleRef = useRef(visible);
  visibleRef.current = visible;

  const petRef = useRef(pet);
  petRef.current = pet;

  const metricsRef = useRef(metrics);
  metricsRef.current = metrics;

  const isDraggingRef = useRef(false);
  const dragMovedRef = useRef(false);
  const dragStartScreenRef = useRef({ x: 0, y: 0, t: 0 });
  const hoverOpenTimerRef = useRef<number | null>(null);
  const autoHideMenuTimerRef = useRef<number | null>(null);
  const hoveringPetRef = useRef(false);
  const hoveringMenuRef = useRef(false);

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

  // Sync pet changes
  useEffect(() => {
    rendererRef.current?.setPet(pet);
    machineRef.current?.resetForPet(pet);
    try {
      localStorage.setItem(STORAGE_PET_KEY, pet.id);
    } catch {
      // ignore
    }
  }, [pet]);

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
        physics.windowWidth = 220;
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
      syncHitboxesNow();
    };

    void applyBounds();

    try {
      localStorage.setItem(STORAGE_SCALE_KEY, String(scale));
    } catch {
      // ignore
    }

    return () => {
      cancelled = true;
    };
  }, [metrics.width, metrics.height, scale, syncHitboxesNow]);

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

  // System Tray Event Listeners
  useEffect(() => {
    const unlisteners: Array<() => void> = [];

    void listenEvent<string>('tray:switch-pet', (nextId) => {
      soundRef.current?.play('switch');
      setPetId(nextId);
    }).then((fn) => unlisteners.push(fn));

    void listenEvent<void>('tray:trigger-action', () => {
      machineRef.current?.triggerMischief(
        petRef.current,
        physicsRef.current!,
        soundRef.current!,
      );
    }).then((fn) => unlisteners.push(fn));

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

    return () => {
      unlisteners.forEach((u) => u());
    };
  }, []);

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
  }, []);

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

      // Poll OS cursor/workArea at ~30Hz while dragging, or ~8Hz otherwise
      const pollInterval = isDraggingRef.current ? 16 : 120;
      if (!pollingDesktopRef.current && now - lastDesktopPollRef.current >= pollInterval) {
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
        void setWindowBounds(physics.x, physics.y);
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
          void setWindowBounds(physics.x, physics.y);
        }
      }

      targetFps = isDraggingRef.current ? 30 : out.targetFps;

      if (out.speechText !== lastShownSpeech) {
        lastShownSpeech = out.speechText;
        setSpeechText(out.speechText);
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        const m = metricsRef.current;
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
  }, [visible, endDragInteraction]);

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
    setScale((prev) => clampScale(prev + delta));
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
        muted={muted}
        canClone={false}
        isPrimarySlot={true}
        menuRef={menuRef}
        onOpenManager={() => {
          machineRef.current?.showSpeech('Kho Linh Vật sẽ mở ở bản cập nhật kế tiếp!', 2.4);
          scheduleMenuAutoHide();
        }}
        onZoomDelta={(d) => {
          setScale((prev) => clampScale(prev + d));
          scheduleMenuAutoHide();
        }}
        onTriggerAction={() => {
          machineRef.current!.triggerMischief(pet, physicsRef.current!, soundRef.current!);
          scheduleMenuAutoHide();
        }}
        onClonePet={() => {
          scheduleMenuAutoHide();
        }}
        onToggleMute={() => {
          setMuted((m) => !m);
          scheduleMenuAutoHide();
        }}
        onHideOrClose={() => {
          setMenuOpen(false);
          void hideToTray();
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
