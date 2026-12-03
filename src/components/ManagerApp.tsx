import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { renderPetStaticPreview } from '../engine/Pixel25DRenderer';
import {
  addOrClonePet,
  getRoster,
  listenEvent,
  PetSlotState,
  removePetSlot,
  setGlobalMute,
  setSlotPet,
  setSlotScale,
  triggerThemeInteraction,
} from '../engine/TauriBridge';
import { getThemeMeta, PET_THEMES, pickThemeDialogue } from '../engine/ThemeInteractions';
import {
  getCachedPetById,
  getPetCatalogItem,
  getThemeCounts,
  loadPetById,
  loadThemePets,
  PET_CATALOG,
  PetCatalogItem,
} from '../pets/petRegistry';
import { PetDefinition, PetThemeId } from '../pets/types';

const STORAGE_MUTE_KEY = 'deskpet.muted';
const STORAGE_UI_ZOOM_KEY = 'deskpet.manager.uiZoom';

const MIN_UI_ZOOM = 0.85;
const MAX_UI_ZOOM = 1.25;
const MIN_PET_SCALE = 0.5;
const MAX_PET_SCALE = 2.5;

function clampUiZoom(v: number): number {
  return Math.max(MIN_UI_ZOOM, Math.min(MAX_UI_ZOOM, Math.round(v * 20) / 20));
}

function clampPetScale(v: number): number {
  return Math.max(MIN_PET_SCALE, Math.min(MAX_PET_SCALE, Math.round(v * 100) / 100));
}

const PetPreviewCanvas = memo<{ pet: PetDefinition | undefined; size?: number }>(
  ({ pet, size = 64 }) => {
    const canvasRef = useRef<HTMLCanvasElement | null>(null);

    useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas || !pet) return;
      canvas.width = size;
      canvas.height = size;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      renderPetStaticPreview(ctx, pet, size, size, Math.round(size * 0.78));
    }, [pet, size]);

    if (!pet) {
      return (
        <div
          className="manager-preview-placeholder"
          style={{ width: `${size}px`, height: `${size}px` }}
        />
      );
    }

    return (
      <canvas
        ref={canvasRef}
        className="pet-canvas manager-preview-canvas"
        width={size}
        height={size}
      />
    );
  },
);

const PetCard = memo<{
  item: PetCatalogItem;
  loadedPet: PetDefinition | undefined;
  activeCount: number;
  activeSlotIndex: number;
  rosterFull: boolean;
  isBusy: boolean;
  onAssign: (item: PetCatalogItem) => void;
  onClone: (item: PetCatalogItem) => void;
}>(({ item, loadedPet, activeCount, activeSlotIndex, rosterFull, isBusy, onAssign, onClone }) => {
  const themeMeta = getThemeMeta(item.theme);

  return (
    <article className="pet-card">
      <div className="pet-card-top">
        <PetPreviewCanvas pet={loadedPet} size={64} />
        <div className="pet-card-meta">
          <span
            className="theme-badge"
            style={{ borderColor: themeMeta.color, color: themeMeta.color }}
          >
            {themeMeta.shortName}
          </span>
          <h2 className="pet-card-name">{item.name}</h2>
          <p className="pet-card-sub">{item.subtitle}</p>
          {activeCount > 0 && <span className="active-tag">Đang xuất hiện ×{activeCount}</span>}
        </div>
      </div>

      {loadedPet?.activityNames && (
        <div className="pet-card-activities">
          Nhịp tĩnh (5–7p): {loadedPet.activityNames.join(' · ')}
        </div>
      )}

      <div className="pet-card-actions">
        <button
          type="button"
          className="mgr-btn"
          disabled={isBusy}
          onClick={() => onAssign(item)}
        >
          Đổi vào Ô #{activeSlotIndex}
        </button>
        <button
          type="button"
          className="mgr-btn mgr-btn-secondary"
          disabled={isBusy || rosterFull}
          onClick={() => onClone(item)}
        >
          {activeCount > 0 ? 'Nhân bản' : '+ Thêm'}
        </button>
      </div>
    </article>
  );
});

