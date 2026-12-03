import React from 'react';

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
  scale: number;
  muted: boolean;
  canClone: boolean;
  isPrimarySlot?: boolean;
  menuRef: React.RefObject<HTMLDivElement>;
  onOpenManager: () => void;
  onZoomDelta: (delta: number) => void;
  onTriggerAction: () => void;
  onClonePet: () => void;
  onToggleMute: () => void;
  onHideOrClose: () => void;
  onMouseEnterMenu: () => void;
  onMouseLeaveMenu: () => void;
}

export const QuickMenu: React.FC<QuickMenuProps> = ({
  open,
  bottomPx,
  scale,
  muted,
  canClone,
  isPrimarySlot = true,
  menuRef,
  onOpenManager,
  onZoomDelta,
  onTriggerAction,
  onClonePet,
  onToggleMute,
  onHideOrClose,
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
      <button
        type="button"
        className="dock-btn primary"
        title="Mở Kho Linh Vật"
        aria-label="Mở Kho Linh Vật"
        onClick={onOpenManager}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      </button>

      <span className="dock-divider" />

      <div className="dock-stepper">
        <button
          type="button"
          className="dock-btn dock-btn-sm"
          title="Thu nhỏ"
          aria-label="Thu nhỏ"
          onClick={() => onZoomDelta(-0.25)}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
        <span className="scale-readout" title="Tỉ lệ hiển thị">
          {scale.toFixed(1)}x
        </span>
        <button
          type="button"
          className="dock-btn dock-btn-sm"
          title="Phóng to"
          aria-label="Phóng to"
          onClick={() => onZoomDelta(0.25)}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>
      </div>

      <span className="dock-divider" />

      <button
        type="button"
        className="dock-btn"
        title="Tương tác ngay"
        aria-label="Tương tác ngay"
        onClick={onTriggerAction}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2" />
        </svg>
      </button>

      <button
        type="button"
        className="dock-btn"
        disabled={!canClone}
        title={canClone ? 'Nhân bản linh vật (tối đa 3)' : 'Đã đạt tối đa 3 linh vật'}
        aria-label="Nhân bản linh vật"
        onClick={onClonePet}
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
          <rect x="9" y="9" width="13" height="13" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      </button>

      <button
        type="button"
        className="dock-btn"
        title={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        aria-label={muted ? 'Bật âm thanh' : 'Tắt âm thanh'}
        onClick={onToggleMute}
      >
        {muted ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
      </button>

      <button
        type="button"
        className="dock-btn danger"
        title={isPrimarySlot ? 'Ẩn vào System Tray' : 'Đóng bản sao này'}
        aria-label={isPrimarySlot ? 'Ẩn vào System Tray' : 'Đóng bản sao'}
        onClick={onHideOrClose}
      >
        {isPrimarySlot ? (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="5" y1="15" x2="19" y2="15" />
          </svg>
        ) : (
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        )}
      </button>
    </div>
  );
};
