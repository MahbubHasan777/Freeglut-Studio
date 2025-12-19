import React from 'react';
import { useEditor } from '../../store/EditorContext';
import { Icons } from '../Icons/Icons';
import './OrthoSettings.css';

function OrthoSettings() {
    const { state, actions } = useEditor();

    const handleOrthoChange = (key, value) => {
        const num = parseFloat(value);
        if (!isNaN(num)) {
            actions.setOrtho({ [key]: num });
        }
    };

    const handleWindowChange = (key, value) => {
        const num = parseInt(value);
        if (!isNaN(num) && num > 0) {
            actions.setWindowSize({ ...state.windowSize, [key]: num });
        }
    };

    const presets = [
        { name: '800x600', width: 800, height: 600, left: -400, right: 400, bottom: -300, top: 300 },
        { name: '1024x768', width: 1024, height: 768, left: -512, right: 512, bottom: -384, top: 384 },
        { name: '1280x720 (HD)', width: 1280, height: 720, left: -640, right: 640, bottom: -360, top: 360 },
        { name: '1920x1080 (FHD)', width: 1920, height: 1080, left: -960, right: 960, bottom: -540, top: 540 },
        { name: 'Square 600x600', width: 600, height: 600, left: -300, right: 300, bottom: -300, top: 300 },
    ];

    const applyPreset = (preset) => {
        actions.setWindowSize({ width: preset.width, height: preset.height });
        actions.setOrtho({ left: preset.left, right: preset.right, bottom: preset.bottom, top: preset.top });
    };

    return (
        <div className="modal-overlay" onClick={actions.toggleOrthoSettings}>
            <div className="modal ortho-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2 className="modal-title">
                        <Icons.Settings />
                        Viewport & Ortho Settings
                    </h2>
                    <button className="modal-close" onClick={actions.toggleOrthoSettings}>
                        <Icons.X />
                    </button>
                </div>

                <div className="modal-content">
                    {/* Window Size */}
                    <div className="settings-section">
                        <h3 className="settings-title">Window Size (glutInitWindowSize)</h3>
                        <div className="settings-grid">
                            <div className="setting-item">
                                <label>Width</label>
                                <input
                                    type="number"
                                    value={state.windowSize.width}
                                    onChange={(e) => handleWindowChange('width', e.target.value)}
                                    min={100}
                                    max={4096}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Height</label>
                                <input
                                    type="number"
                                    value={state.windowSize.height}
                                    onChange={(e) => handleWindowChange('height', e.target.value)}
                                    min={100}
                                    max={4096}
                                />
                            </div>
                        </div>
                    </div>

                    {/* Ortho Projection */}
                    <div className="settings-section">
                        <h3 className="settings-title">Orthographic Projection (gluOrtho2D)</h3>
                        <div className="settings-grid ortho-grid">
                            <div className="setting-item">
                                <label>Left</label>
                                <input
                                    type="number"
                                    value={state.ortho.left}
                                    onChange={(e) => handleOrthoChange('left', e.target.value)}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Right</label>
                                <input
                                    type="number"
                                    value={state.ortho.right}
                                    onChange={(e) => handleOrthoChange('right', e.target.value)}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Bottom</label>
                                <input
                                    type="number"
                                    value={state.ortho.bottom}
                                    onChange={(e) => handleOrthoChange('bottom', e.target.value)}
                                />
                            </div>
                            <div className="setting-item">
                                <label>Top</label>
                                <input
                                    type="number"
                                    value={state.ortho.top}
                                    onChange={(e) => handleOrthoChange('top', e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="ortho-visual">
                            <div className="ortho-diagram">
                                <span className="ortho-label top">{state.ortho.top}</span>
                                <span className="ortho-label left">{state.ortho.left}</span>
                                <span className="ortho-label right">{state.ortho.right}</span>
                                <span className="ortho-label bottom">{state.ortho.bottom}</span>
                                <div className="ortho-center">Origin (0,0)</div>
                            </div>
                        </div>
                    </div>

                    {/* Presets */}
                    <div className="settings-section">
                        <h3 className="settings-title">Presets</h3>
                        <div className="presets-list">
                            {presets.map((preset) => (
                                <button
                                    key={preset.name}
                                    className="preset-btn"
                                    onClick={() => applyPreset(preset)}
                                >
                                    {preset.name}
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Grid Settings */}
                    <div className="settings-section">
                        <h3 className="settings-title">Grid Settings</h3>
                        <div className="settings-grid">
                            <div className="setting-item">
                                <label>Grid Size</label>
                                <input
                                    type="number"
                                    value={state.viewport.gridSize}
                                    onChange={(e) => actions.setGridSize(parseInt(e.target.value) || 20)}
                                    min={5}
                                    max={100}
                                />
                            </div>
                            <div className="setting-item toggle">
                                <label>Snap to Grid</label>
                                <input
                                    type="checkbox"
                                    checked={state.viewport.snapToGrid}
                                    onChange={actions.toggleSnap}
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="modal-footer">
                    <button className="btn btn-secondary" onClick={actions.toggleOrthoSettings}>
                        Close
                    </button>
                </div>
            </div>
        </div>
    );
}

export default OrthoSettings;
