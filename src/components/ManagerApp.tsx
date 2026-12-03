import React, { useEffect, useMemo, useRef, useState } from 'react';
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
import { getPetById, getPetsByTheme, getThemeCounts } from '../pets/petRegistry';
import { PetDefinition, PetThemeId } from '../pets/types';

const PetPreviewCanvas: React.FC<{ pet: PetDefinition; size?: number }> = ({ pet, size = 64 }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderPetStaticPreview(ctx, pet, size, size, Math.round(size * 0.78));
  }, [pet, size]);

  return (
    <canvas
      ref={canvasRef}
      className="pet-canvas manager-preview-canvas"
      width={size}
      height={size}
    />
  );
};

export const ManagerApp: React.FC = () => {
  const [roster, setRoster] = useState<PetSlotState[]>([]);
  const [activeSlotId, setActiveSlotId] = useState<string>('main');
  const [selectedTheme, setSelectedTheme] = useState<PetThemeId | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [statusBanner, setStatusBanner] = useState<string | null>(null);

  useEffect(() => {
    void getRoster().then((list) => {
      setRoster(list);
      if (list.length > 0 && !list.some((s) => s.slotId === activeSlotId)) {
        setActiveSlotId(list[0].slotId);
      }
    });

    let unlisten: (() => void) | null = null;
    void listenEvent<PetSlotState[]>('roster:updated', (list) => {
      setRoster(list);
      setActiveSlotId((curr) =>
        list.some((s) => s.slotId === curr) ? curr : (list[0]?.slotId ?? 'main'),
      );
    }).then((fn) => {
      unlisten = fn;
    });

    return () => {
      unlisten?.();
    };
  }, [activeSlotId]);

  const themeCounts = useMemo(() => getThemeCounts(), []);

  const filteredPets = useMemo(() => {
    const list = getPetsByTheme(selectedTheme);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.subtitle.toLowerCase().includes(q) ||
        getThemeMeta(p.theme).name.toLowerCase().includes(q),
    );
  }, [selectedTheme, searchQuery]);

  // Find same-theme pairs currently active on screen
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

  const flashStatus = (msg: string) => {
    setStatusBanner(msg);
    window.setTimeout(() => {
      setStatusBanner((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  const handleAssignToSlot = async (pet: PetDefinition) => {
    const targetSlot = roster.some((s) => s.slotId === activeSlotId)
      ? activeSlotId
      : (roster[0]?.slotId ?? 'main');
    const updated = await setSlotPet(targetSlot, pet.id, pet.theme);
    if (updated.length > 0) setRoster(updated);
    flashStatus(`Đã đổi ${pet.name} vào ô #${roster.findIndex((s) => s.slotId === targetSlot) + 1 || 1}.`);
  };

  const handleAddOrClone = async (pet: PetDefinition) => {
    if (roster.length >= 3) {
      flashStatus('Đã đạt tối đa 3 linh vật trên màn hình.');
      return;
    }
    try {
      const updated = await addOrClonePet(pet.id, pet.theme);
      if (updated.length > 0) setRoster(updated);
      flashStatus(`Đã thêm ${pet.name} lên màn hình (${updated.length}/3).`);
    } catch (err) {
      flashStatus(String(err));
    }
  };

  const handleRemoveSlot = async (slotId: string) => {
    try {
      const updated = await removePetSlot(slotId);
      if (updated.length > 0) setRoster(updated);
    } catch (err) {
      flashStatus(String(err));
    }
  };

  const handleTriggerGroupInteraction = async () => {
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
  };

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

          const pet = getPetById(slot.petId);
          const themeMeta = getThemeMeta(pet.theme);
          const isSelected = slot.slotId === activeSlotId;

          return (
            <div
              key={slot.slotId}
              className={`roster-slot ${isSelected ? 'selected' : ''}`}
              onClick={() => setActiveSlotId(slot.slotId)}
            >
              <PetPreviewCanvas pet={pet} size={52} />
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
                <div className="roster-slot-name">{pet.name}</div>
                <div className="roster-slot-actions" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    className="mgr-mini-btn"
                    disabled={roster.length >= 3}
                    title="Nhân bản linh vật này"
                    onClick={() => void handleAddOrClone(pet)}
                  >
                    Nhân bản
                  </button>
                  {roster.length > 1 && (
                    <button
                      type="button"
                      className="mgr-mini-btn danger"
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
        {filteredPets.map((pet) => {
          const themeMeta = getThemeMeta(pet.theme);
          const activeCount = roster.filter((s) => s.petId === pet.id).length;

          return (
            <article key={pet.id} className="pet-card">
              <div className="pet-card-top">
                <PetPreviewCanvas pet={pet} size={64} />
                <div className="pet-card-meta">
                  <span
                    className="theme-badge"
                    style={{ borderColor: themeMeta.color, color: themeMeta.color }}
                  >
                    {themeMeta.shortName}
                  </span>
                  <h2 className="pet-card-name">{pet.name}</h2>
                  <p className="pet-card-sub">{pet.subtitle}</p>
                  {activeCount > 0 && (
                    <span className="active-tag">Đang chạy ×{activeCount}</span>
                  )}
                </div>
              </div>

              {pet.activityNames && (
                <div className="pet-card-activities">
                  Hoạt động tĩnh (5–7p): {pet.activityNames.join(' • ')}
                </div>
              )}

              <div className="pet-card-actions">
                <button
                  type="button"
                  className="mgr-btn"
                  onClick={() => void handleAssignToSlot(pet)}
                >
                  Đổi vào Ô #{activeSlotIndex}
                </button>
                <button
                  type="button"
                  className="mgr-btn mgr-btn-secondary"
                  disabled={roster.length >= 3}
                  onClick={() => void handleAddOrClone(pet)}
                >
                  {activeCount > 0 ? 'Nhân bản' : '+ Thêm'}
                </button>
              </div>
            </article>
          );
        })}
      </main>
    </div>
  );
};
