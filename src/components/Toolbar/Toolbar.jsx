import React, { useRef } from 'react';
import { useEditor } from '../../store/EditorContext';
import { Icons } from '../Icons/Icons';
import './Toolbar.css';

// Tool definitions
const tools = [
    { id: 'select', icon: 'Cursor', tooltip: 'Select (V)', group: 'selection' },
    { id: 'pan', icon: 'Hand', tooltip: 'Pan (H)', group: 'selection' },
    { id: 'divider1', type: 'divider' },
    { id: 'rectangle', icon: 'Square', tooltip: 'Rectangle (R)', group: 'shapes' },
    { id: 'ellipse', icon: 'Circle', tooltip: 'Ellipse (E)', group: 'shapes' },
    { id: 'circle', icon: 'Circle', tooltip: 'Circle (C)', subIcon: true, group: 'shapes' },
    { id: 'line', icon: 'Line', tooltip: 'Line (L)', group: 'shapes' },
    { id: 'polygon', icon: 'Polygon', tooltip: 'Polygon (P)', group: 'shapes' },
    { id: 'divider2', type: 'divider' },
    { id: 'arc', icon: 'Arc', tooltip: 'Arc (A)', group: 'curves' },
    { id: 'bezier', icon: 'Bezier', tooltip: 'Cubic Bezier (B)', group: 'curves' },
    { id: 'quadBezier', icon: 'QuadBezier', tooltip: 'Quad Bezier', group: 'curves' },
    { id: 'bezierPath', icon: 'Pen', tooltip: 'Bezier Path Fill (F)', group: 'curves' },
    { id: 'divider3', type: 'divider' },
    { id: 'text', icon: 'Text', tooltip: 'Text (T)', group: 'other' }
];

