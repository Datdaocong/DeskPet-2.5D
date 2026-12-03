import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { renderPetStaticPreview } from '../engine/Pixel25DRenderer';
import {
  addOrClonePet,
  getRoster,
  listenEvent,
  PetSlotState,
  removePetSlot,
  setSlotPet,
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
          {activeCount > 0 && <span className="active-tag">Đang chạy ×{activeCount}</span>}
        </div>
      </div>

      {loadedPet?.activityNames && (
        <div className="pet-card-activities">
          Hoạt động tĩnh (5–7p): {loadedPet.activityNames.join(' • ')}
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

  // Single mount subscription (fixes listener leak on activeSlotId change)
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

    let unlisten: (() => void) | null = null;
    void listenEvent<PetSlotState[]>('roster:updated', syncRosterSlots).then((fn) => {
      if (cancelled) {
        fn();
      } else {
        unlisten = fn;
      }
    });

    return () => {
      cancelled = true;
      unlisten?.();
    };
  }, [registerLoaded]);

  // Lazy-load pets for the selected theme tab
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
    <div className="manager-root">
      <header className="manager-header">
        <div>
          <h1 className="manager-title">Kho Linh Vật DeskPet 2.5D</h1>
          <p className="manager-subtitle">
            38 linh vật thuộc 7 chủ đề + Bộ gốc • Tối đa 3 linh vật cùng lúc (hỗ trợ nhân bản)
          </p>
        </div>

        <div className="manager-header-actions">
          <span className="roster-pill">{roster.length} / 3 trên màn hình</span>
          {sameThemeGroups.length > 0 && (
            <button
              type="button"
              className="mgr-btn mgr-btn-accent"
              onClick={() => void handleTriggerGroupInteraction()}
            >
              Tương tác cùng chủ đề ({getThemeMeta(sameThemeGroups[0][0]).shortName})
            </button>
          )}
        </div>
      </header>

      {statusBanner && <div className="manager-toast">{statusBanner}</div>}

      <section className="roster-bar">
        {[0, 1, 2].map((idx) => {
          const slot = roster[idx];
          if (!slot) {
            return (
              <div key={`empty-${idx}`} className="roster-slot empty">
                <div className="roster-slot-num">Ô #{idx + 1}</div>
                <div className="roster-empty-hint">Trống — bấm &ldquo;+ Thêm&rdquo; ở bên dưới</div>
              </div>
            );
          }

          const meta = getPetCatalogItem(slot.petId);
          const def = loadedPets[slot.petId] ?? getCachedPetById(slot.petId);
          const themeMeta = getThemeMeta(meta.theme);
          const isSelected = slot.slotId === activeSlotId;

          return (
            <div
              key={slot.slotId}
              className={`roster-slot ${isSelected ? 'selected' : ''}`}
              onClick={() => setActiveSlotId(slot.slotId)}
            >
              <PetPreviewCanvas pet={def} size={52} />
              <div className="roster-slot-info">
                <div className="roster-slot-top">
                  <span className="roster-slot-num">Ô #{idx + 1}</span>
                  <span
                    className="theme-badge"
                    style={{ borderColor: themeMeta.color, color: themeMeta.color }}
                  >
                    {themeMeta.shortName}
                  </span>
                </div>
                <div className="roster-slot-name">{meta.name}</div>
                <div className="roster-slot-actions" onClick={(e) => e.stopPropagation()}>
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
    </div>
  );
};
