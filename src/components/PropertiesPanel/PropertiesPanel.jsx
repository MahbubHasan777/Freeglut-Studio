import React from 'react';
import { useEditor } from '../../store/EditorContext';
import { Icons } from '../Icons/Icons';
import './PropertiesPanel.css';

function PropertiesPanel() {
    const { state, actions } = useEditor();
    const selectedShapes = actions.getSelectedShapes();
    const selectedShape = selectedShapes.length === 1 ? selectedShapes[0] : null;
    const multiSelect = selectedShapes.length > 1;

    if (selectedShapes.length === 0) {
        return (
            <div className="properties-panel">
                <div className="panel-header">
                    <span className="panel-title">Properties</span>
                </div>
                <div className="properties-empty">
                    <Icons.Cursor />
                    <p>Select a shape to edit its properties</p>
                </div>
            </div>
        );
    }

    // Multi-select view
    if (multiSelect) {
        return (
            <div className="properties-panel">
                <div className="panel-header">
                    <span className="panel-title">Properties</span>
                    <button
                        className="panel-action-btn danger"
                        onClick={() => actions.deleteSelectedShapes()}
                        title="Delete Selected"
                    >
                        <Icons.Delete />
                    </button>
                </div>
                <div className="properties-content">
                    <div className="property-section">
                        <span className="shape-type-badge">{selectedShapes.length} SHAPES SELECTED</span>
                    </div>
                    <div className="multi-select-actions">
                        <button className="btn btn-secondary" onClick={() => actions.copyShapes()}>
                            <Icons.Copy /> Copy
                        </button>
                        <button className="btn btn-secondary" onClick={() => actions.duplicateShapes()}>
                            <Icons.Copy /> Duplicate
                        </button>
                    </div>
                    <div className="multi-select-hint">
                        <p>Use arrow keys to move</p>
                        <p>Shift+Arrow for 10x speed</p>
                    </div>
                </div>
            </div>
        );
    }

    const handleChange = (key, value) => {
        actions.updateShape(selectedShape.id, { [key]: value });
    };

    const handleNumberChange = (key, value) => {
        const num = parseFloat(value);
        if (!isNaN(num)) {
            handleChange(key, num);
        }
    };

    return (
        <div className="properties-panel">
            <div className="panel-header">
                <span className="panel-title">Properties</span>
                <button
                    className="panel-action-btn danger"
                    onClick={() => actions.deleteShape(selectedShape.id)}
                    title="Delete Shape"
                >
                    <Icons.Delete />
                </button>
            </div>

            <div className="properties-content">
                {/* Shape Type Badge */}
                <div className="property-section">
                    <span className="shape-type-badge">{selectedShape.type.toUpperCase()}</span>
                </div>

                {/* Position Properties */}
                {selectedShape.type === 'rectangle' && (
                    <PropertyGroup title="Position & Size">
                        <PropertyRow label="X">
                            <PropertyInput
                                value={selectedShape.x}
                                onChange={(v) => handleNumberChange('x', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Y">
                            <PropertyInput
                                value={selectedShape.y}
                                onChange={(v) => handleNumberChange('y', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Width">
                            <PropertyInput
                                value={selectedShape.width}
                                onChange={(v) => handleNumberChange('width', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Height">
                            <PropertyInput
                                value={selectedShape.height}
                                onChange={(v) => handleNumberChange('height', v)}
                            />
                        </PropertyRow>
                    </PropertyGroup>
                )}

                {(selectedShape.type === 'ellipse') && (
                    <PropertyGroup title="Position & Size">
                        <PropertyRow label="Center X">
                            <PropertyInput
                                value={selectedShape.cx}
                                onChange={(v) => handleNumberChange('cx', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Center Y">
                            <PropertyInput
                                value={selectedShape.cy}
                                onChange={(v) => handleNumberChange('cy', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Radius X">
                            <PropertyInput
                                value={selectedShape.rx}
                                onChange={(v) => handleNumberChange('rx', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Radius Y">
                            <PropertyInput
                                value={selectedShape.ry}
                                onChange={(v) => handleNumberChange('ry', v)}
                            />
                        </PropertyRow>
                    </PropertyGroup>
                )}

                {(selectedShape.type === 'circle' || selectedShape.type === 'arc') && (
                    <PropertyGroup title="Position & Size">
                        <PropertyRow label="Center X">
                            <PropertyInput
                                value={selectedShape.cx}
                                onChange={(v) => handleNumberChange('cx', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Center Y">
                            <PropertyInput
                                value={selectedShape.cy}
                                onChange={(v) => handleNumberChange('cy', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Radius">
                            <PropertyInput
                                value={selectedShape.radius}
                                onChange={(v) => handleNumberChange('radius', v)}
                            />
                        </PropertyRow>
                    </PropertyGroup>
                )}

                {selectedShape.type === 'arc' && (
                    <PropertyGroup title="Arc Angles">
                        <PropertyRow label="Start (°)">
                            <PropertyInput
                                value={Math.round((selectedShape.startAngle || 0) * 180 / Math.PI)}
                                onChange={(v) => handleNumberChange('startAngle', parseFloat(v) * Math.PI / 180)}
                            />
                        </PropertyRow>
                        <PropertyRow label="End (°)">
                            <PropertyInput
                                value={Math.round((selectedShape.endAngle || Math.PI) * 180 / Math.PI)}
                                onChange={(v) => handleNumberChange('endAngle', parseFloat(v) * Math.PI / 180)}
                            />
                        </PropertyRow>
                    </PropertyGroup>
                )}

                {selectedShape.type === 'line' && (
                    <PropertyGroup title="Endpoints">
                        <PropertyRow label="X1">
                            <PropertyInput
                                value={selectedShape.x1}
                                onChange={(v) => handleNumberChange('x1', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Y1">
                            <PropertyInput
                                value={selectedShape.y1}
                                onChange={(v) => handleNumberChange('y1', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="X2">
                            <PropertyInput
                                value={selectedShape.x2}
                                onChange={(v) => handleNumberChange('x2', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Y2">
                            <PropertyInput
                                value={selectedShape.y2}
                                onChange={(v) => handleNumberChange('y2', v)}
                            />
                        </PropertyRow>
                    </PropertyGroup>
                )}

                {selectedShape.type === 'text' && (
                    <PropertyGroup title="Text">
                        <PropertyRow label="Content" fullWidth>
                            <input
                                type="text"
                                value={selectedShape.text || ''}
                                onChange={(e) => handleChange('text', e.target.value)}
                                className="property-text-input"
                            />
                        </PropertyRow>
                        <PropertyRow label="X">
                            <PropertyInput
                                value={selectedShape.x}
                                onChange={(v) => handleNumberChange('x', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Y">
                            <PropertyInput
                                value={selectedShape.y}
                                onChange={(v) => handleNumberChange('y', v)}
                            />
                        </PropertyRow>
                        <PropertyRow label="Size">
                            <PropertyInput
                                value={selectedShape.fontSize || 16}
                                onChange={(v) => handleNumberChange('fontSize', v)}
                            />
                        </PropertyRow>
                    </PropertyGroup>
                )}

                {(selectedShape.type === 'polygon' || selectedShape.type === 'bezier' || selectedShape.type === 'quadBezier') && (
                    <PropertyGroup title="Points">
                        <div className="points-list">
                            {selectedShape.points?.map((point, index) => (
                                <div key={index} className="point-item">
                                    <span className="point-label">P{index + 1}</span>
                                    <PropertyInput
                                        value={point.x}
                                        onChange={(v) => {
                                            const newPoints = [...selectedShape.points];
                                            newPoints[index] = { ...point, x: parseFloat(v) || 0 };
                                            handleChange('points', newPoints);
                                        }}
                                    />
                                    <PropertyInput
                                        value={point.y}
                                        onChange={(v) => {
                                            const newPoints = [...selectedShape.points];
                                            newPoints[index] = { ...point, y: parseFloat(v) || 0 };
                                            handleChange('points', newPoints);
                                        }}
                                    />
                                </div>
                            ))}
                        </div>
                    </PropertyGroup>
                )}

                {/* Transform */}
                <PropertyGroup title="Transform">
                    <PropertyRow label="Rotation">
                        <PropertyInput
                            value={selectedShape.rotation || 0}
                            onChange={(v) => handleNumberChange('rotation', v)}
                            suffix="°"
                        />
                    </PropertyRow>
                </PropertyGroup>

                {/* Appearance */}
                <PropertyGroup title="Appearance">
                    <PropertyRow label="Fill">
                        <input
                            type="checkbox"
                            checked={selectedShape.fillEnabled}
                            onChange={(e) => handleChange('fillEnabled', e.target.checked)}
                            className="property-checkbox"
                        />
                        <input
                            type="color"
                            value={selectedShape.fillColor || '#3b82f6'}
                            onChange={(e) => handleChange('fillColor', e.target.value)}
                            className="property-color"
                            disabled={!selectedShape.fillEnabled}
                        />
                    </PropertyRow>
                    <PropertyRow label="Stroke">
                        <input
                            type="checkbox"
                            checked={selectedShape.strokeEnabled}
                            onChange={(e) => handleChange('strokeEnabled', e.target.checked)}
                            className="property-checkbox"
                        />
                        <input
                            type="color"
                            value={selectedShape.strokeColor || '#ffffff'}
                            onChange={(e) => handleChange('strokeColor', e.target.value)}
                            className="property-color"
                            disabled={!selectedShape.strokeEnabled}
                        />
                    </PropertyRow>
                    <PropertyRow label="Width">
                        <PropertyInput
                            value={selectedShape.strokeWidth || 2}
                            onChange={(v) => handleNumberChange('strokeWidth', v)}
                            min={1}
                            max={20}
                        />
                    </PropertyRow>
                </PropertyGroup>
            </div>
        </div>
    );
}

function PropertyGroup({ title, children }) {
    return (
        <div className="property-group">
            <div className="property-group-title">{title}</div>
            <div className="property-group-content">{children}</div>
        </div>
    );
}

function PropertyRow({ label, children, fullWidth }) {
    return (
        <div className={`property-row ${fullWidth ? 'full-width' : ''}`}>
            <label className="property-label">{label}</label>
            <div className="property-value">{children}</div>
        </div>
    );
}

function PropertyInput({ value, onChange, min, max, suffix }) {
    const displayValue = typeof value === 'number' ? value.toFixed(1) : value;

    return (
        <div className="property-input-wrapper">
            <input
                type="number"
                value={displayValue}
                onChange={(e) => onChange(e.target.value)}
                min={min}
                max={max}
                className="property-input"
            />
            {suffix && <span className="property-suffix">{suffix}</span>}
        </div>
    );
}

export default PropertiesPanel;