function Toolbar() {
    const { state, actions, dispatch } = useEditor();
    const fileInputRef = useRef(null);
    const projectInputRef = useRef(null);

    const handleImageImport = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                actions.setBackgroundImage(event.target.result);
            };
            reader.readAsDataURL(file);
        }
        e.target.value = '';
    };

    const handleZoomIn = () => {
        actions.setZoom(Math.min(5, state.viewport.zoom * 1.2));
    };

    const handleZoomOut = () => {
        actions.setZoom(Math.max(0.1, state.viewport.zoom / 1.2));
    };

    const handleZoomReset = () => {
        actions.setZoom(1);
        actions.setPan(0, 0);
    };

    const handleSaveProject = () => {
        const projectData = {
            version: '1.0',
            layers: state.layers,
            ortho: state.ortho,
            windowSize: state.windowSize,
            backgroundImage: state.backgroundImage,
            backgroundOpacity: state.backgroundOpacity,
            viewport: state.viewport
        };

        const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'freeglut-project.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleLoadProject = (e) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                try {
                    const projectData = JSON.parse(event.target.result);

                    // Validate and load project
                    if (projectData.layers && Array.isArray(projectData.layers)) {
                        dispatch({
                            type: 'LOAD_STATE',
                            payload: {
                                layers: projectData.layers,
                                activeLayerId: projectData.layers[0]?.id || 'layer-1',
                                selectedShapeId: null,
                                ortho: projectData.ortho || state.ortho,
                                windowSize: projectData.windowSize || state.windowSize,
                                backgroundImage: projectData.backgroundImage || null,
                                backgroundOpacity: projectData.backgroundOpacity ?? 0.5,
                                viewport: projectData.viewport || state.viewport,
                                history: [],
                                historyIndex: -1
                            }
                        });
                    } else {
                        alert('Invalid project file format');
                    }
                } catch (err) {
                    console.error('Failed to load project:', err);
                    alert('Failed to load project file');
                }
            };
            reader.readAsText(file);
        }
        e.target.value = '';
    };

    return (
        <div className="toolbar">
            {/* Logo */}
            <div className="toolbar-logo">
                <span className="logo-icon">GL</span>
                <span className="logo-text">FreeGLUT Studio</span>
            </div>

            <div className="toolbar-divider" />

            {/* Drawing Tools */}
            <div className="toolbar-group">
                {tools.map((tool) => {
                    if (tool.type === 'divider') {
                        return <div key={tool.id} className="toolbar-divider" />;
                    }

                    const IconComponent = Icons[tool.icon];
                    return (
                        <button
                            key={tool.id}
                            className={`toolbar-btn ${state.activeTool === tool.id ? 'active' : ''}`}
                            onClick={() => actions.setActiveTool(tool.id)}
                            title={tool.tooltip}
                        >
                            {IconComponent && <IconComponent />}
                        </button>
                    );
                })}
            </div>

            <div className="toolbar-divider" />

            {/* Colors */}
            <div className="toolbar-group">
                <div className="color-picker-group">
                    <label className="color-label">Fill</label>
                    <div className="color-picker-wrapper">
                        <input
                            type="checkbox"
                            checked={state.toolOptions.fillEnabled}
                            onChange={(e) => actions.setToolOptions({ fillEnabled: e.target.checked })}
                            className="color-toggle"
                        />
                        <input
                            type="color"
                            value={state.toolOptions.fillColor}
                            onChange={(e) => actions.setToolOptions({ fillColor: e.target.value })}
                            className="color-input"
                            disabled={!state.toolOptions.fillEnabled}
                        />
                    </div>
                </div>

                <div className="color-picker-group">
                    <label className="color-label">Stroke</label>
                    <div className="color-picker-wrapper">
                        <input
                            type="checkbox"
                            checked={state.toolOptions.strokeEnabled}
                            onChange={(e) => actions.setToolOptions({ strokeEnabled: e.target.checked })}
                            className="color-toggle"
                        />
                        <input
                            type="color"
                            value={state.toolOptions.strokeColor}
                            onChange={(e) => actions.setToolOptions({ strokeColor: e.target.value })}
                            className="color-input"
                            disabled={!state.toolOptions.strokeEnabled}
                        />
                    </div>
                </div>

                <div className="stroke-width-group">
                    <label className="color-label">Width</label>
                    <input
                        type="number"
                        min="1"
                        max="20"
                        value={state.toolOptions.strokeWidth}
                        onChange={(e) => actions.setToolOptions({ strokeWidth: parseInt(e.target.value) || 1 })}
                        className="stroke-width-input"
                    />
                </div>
            </div>

            <div className="toolbar-spacer" />

            {/* View Controls */}
            <div className="toolbar-group">
                <button
                    className={`toolbar-btn ${state.viewport.showGrid ? 'active' : ''}`}
                    onClick={actions.toggleGrid}
                    title="Toggle Grid (G)"
                >
                    <Icons.Grid />
                </button>

                <button
                    className={`toolbar-btn ${state.viewport.snapToGrid ? 'active' : ''}`}
                    onClick={actions.toggleSnap}
                    title="Snap to Grid"
                >
                    <Icons.Magnet />
                </button>

                <div className="toolbar-divider" />

                <button className="toolbar-btn" onClick={handleZoomOut} title="Zoom Out">
                    <Icons.ZoomOut />
                </button>

                <span className="zoom-display">{Math.round(state.viewport.zoom * 100)}%</span>

                <button className="toolbar-btn" onClick={handleZoomIn} title="Zoom In">
                    <Icons.ZoomIn />
                </button>

                <button className="toolbar-btn" onClick={handleZoomReset} title="Reset View">
                    <Icons.FitToScreen />
                </button>
            </div>

            <div className="toolbar-divider" />

            {/* History */}
            <div className="toolbar-group">
                <button
                    className="toolbar-btn"
                    onClick={actions.undo}
                    disabled={state.historyIndex < 0}
                    title="Undo (Ctrl+Z)"
                >
                    <Icons.Undo />
                </button>

                <button
                    className="toolbar-btn"
                    onClick={actions.redo}
                    disabled={state.historyIndex >= state.history.length - 1}
                    title="Redo (Ctrl+Y)"
                >
                    <Icons.Redo />
                </button>
            </div>

            <div className="toolbar-divider" />

            {/* File Operations */}
            <div className="toolbar-group">
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleImageImport}
                    style={{ display: 'none' }}
                />

                <input
                    ref={projectInputRef}
                    type="file"
                    accept=".json"
                    onChange={handleLoadProject}
                    style={{ display: 'none' }}
                />

                <button
                    className="toolbar-btn"
                    onClick={handleSaveProject}
                    title="Save Project"
                >
                    <Icons.Save />
                </button>

                <button
                    className="toolbar-btn"
                    onClick={() => projectInputRef.current?.click()}
                    title="Load Project"
                >
                    <Icons.Upload />
                </button>

                <div className="toolbar-divider" />

                <button
                    className="toolbar-btn"
                    onClick={() => fileInputRef.current?.click()}
                    title="Import Background Image"
                >
                    <Icons.Image />
                </button>

                <button
                    className="toolbar-btn"
                    onClick={actions.toggleOrthoSettings}
                    title="Ortho Settings"
                >
                    <Icons.Settings />
                </button>

                <button
                    className="toolbar-btn primary"
                    onClick={actions.toggleCodePreview}
                    title="Generate Code"
                >
                    <Icons.Code />
                    <span>Generate</span>
                </button>
            </div>
        </div>
    );
}

export default Toolbar;
