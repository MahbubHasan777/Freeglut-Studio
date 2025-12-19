import React from 'react';

// Icon component using inline SVGs for tool buttons
export const Icons = {
    // Selection & Navigation
    Cursor: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M4 4l16 8-8 3-3 8z" />
        </svg>
    ),

    Move: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M12 2v20M2 12h20M5 5l2 2M17 5l-2 2M5 19l2-2M17 19l-2-2" />
        </svg>
    ),

    Hand: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M18 11V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v0M14 10V4a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v2" />
            <path d="M10 10.5V6a2 2 0 0 0-2-2v0a2 2 0 0 0-2 2v8" />
            <path d="M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15" />
        </svg>
    ),

    // Shapes
    Square: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" />
        </svg>
    ),

    Circle: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
        </svg>
    ),

    Triangle: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M12 3l9 18H3z" />
        </svg>
    ),

    Line: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <line x1="4" y1="20" x2="20" y2="4" />
        </svg>
    ),

    Polygon: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M12 2l8 6-3 10H7L4 8z" />
        </svg>
    ),

    Arc: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M4 12a8 8 0 0 1 16 0" fill="none" />
        </svg>
    ),

    Bezier: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M4 20C4 12 8 4 20 4" fill="none" />
            <circle cx="4" cy="20" r="2" fill="currentColor" />
            <circle cx="20" cy="4" r="2" fill="currentColor" />
            <circle cx="8" cy="12" r="1.5" fill="currentColor" />
        </svg>
    ),

    QuadBezier: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M4 20Q12 4 20 20" fill="none" />
            <circle cx="4" cy="20" r="2" fill="currentColor" />
            <circle cx="20" cy="20" r="2" fill="currentColor" />
            <circle cx="12" cy="4" r="1.5" fill="currentColor" />
        </svg>
    ),

    Text: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M4 6V4h16v2M12 4v16M9 20h6" />
        </svg>
    ),

    Pen: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M12 19l7-7 3 3-7 7-3-3z" />
            <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
            <path d="M2 2l7.586 7.586" />
            <circle cx="11" cy="11" r="2" />
        </svg>
    ),

    // Actions
    Undo: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M3 10h10a5 5 0 0 1 5 5v2" />
            <path d="M7 6l-4 4 4 4" />
        </svg>
    ),

    Redo: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M21 10H11a5 5 0 0 0-5 5v2" />
            <path d="M17 6l4 4-4 4" />
        </svg>
    ),

    Delete: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M3 6h18M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            <line x1="10" y1="11" x2="10" y2="17" />
            <line x1="14" y1="11" x2="14" y2="17" />
        </svg>
    ),

    Copy: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <rect x="9" y="9" width="13" height="13" rx="2" />
            <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
    ),

    // View
    ZoomIn: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="11" y1="8" x2="11" y2="14" />
            <line x1="8" y1="11" x2="14" y2="11" />
        </svg>
    ),

    ZoomOut: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <line x1="8" y1="11" x2="14" y2="11" />
        </svg>
    ),

    ZoomReset: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <circle cx="11" cy="11" r="8" />
            <line x1="21" y1="21" x2="16.65" y2="16.65" />
            <text x="11" y="14" fontSize="8" textAnchor="middle" fill="currentColor">1:1</text>
        </svg>
    ),

    Grid: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <line x1="3" y1="9" x2="21" y2="9" />
            <line x1="3" y1="15" x2="21" y2="15" />
            <line x1="9" y1="3" x2="9" y2="21" />
            <line x1="15" y1="3" x2="15" y2="21" />
        </svg>
    ),

    // Layers
    Layers: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
        </svg>
    ),

    Plus: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    ),

    Minus: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
    ),

    Eye: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
            <circle cx="12" cy="12" r="3" />
        </svg>
    ),

    EyeOff: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
            <line x1="1" y1="1" x2="23" y2="23" />
        </svg>
    ),

    Lock: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 10 0v4" />
        </svg>
    ),

    Unlock: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
            <path d="M7 11V7a5 5 0 0 1 9.9-1" />
        </svg>
    ),

    // File Operations
    Image: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <path d="M21 15l-5-5L5 21" />
        </svg>
    ),

    Code: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <polyline points="16 18 22 12 16 6" />
            <polyline points="8 6 2 12 8 18" />
        </svg>
    ),

    Download: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="7 10 12 15 17 10" />
            <line x1="12" y1="15" x2="12" y2="3" />
        </svg>
    ),

    Upload: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
            <polyline points="17 8 12 3 7 8" />
            <line x1="12" y1="3" x2="12" y2="15" />
        </svg>
    ),

    Save: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
            <polyline points="17 21 17 13 7 13 7 21" />
            <polyline points="7 3 7 8 15 8" />
        </svg>
    ),

    // Settings
    Settings: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="3" />
            <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
        </svg>
    ),

    Crosshair: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10" />
            <line x1="22" y1="12" x2="18" y2="12" />
            <line x1="6" y1="12" x2="2" y2="12" />
            <line x1="12" y1="6" x2="12" y2="2" />
            <line x1="12" y1="22" x2="12" y2="18" />
        </svg>
    ),

    // Misc
    X: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
    ),

    Check: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <polyline points="20 6 9 17 4 12" />
        </svg>
    ),

    ChevronDown: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <polyline points="6 9 12 15 18 9" />
        </svg>
    ),

    ChevronUp: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <polyline points="18 15 12 9 6 15" />
        </svg>
    ),

    ChevronRight: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <polyline points="9 18 15 12 9 6" />
        </svg>
    ),

    Menu: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <line x1="3" y1="12" x2="21" y2="12" />
            <line x1="3" y1="6" x2="21" y2="6" />
            <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
    ),

    MoreVertical: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="1" />
            <circle cx="12" cy="5" r="1" />
            <circle cx="12" cy="19" r="1" />
        </svg>
    ),

    Rotate: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M23 4v6h-6" />
            <path d="M1 20v-6h6" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
        </svg>
    ),

    Scale: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M21 3H3v18h18V3z" />
            <path d="M15 3v6h6" />
            <path d="M9 21v-6H3" />
        </svg>
    ),

    FitToScreen: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M8 3H5a2 2 0 0 0-2 2v3" />
            <path d="M21 8V5a2 2 0 0 0-2-2h-3" />
            <path d="M3 16v3a2 2 0 0 0 2 2h3" />
            <path d="M16 21h3a2 2 0 0 0 2-2v-3" />
        </svg>
    ),

    Magnet: () => (
        <svg className="icon" viewBox="0 0 24 24">
            <path d="M6 15a6 6 0 0 0 12 0" />
            <path d="M6 15V4h4v11" />
            <path d="M18 15V4h-4v11" />
            <line x1="6" y1="4" x2="10" y2="4" />
            <line x1="14" y1="4" x2="18" y2="4" />
        </svg>
    )
};

export default Icons;