export const ManagerApp: React.FC = () => {
  const [roster, setRoster] = useState<PetSlotState[]>([]);
  const [activeSlotId, setActiveSlotId] = useState<string>('main');
  const [selectedTheme, setSelectedTheme] = useState<PetThemeId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [loadedPets, setLoadedPets] = useState<Record<string, PetDefinition>>({});

  const [muted, setMuted] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_MUTE_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [uiZoom, setUiZoom] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(STORAGE_UI_ZOOM_KEY));
      return Number.isFinite(saved) && saved >= MIN_UI_ZOOM && saved <= MAX_UI_ZOOM ? saved : 1;
    } catch {
      return 1;
    }
  });

  const activeSlotRef = useRef(activeSlotId);
  activeSlotRef.current = activeSlotId;
  const rosterRef = useRef(roster);
  rosterRef.current = roster;
  const busyRef = useRef(false);

  const registerLoaded = useCallback((pets: readonly PetDefinition[]) => {
    setLoadedPets((prev) => {
      let changed = false;
      const next = { ...prev };
      for (const p of pets) {
        if (!next[p.id]) {
          next[p.id] = p;
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, []);

  // Persist UI zoom & bind Ctrl +/-/0 and Ctrl + Wheel
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_UI_ZOOM_KEY, String(uiZoom));
    } catch {
      // ignore
    }
  }, [uiZoom]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!e.ctrlKey) return;
      if (e.key === '=' || e.key === '+') {
        e.preventDefault();
        setUiZoom((z) => clampUiZoom(z + 0.05));
      } else if (e.key === '-') {
        e.preventDefault();
        setUiZoom((z) => clampUiZoom(z - 0.05));
      } else if (e.key === '0') {
        e.preventDefault();
        setUiZoom(1);
      }
    };

    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return;
      e.preventDefault();
      setUiZoom((z) => clampUiZoom(z + (e.deltaY < 0 ? 0.05 : -0.05)));
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('wheel', onWheel, { passive: false });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('wheel', onWheel);
    };
  }, []);

  // Single mount subscription for roster & global mute sync
  useEffect(() => {
    let cancelled = false;

    const syncRosterSlots = (list: PetSlotState[]) => {
      if (cancelled) return;
      setRoster(list);
      setActiveSlotId((curr) =>
        list.some((s) => s.slotId === curr) ? curr : (list[0]?.slotId ?? 'main'),
      );
      void Promise.all(list.map((s) => loadPetById(s.petId))).then((defs) => {
        if (!cancelled) registerLoaded(defs);
      });
    };

    void getRoster().then(syncRosterSlots);

    const unlisteners: Array<() => void> = [];
    void listenEvent<PetSlotState[]>('roster:updated', syncRosterSlots).then((fn) => {
      if (cancelled) fn();
      else unlisteners.push(fn);
    });
    void listenEvent<boolean>('settings:mute', (nextMuted) => {
      if (!cancelled) setMuted(nextMuted);
    }).then((fn) => {
      if (cancelled) fn();
      else unlisteners.push(fn);
    });

    return () => {
      cancelled = true;
      unlisteners.forEach((fn) => fn());
    };
  }, [registerLoaded]);

  // Lazy-load pets for selected theme
  useEffect(() => {
    let cancelled = false;
    void loadThemePets(selectedTheme).then((pets) => {
      if (!cancelled) {
        registerLoaded(pets);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [selectedTheme, registerLoaded]);

  const themeCounts = useMemo(() => getThemeCounts(), []);

  const filteredItems = useMemo(() => {
    const base =
      selectedTheme === 'all'
        ? PET_CATALOG
        : PET_CATALOG.filter((item) => item.theme === selectedTheme);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        getThemeMeta(p.theme).name.toLowerCase().includes(q),
    );
  }, [selectedTheme, searchQuery]);

  const sameThemeGroups = useMemo(() => {
    const byTheme = new Map<PetThemeId, PetSlotState[]>();
    for (const slot of roster) {
      const tid = slot.themeId as PetThemeId;
      const arr = byTheme.get(tid) ?? [];
      arr.push(slot);
      byTheme.set(tid, arr);
    }
    return [...byTheme.entries()].filter(([, slots]) => slots.length >= 2);
  }, [roster]);

  const flashStatus = useCallback((msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => {
      setStatusBanner((curr) => (curr === msg ? null : curr));
    }, 3000);
  }, []);

  const handleToggleGlobalMute = useCallback(async () => {
    const next = !muted;
    setMuted(next);
    try {
      localStorage.setItem(STORAGE_MUTE_KEY, String(next));
    } catch {
      // ignore
    }
    await setGlobalMute(next);
    flashStatus(next ? 'Đã tắt âm thanh hiệu ứng 8-bit.' : 'Đã bật âm thanh hiệu ứng 8-bit.');
  }, [muted, flashStatus]);

  const handleSlotScaleChange = useCallback(async (slotId: string, nextScale: number) => {
    const clamped = clampPetScale(nextScale);
    setRoster((prev) =>
      prev.map((s) => (s.slotId === slotId ? { ...s, scale: clamped } : s)),
    );
    const updated = await setSlotScale(slotId, clamped);
    if (updated.length > 0) setRoster(updated);
  }, []);

  const handleAssignToSlot = useCallback(
    async (item: PetCatalogItem) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setIsBusy(true);
      try {
        const currRoster = rosterRef.current;
        const currSlot = activeSlotRef.current;
        const targetSlot = currRoster.some((s) => s.slotId === currSlot)
          ? currSlot
          : (currRoster[0]?.slotId ?? 'main');
        const updated = await setSlotPet(targetSlot, item.id, item.theme);
        if (updated.length > 0) setRoster(updated);
        const slotIdx = currRoster.findIndex((s) => s.slotId === targetSlot) + 1 || 1;
        flashStatus(`Đã đổi ${item.name} vào ô #${slotIdx}.`);
      } finally {
        busyRef.current = false;
        setIsBusy(false);
      }
    },
    [flashStatus],
  );

  const handleAddOrClone = useCallback(
    async (item: PetCatalogItem) => {
      if (busyRef.current) return;
      if (rosterRef.current.length >= 3) {
        flashStatus('Đã đạt tối đa 3 linh vật trên màn hình.');
        return;
      }
      busyRef.current = true;
      setIsBusy(true);
      try {
        const updated = await addOrClonePet(item.id, item.theme);
        if (updated.length > 0) setRoster(updated);
        flashStatus(`Đã thêm ${item.name} lên màn hình (${updated.length}/3).`);
      } catch (err) {
        flashStatus(String(err));
      } finally {
        busyRef.current = false;
        setIsBusy(false);
      }
    },
    [flashStatus],
  );

  const handleRemoveSlot = useCallback(
    async (slotId: string) => {
      if (busyRef.current) return;
      busyRef.current = true;
      setIsBusy(true);
      try {
        const updated = await removePetSlot(slotId);
        if (updated.length > 0) setRoster(updated);
      } catch (err) {
        flashStatus(String(err));
      } finally {
        busyRef.current = false;
        setIsBusy(false);
      }
    },
    [flashStatus],
  );

  const handleTriggerGroupInteraction = useCallback(async () => {
    if (sameThemeGroups.length === 0) return;
    const [themeId, slots] = sameThemeGroups[0];
    const dialogue = pickThemeDialogue(themeId);
    await triggerThemeInteraction(
      slots[0].slotId,
      slots[1].slotId,
      themeId,
      dialogue.lineA,
      dialogue.lineB,
      dialogue.particleStyle,
      dialogue.particleColors,
    );
    flashStatus(`Đã kích hoạt tương tác chủ đề ${getThemeMeta(themeId).name}!`);
  }, [sameThemeGroups, flashStatus]);

  const activeSlotIndex = Math.max(
    1,
    roster.findIndex((s) => s.slotId === activeSlotId) + 1,
  );

  return (
    <div className="manager-viewport">
      <div className="manager-root" style={{ zoom: uiZoom }}>
        <header className="manager-header">
          <div className="manager-brand">
            <div className="manager-brand-badge">2.5D</div>
            <div>
              <h1 className="manager-title">Kho Linh Vật DeskPet</h1>
              <p className="manager-subtitle">
                38 linh vật 7 chủ đề • Tối đa 3 linh vật cùng lúc trên màn hình
              </p>
            </div>
          </div>

          <div className="manager-header-actions">
            <div className="ui-zoom-pill" title="Thu phóng giao diện (Ctrl + +/-/0)">
              <button
                type="button"
                className="ui-zoom-btn"
                aria-label="Thu nhỏ giao diện"
                onClick={() => setUiZoom((z) => clampUiZoom(z - 0.05))}
              >
                -
              </button>
              <button
                type="button"
                className="ui-zoom-readout"
                title="Bấm để đặt lại 100%"
                onClick={() => setUiZoom(1)}
              >
                {Math.round(uiZoom * 100)}%
              </button>
              <button
                type="button"
                className="ui-zoom-btn"
                aria-label="Phóng to giao diện"
                onClick={() => setUiZoom((z) => clampUiZoom(z + 0.05))}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className={`mgr-sound-btn ${muted ? 'muted' : ''}`}
              title={muted ? 'Bật âm thanh 8-bit' : 'Tắt âm thanh 8-bit'}
              onClick={() => void handleToggleGlobalMute()}
            >
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                {muted ? (
                  <>
                    <line x1="23" y1="9" x2="17" y2="15" />
                    <line x1="17" y1="9" x2="23" y2="15" />
                  </>
                ) : (
                  <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                )}
              </svg>
              <span>{muted ? 'Âm: Tắt' : 'Âm: Bật'}</span>
            </button>

            <span className="roster-pill">{roster.length} / 3 ô</span>

            {sameThemeGroups.length > 0 && (
              <button
                type="button"
                className="mgr-btn mgr-btn-accent"
                onClick={() => void handleTriggerGroupInteraction()}
              >
                Tương tác ({getThemeMeta(sameThemeGroups[0][0]).shortName})
              </button>
            )}
          </div>
        </header>

        <div className="manager-tips">
          <span>Mẹo nhanh:</span> Kéo thả linh vật tự do • Lăn chuột để thu phóng • Chuột phải hoặc rê 0.5s để mở thanh nhanh • <code>Ctrl + / -</code> thu phóng App
        </div>

        {statusBanner && <div className="manager-toast">{statusBanner}</div>}

        <section className="roster-bar">
          {[0, 1, 2].map((idx) => {
            const slot = roster[idx];
            if (!slot) {
              return (
                <div key={`empty-${idx}`} className="roster-slot empty">
                  <div className="roster-slot-num">Ô #{idx + 1}</div>
                  <div className="roster-empty-hint">
                    Trống — bấm &ldquo;+ Thêm&rdquo; ở danh sách bên dưới
                  </div>
                </div>
              );
            }

            const meta = getPetCatalogItem(slot.petId);
            const def = loadedPets[slot.petId] ?? getCachedPetById(slot.petId);
            const themeMeta = getThemeMeta(meta.theme);
            const isSelected = slot.slotId === activeSlotId;
            const slotScale = slot.scale ?? 1;

            return (
              <div
                key={slot.slotId}
                className={`roster-slot ${isSelected ? 'selected' : ''}`}
                onClick={() => setActiveSlotId(slot.slotId)}
              >
                <PetPreviewCanvas pet={def} size={52} />
                <div className="roster-slot-info">
                  <div className="roster-slot-top">
                    <span className="roster-slot-num">
                      Ô #{idx + 1} {isSelected ? '• Đang chọn' : ''}
                    </span>
                    <span
                      className="theme-badge"
                      style={{ borderColor: themeMeta.color, color: themeMeta.color }}
                    >
                      {themeMeta.shortName}
                    </span>
                  </div>
                  <div className="roster-slot-name">{meta.name}</div>

                  <div className="roster-slot-controls" onClick={(e) => e.stopPropagation()}>
                    <div className="slot-scale-stepper" title="Thu phóng linh vật này (0.5x – 2.5x)">
                      <button
                        type="button"
                        className="mgr-mini-btn"
                        disabled={slotScale <= MIN_PET_SCALE}
                        onClick={() => void handleSlotScaleChange(slot.slotId, slotScale - 0.25)}
                      >
                        -
                      </button>
                      <button
                        type="button"
                        className="slot-scale-val"
                        title="Đặt lại 1.0x"
                        onClick={() => void handleSlotScaleChange(slot.slotId, 1)}
                      >
                        {slotScale.toFixed(1)}x
                      </button>
                      <button
                        type="button"
                        className="mgr-mini-btn"
                        disabled={slotScale >= MAX_PET_SCALE}
                        onClick={() => void handleSlotScaleChange(slot.slotId, slotScale + 0.25)}
                      >
                        +
                      </button>
                    </div>

                    <div className="roster-slot-actions">
                      <button
                        type="button"
                        className="mgr-mini-btn"
                        disabled={isBusy || roster.length >= 3}
                        title="Nhân bản linh vật này"
                        onClick={() => void handleAddOrClone(meta)}
                      >
                        Nhân bản
                      </button>
                      {roster.length > 1 && (
                        <button
                          type="button"
                          className="mgr-mini-btn danger"
                          disabled={isBusy}
                          title="Gỡ khỏi màn hình"
                          onClick={() => void handleRemoveSlot(slot.slotId)}
                        >
                          Gỡ
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </section>

        <section className="manager-filters">
          <div className="theme-tabs">
            <button
              type="button"
              className={`theme-tab ${selectedTheme === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedTheme('all')}
            >
              Tất cả ({themeCounts.all})
            </button>
            {PET_THEMES.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`theme-tab ${selectedTheme === t.id ? 'active' : ''}`}
                onClick={() => setSelectedTheme(t.id)}
              >
                <span className="theme-dot" style={{ backgroundColor: t.color }} />
                {t.shortName} ({themeCounts[t.id]})
              </button>
            ))}
          </div>

          <input
            type="search"
            className="manager-search"
            placeholder="Tìm theo tên hoặc chủ đề..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </section>

        {filteredItems.length === 0 ? (
          <div className="manager-empty-state">
            <p>Không tìm thấy linh vật phù hợp với &ldquo;{searchQuery}&rdquo;.</p>
            <button
              type="button"
              className="mgr-btn mgr-btn-secondary"
              onClick={() => {
                setSearchQuery('');
                setSelectedTheme('all');
              }}
            >
              Xem tất cả 38 linh vật
            </button>
          </div>
        ) : (
          <main className="manager-grid">
            {filteredItems.map((item) => {
              const activeCount = roster.filter((s) => s.petId === item.id).length;
              return (
                <PetCard
                  key={item.id}
                  item={item}
                  loadedPet={loadedPets[item.id] ?? getCachedPetById(item.id)}
                  activeCount={activeCount}
                  activeSlotIndex={activeSlotIndex}
                  rosterFull={roster.length >= 3}
                  isBusy={isBusy}
                  onAssign={handleAssignToSlot}
                  onClone={handleAddOrClone}
                />
              );
            })}
          </main>
        )}
      </div>
    </div>
  );
};
