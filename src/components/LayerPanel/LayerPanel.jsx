import React, { useState } from 'react';
import { useEditor } from '../../store/EditorContext';
import { Icons } from '../Icons/Icons';
import './LayerPanel.css';

function LayerPanel() {
    const { state, actions } = useEditor();
    const [editingId, setEditingId] = useState(null);
    const [editName, setEditName] = useState('');
    const [draggedId, setDraggedId] = useState(null);
    const [expandedLayerId, setExpandedLayerId] = useState(null);
    const [copiedMessage, setCopiedMessage] = useState('');

    const handleDoubleClick = (layer) => {
        setEditingId(layer.id);
        setEditName(layer.name);
    };

    const handleNameSubmit = (layerId) => {
        if (editName.trim()) {
            actions.updateLayer(layerId, { name: editName.trim() });
        }
        setEditingId(null);
        setEditName('');
    };

    const handleKeyDown = (e, layerId) => {
        if (e.key === 'Enter') {
            handleNameSubmit(layerId);
        } else if (e.key === 'Escape') {
            setEditingId(null);
            setEditName('');
        }
    };

    const handleDragStart = (e, layerId) => {
        setDraggedId(layerId);
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e, layerId) => {
        e.preventDefault();
        if (draggedId === layerId) return;
    };

    const handleDrop = (e, targetId) => {
        e.preventDefault();
        if (!draggedId || draggedId === targetId) return;

        const layers = [...state.layers];
        const draggedIndex = layers.findIndex(l => l.id === draggedId);
        const targetIndex = layers.findIndex(l => l.id === targetId);

        const [draggedLayer] = layers.splice(draggedIndex, 1);
        layers.splice(targetIndex, 0, draggedLayer);

        actions.reorderLayers(layers);
        setDraggedId(null);
    };

    const handleDragEnd = () => {
        setDraggedId(null);
    };

    const getShapeCount = (layer) => {
        return layer.shapes.length;
    };

    const toggleLayerExpand = (e, layerId) => {
        e.stopPropagation();
        setExpandedLayerId(expandedLayerId === layerId ? null : layerId);
    };

    const copyLayerPoints = async (layer) => {
        const pointsData = [];

        for (const shape of layer.shapes) {
            const shapePoints = getShapePoints(shape);
            if (shapePoints.length > 0) {
                pointsData.push({
                    type: shape.type,
                    points: shapePoints
                });
            }
        }

        // Format as a readable set notation
        let copyText = `// Points from layer: ${layer.name}\n`;
        for (const item of pointsData) {
            copyText += `// ${item.type}:\n`;
            copyText += `{ ${item.points.map(p => `{${p.x.toFixed(1)}, ${p.y.toFixed(1)}}`).join(', ')} }\n`;
        }

        try {
            await navigator.clipboard.writeText(copyText);
            setCopiedMessage('Points copied!');
            setTimeout(() => setCopiedMessage(''), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const copyShapePoints = async (shape) => {
        const points = getShapePoints(shape);

        // Format as set notation
        let copyText = `// ${shape.type} points:\n`;
        copyText += `{ ${points.map(p => `{${p.x.toFixed(1)}, ${p.y.toFixed(1)}}`).join(', ')} }`;

        try {
            await navigator.clipboard.writeText(copyText);
            setCopiedMessage('Copied!');
            setTimeout(() => setCopiedMessage(''), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const getShapePoints = (shape) => {
        switch (shape.type) {
            case 'rectangle':
                return [
                    { x: shape.x, y: shape.y },
                    { x: shape.x + shape.width, y: shape.y },
                    { x: shape.x + shape.width, y: shape.y + shape.height },
                    { x: shape.x, y: shape.y + shape.height }
                ];
            case 'ellipse':
            case 'circle':
            case 'arc':
                return [{ x: shape.cx, y: shape.cy }];
            case 'line':
                return [
                    { x: shape.x1, y: shape.y1 },
                    { x: shape.x2, y: shape.y2 }
                ];
            case 'polygon':
            case 'bezier':
            case 'quadBezier':
            case 'bezierPath':
                return shape.points || [];
            case 'text':
                return [{ x: shape.x, y: shape.y }];
            default:
                return [];
        }
    };

    const getShapeLabel = (shape) => {
        switch (shape.type) {
            case 'rectangle': return 'Rect';
            case 'ellipse': return 'Ellipse';
            case 'circle': return 'Circle';
            case 'arc': return 'Arc';
            case 'line': return 'Line';
            case 'polygon': return `Polygon (${shape.points?.length || 0}pts)`;
            case 'bezier': return 'Bezier';
            case 'quadBezier': return 'QBezier';
            case 'bezierPath': return `BPath (${shape.points?.length || 0}pts)`;
            case 'text': return 'Text';
            default: return shape.type;
        }
    };

    return (
        <div className="layer-panel">
            <div className="panel-header">
                <span className="panel-title">
                    <Icons.Layers />
                    Layers
                </span>
                <button
                    className="panel-action-btn"
                    onClick={actions.addLayer}
                    title="Add Layer"
                >
                    <Icons.Plus />
                </button>
            </div>

            {/* Copied Message */}
            {copiedMessage && (
                <div className="copied-toast">{copiedMessage}</div>
            )}

            <div className="layer-list">
                {[...state.layers].reverse().map((layer) => (
                    <div key={layer.id} className="layer-wrapper">
                        <div
                            className={`layer-item ${state.activeLayerId === layer.id ? 'active' : ''} ${draggedId === layer.id ? 'dragging' : ''}`}
                            onClick={() => actions.setActiveLayer(layer.id)}
                            onDoubleClick={() => handleDoubleClick(layer)}
                            draggable
                            onDragStart={(e) => handleDragStart(e, layer.id)}
                            onDragOver={(e) => handleDragOver(e, layer.id)}
                            onDrop={(e) => handleDrop(e, layer.id)}
                            onDragEnd={handleDragEnd}
                        >
                            <button
                                className={`layer-expand ${expandedLayerId === layer.id ? 'expanded' : ''}`}
                                onClick={(e) => toggleLayerExpand(e, layer.id)}
                                title="Show shapes"
                            >
                                <Icons.ChevronRight />
                            </button>

                            <div className="layer-visibility">
                                <button
                                    className={`layer-toggle ${layer.visible ? 'visible' : ''}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        actions.updateLayer(layer.id, { visible: !layer.visible });
                                    }}
                                    title={layer.visible ? 'Hide Layer' : 'Show Layer'}
                                >
                                    {layer.visible ? <Icons.Eye /> : <Icons.EyeOff />}
                                </button>
                            </div>

                            <div className="layer-info">
                                {editingId === layer.id ? (
                                    <input
                                        type="text"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        onBlur={() => handleNameSubmit(layer.id)}
                                        onKeyDown={(e) => handleKeyDown(e, layer.id)}
                                        className="layer-name-input"
                                        autoFocus
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                ) : (
                                    <>
                                        <span className="layer-name">{layer.name}</span>
                                        <span className="layer-count">{getShapeCount(layer)} shapes</span>
                                    </>
                                )}
                            </div>

                            <div className="layer-actions">
                                <button
                                    className="layer-copy-btn"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        copyLayerPoints(layer);
                                    }}
                                    title="Copy All Points"
                                >
                                    <Icons.Copy />
                                </button>

                                <button
                                    className={`layer-toggle ${layer.locked ? 'locked' : ''}`}
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        actions.updateLayer(layer.id, { locked: !layer.locked });
                                    }}
                                    title={layer.locked ? 'Unlock Layer' : 'Lock Layer'}
                                >
                                    {layer.locked ? <Icons.Lock /> : <Icons.Unlock />}
                                </button>

                                <button
                                    className="layer-delete"
                                    onClick={(e) => {
                                        e.stopPropagation();
                                        if (state.layers.length > 1) {
                                            actions.deleteLayer(layer.id);
                                        }
                                    }}
                                    disabled={state.layers.length <= 1}
                                    title="Delete Layer"
                                >
                                    <Icons.Delete />
                                </button>
                            </div>
                        </div>

                        {/* Shapes list (expanded) */}
                        {expandedLayerId === layer.id && layer.shapes.length > 0 && (
                            <div className="layer-shapes">
                                {layer.shapes.map((shape) => (
                                    <div
                                        key={shape.id}
                                        className={`shape-item ${state.selectedShapeIds.includes(shape.id) ? 'selected' : ''} ${shape.visible === false ? 'hidden-shape' : ''}`}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            if (e.ctrlKey) {
                                                actions.toggleShapeSelection(shape.id);
                                            } else {
                                                actions.selectShape(shape.id);
                                            }
                                        }}
                                    >
                                        <button
                                            className={`shape-visibility-btn ${shape.visible !== false ? 'visible' : ''}`}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                actions.toggleShapeVisibility(shape.id);
                                            }}
                                            title={shape.visible !== false ? 'Hide Shape' : 'Show Shape'}
                                        >
                                            {shape.visible !== false ? <Icons.Eye /> : <Icons.EyeOff />}
                                        </button>
                                        <span
                                            className="shape-color"
                                            style={{ backgroundColor: shape.fillColor || '#3b82f6' }}
                                        />
                                        <span className="shape-label">{getShapeLabel(shape)}</span>
                                        <button
                                            className="shape-copy-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                actions.selectShape(shape.id);
                                                actions.duplicateShapes();
                                            }}
                                            title="Duplicate"
                                        >
                                            <Icons.Copy />
                                        </button>
                                        <button
                                            className="shape-delete-btn"
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                actions.deleteShape(shape.id);
                                            }}
                                            title="Delete"
                                        >
                                            <Icons.Delete />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {/* Background Image Controls */}
            {state.backgroundImage && (
                <div className="background-controls">
                    <div className="panel-header small">
                        <span className="panel-title">Background</span>
                        <button
                            className="panel-action-btn"
                            onClick={() => actions.setBackgroundImage(null)}
                            title="Remove Background"
                        >
                            <Icons.X />
                        </button>
                    </div>

                    <div className="background-opacity">
                        <label className="opacity-label">Opacity</label>
                        <input
                            type="range"
                            min="0"
                            max="1"
                            step="0.05"
                            value={state.backgroundOpacity}
                            onChange={(e) => actions.setBackgroundOpacity(parseFloat(e.target.value))}
                            className="opacity-slider"
                        />
                        <span className="opacity-value">{Math.round(state.backgroundOpacity * 100)}%</span>
                    </div>
                </div>
            )}
        </div>
    );
}

export default LayerPanel;
