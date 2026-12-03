import React from 'react';
import { PET_REGISTRY } from '../pets/petRegistry';

interface SpeechBubbleProps {
  text: string | null;
  bottomPx: number;
}

export const SpeechBubble: React.FC<SpeechBubbleProps> = ({ text, bottomPx }) => {
  if (!text) return null;
  return (
    <div className="speech-bubble" style={{ bottom: `${bottomPx}px` }}>
      {text}
    </div>
  );
};

interface QuickMenuProps {
  open: boolean;
  bottomPx: number;
  currentPetId: string;
  scale: number;
  muted: boolean;
  menuRef: React.RefObject<HTMLDivElement>;
  onSelectPet: (petId: string) => void;
  onZoomDelta: (delta: number) => void;
  onTriggerAction: () => void;
  onToggleMute: () => void;
  onHideToTray: () => void;
  onQuit: () => void;
  onMouseEnterMenu: () => void;
  onMouseLeaveMenu: () => void;
}

export const QuickMenu: React.FC<QuickMenuProps> = ({
  open,
  bottomPx,
  currentPetId,
  scale,
  muted,
  menuRef,
  onSelectPet,
  onZoomDelta,
  onTriggerAction,
  onToggleMute,
  onHideToTray,
  onQuit,
  onMouseEnterMenu,
  onMouseLeaveMenu,
}) => {
  if (!open) return null;

  return (
    <div
      ref={menuRef}
      className="quick-menu"
      style={{ bottom: `${bottomPx}px` }}
      onMouseEnter={onMouseEnterMenu}
      onMouseLeave={onMouseLeaveMenu}
      onContextMenu={(e) => e.preventDefault()}
    >
      <div className="quick-menu-row">
        {PET_REGISTRY.map((pet, idx) => (
          <button
            key={pet.id}
            type="button"
            className={`pixel-btn ${pet.id === currentPetId ? 'active' : ''}`}
            title={`${pet.name} — ${pet.subtitle}`}
            onClick={() => onSelectPet(pet.id)}
          >
            <span className="pet-dot" style={{ backgroundColor: pet.badgeColor }} />
            <span>{idx + 1}</span>
          </button>
        ))}

        <button
          type="button"
          className="pixel-btn"
          title="Nghịch ngợm ngay!"
          onClick={onTriggerAction}
        >
          ⚡
        </button>
      </div>

      <div className="quick-menu-row">
        <button
          type="button"
          className="pixel-btn"
          title="Thu nhỏ (-)"
          onClick={() => onZoomDelta(-0.25)}
        >
          -
        </button>
        <span className="scale-readout" title="Tỉ lệ hiển thị">
          {scale.toFixed(1)}x
        </span>
        <button
          type="button"
          className="pixel-btn"
          title="Phóng to (+)"
          onClick={() => onZoomDelta(0.25)}
        >
          +
        </button>

        <button
          type="button"
          className="pixel-btn"
          title={muted ? 'Bật âm 8-bit' : 'Tắt âm 8-bit'}
          onClick={onToggleMute}
        >
          {muted ? '🔇' : '🔊'}
        </button>

        <button
          type="button"
          className="pixel-btn"
          title="Ẩn vào System Tray"
          onClick={onHideToTray}
        >
          _
        </button>

        <button
          type="button"
          className="pixel-btn danger"
          title="Thoát DeskPet"
          onClick={onQuit}
        >
          ×
        </button>
      </div>
    </div>
  );
};
