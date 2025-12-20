import React, { useRef, useEffect, useState, useCallback } from 'react';
import { useEditor } from '../../store/EditorContext';
import { renderShape, renderTransformHandles, renderGrid } from './CanvasRenderer';
import './Canvas.css';

function Canvas() {
    const canvasRef = useRef(null);
    const containerRef = useRef(null);
    const backgroundImageRef = useRef(null);
    const backgroundImageSrcRef = useRef(null);
    const { state, actions } = useEditor();
    const [canvasSize, setCanvasSize] = useState({ width: 800, height: 600 });
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
    const [isDrawing, setIsDrawing] = useState(false);
    const [drawingShape, setDrawingShape] = useState(null);
    const [isPanning, setIsPanning] = useState(false);
    const [dragStart, setDragStart] = useState(null);
    const [transformMode, setTransformMode] = useState(null); // 'move', 'rotate', 'scale-*'
    const [polygonPoints, setPolygonPoints] = useState([]);
    const [bezierPoints, setBezierPoints] = useState([]);
    const [imageLoaded, setImageLoaded] = useState(false);

    // Load background image when it changes
    useEffect(() => {
        if (state.backgroundImage && state.backgroundImage !== backgroundImageSrcRef.current) {
            backgroundImageSrcRef.current = state.backgroundImage;
            const img = new Image();
            img.onload = () => {
                backgroundImageRef.current = img;
                setImageLoaded(true);
            };
            img.src = state.backgroundImage;
        } else if (!state.backgroundImage) {
            backgroundImageRef.current = null;
            backgroundImageSrcRef.current = null;
            setImageLoaded(false);
        }
    }, [state.backgroundImage]);

    // Resize observer
    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;

        const observer = new ResizeObserver((entries) => {
            for (const entry of entries) {
                setCanvasSize({
                    width: entry.contentRect.width,
                    height: entry.contentRect.height
                });
            }
        });

        observer.observe(container);
        return () => observer.disconnect();
    }, []);

    // Convert screen coordinates to canvas coordinates
    const screenToCanvas = useCallback((screenX, screenY) => {
        const { zoom, panX, panY } = state.viewport;
        const { ortho, windowSize } = state;

        // Get canvas center
        const centerX = canvasSize.width / 2;
        const centerY = canvasSize.height / 2;

        // Transform screen coords to ortho coords
        const orthoWidth = ortho.right - ortho.left;
        const orthoHeight = ortho.top - ortho.bottom;

        // Scale factor to fit ortho in canvas
        const scaleX = canvasSize.width / orthoWidth;
        const scaleY = canvasSize.height / orthoHeight;
        const scale = Math.min(scaleX, scaleY) * zoom;

        // Calculate position in ortho coordinates
        const x = (screenX - centerX - panX) / scale + (ortho.left + ortho.right) / 2;
        const y = -(screenY - centerY - panY) / scale + (ortho.top + ortho.bottom) / 2;

        return { x, y };
    }, [state.viewport, state.ortho, canvasSize]);

    // Convert canvas coordinates to screen coordinates
    const canvasToScreen = useCallback((canvasX, canvasY) => {
        const { zoom, panX, panY } = state.viewport;
        const { ortho } = state;

        const centerX = canvasSize.width / 2;
        const centerY = canvasSize.height / 2;

        const orthoWidth = ortho.right - ortho.left;
        const orthoHeight = ortho.top - ortho.bottom;

        const scaleX = canvasSize.width / orthoWidth;
        const scaleY = canvasSize.height / orthoHeight;
        const scale = Math.min(scaleX, scaleY) * zoom;

        const screenX = (canvasX - (ortho.left + ortho.right) / 2) * scale + centerX + panX;
        const screenY = -(canvasY - (ortho.top + ortho.bottom) / 2) * scale + centerY + panY;

        return { x: screenX, y: screenY };
    }, [state.viewport, state.ortho, canvasSize]);

    // Snap to grid helper
    const snapToGrid = useCallback((pos) => {
        if (!state.viewport.snapToGrid) return pos;
        const gridSize = state.viewport.gridSize;
        return {
            x: Math.round(pos.x / gridSize) * gridSize,
            y: Math.round(pos.y / gridSize) * gridSize
        };
    }, [state.viewport.snapToGrid, state.viewport.gridSize]);

    // Find shape at position
    const findShapeAtPosition = useCallback((pos) => {
        const allShapes = [];
        for (let i = state.layers.length - 1; i >= 0; i--) {
            const layer = state.layers[i];
            if (!layer.visible || layer.locked) continue;

            for (let j = layer.shapes.length - 1; j >= 0; j--) {
                const shape = layer.shapes[j];
                // Skip hidden shapes
                if (shape.visible === false) continue;
                if (isPointInShape(pos, shape)) {
                    return { shape, layerId: layer.id };
                }
            }
        }
        return null;
    }, [state.layers]);

    // Check if point is in shape
    const isPointInShape = (pos, shape) => {
        const padding = 5;

        switch (shape.type) {
            case 'rectangle': {
                const left = Math.min(shape.x, shape.x + shape.width);
                const right = Math.max(shape.x, shape.x + shape.width);
                const top = Math.max(shape.y, shape.y + shape.height);
                const bottom = Math.min(shape.y, shape.y + shape.height);
                return pos.x >= left - padding && pos.x <= right + padding &&
                    pos.y >= bottom - padding && pos.y <= top + padding;
            }

            case 'ellipse':
            case 'circle': {
                const dx = pos.x - shape.cx;
                const dy = pos.y - shape.cy;
                const rx = shape.rx || shape.radius;
                const ry = shape.ry || shape.radius;
                return (dx * dx) / ((rx + padding) * (rx + padding)) +
                    (dy * dy) / ((ry + padding) * (ry + padding)) <= 1;
            }

            case 'line': {
                const dist = pointToLineDistance(pos, shape.x1, shape.y1, shape.x2, shape.y2);
                return dist <= padding + shape.strokeWidth / 2;
            }

            case 'polygon':
            case 'bezier':
            case 'quadBezier':
            case 'arc': {
                // Simplified bounding box check
                if (shape.points && shape.points.length > 0) {
                    const xs = shape.points.map(p => p.x);
                    const ys = shape.points.map(p => p.y);
                    const minX = Math.min(...xs) - padding;
                    const maxX = Math.max(...xs) + padding;
                    const minY = Math.min(...ys) - padding;
                    const maxY = Math.max(...ys) + padding;
                    return pos.x >= minX && pos.x <= maxX && pos.y >= minY && pos.y <= maxY;
                }
                return false;
            }

            case 'text': {
                // Approximate text bounds
                const width = (shape.text?.length || 1) * (shape.fontSize || 16) * 0.6;
                const height = (shape.fontSize || 16);
                return pos.x >= shape.x - padding && pos.x <= shape.x + width + padding &&
                    pos.y >= shape.y - height - padding && pos.y <= shape.y + padding;
            }

            default:
                return false;
        }
    };

    // Point to line distance
    const pointToLineDistance = (point, x1, y1, x2, y2) => {
        const A = point.x - x1;
        const B = point.y - y1;
        const C = x2 - x1;
        const D = y2 - y1;

        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;

        if (lenSq !== 0) param = dot / lenSq;

        let xx, yy;

        if (param < 0) {
            xx = x1;
            yy = y1;
        } else if (param > 1) {
            xx = x2;
            yy = y2;
        } else {
            xx = x1 + param * C;
            yy = y1 + param * D;
        }

        const dx = point.x - xx;
        const dy = point.y - yy;
        return Math.sqrt(dx * dx + dy * dy);
    };

    // Mouse event handlers
    const handleMouseDown = (e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const pos = screenToCanvas(screenX, screenY);
        const snappedPos = snapToGrid(pos);

        // Middle mouse button for panning
        if (e.button === 1) {
            e.preventDefault();
            setIsPanning(true);
            setDragStart({ x: e.clientX, y: e.clientY });
            return;
        }

        // Right click to cancel
        if (e.button === 2) {
            setIsDrawing(false);
            setDrawingShape(null);
            setPolygonPoints([]);
            setBezierPoints([]);
            return;
        }

        switch (state.activeTool) {
            case 'select': {
                const found = findShapeAtPosition(pos);
                if (found) {
                    if (e.ctrlKey) {
                        // Ctrl+click to toggle selection
                        actions.toggleShapeSelection(found.shape.id);
                    } else {
                        actions.selectShape(found.shape.id);
                        actions.setActiveLayer(found.layerId);
                    }
                    setTransformMode('move');
                    setDragStart(pos);
                } else {
                    actions.deselectAll();
                }
                break;
            }

            case 'pan': {
                setIsPanning(true);
                setDragStart({ x: e.clientX, y: e.clientY });
                break;
            }

            case 'rectangle': {
                setIsDrawing(true);
                setDrawingShape({
                    type: 'rectangle',
                    x: snappedPos.x,
                    y: snappedPos.y,
                    width: 0,
                    height: 0
                });
                setDragStart(snappedPos);
                break;
            }

            case 'ellipse': {
                setIsDrawing(true);
                setDrawingShape({
                    type: 'ellipse',
                    cx: snappedPos.x,
                    cy: snappedPos.y,
                    rx: 0,
                    ry: 0
                });
                setDragStart(snappedPos);
                break;
            }

            case 'circle': {
                setIsDrawing(true);
                setDrawingShape({
                    type: 'circle',
                    cx: snappedPos.x,
                    cy: snappedPos.y,
                    radius: 0
                });
                setDragStart(snappedPos);
                break;
            }

            case 'line': {
                setIsDrawing(true);
                setDrawingShape({
                    type: 'line',
                    x1: snappedPos.x,
                    y1: snappedPos.y,
                    x2: snappedPos.x,
                    y2: snappedPos.y
                });
                break;
            }

            case 'polygon': {
                if (polygonPoints.length === 0) {
                    setPolygonPoints([snappedPos]);
                    setDrawingShape({
                        type: 'polygon',
                        points: [snappedPos]
                    });
                } else {
                    // Check if closing polygon (clicked near first point)
                    const first = polygonPoints[0];
                    const dist = Math.sqrt((snappedPos.x - first.x) ** 2 + (snappedPos.y - first.y) ** 2);

                    if (dist < 10 && polygonPoints.length >= 3) {
                        // Close polygon
                        actions.addShape({
                            type: 'polygon',
                            points: [...polygonPoints]
                        });
                        setPolygonPoints([]);
                        setDrawingShape(null);
                    } else {
                        // Add point
                        const newPoints = [...polygonPoints, snappedPos];
                        setPolygonPoints(newPoints);
                        setDrawingShape({
                            type: 'polygon',
                            points: newPoints
                        });
                    }
                }
                break;
            }

            case 'arc': {
                if (!dragStart) {
                    setDragStart(snappedPos);
                    setDrawingShape({
                        type: 'arc',
                        cx: snappedPos.x,
                        cy: snappedPos.y,
                        radius: 0,
                        startAngle: 0,
                        endAngle: Math.PI
                    });
                    setIsDrawing(true);
                }
                break;
            }

            case 'bezier': {
                const newPoints = [...bezierPoints, snappedPos];
                setBezierPoints(newPoints);
                setDrawingShape({
                    type: 'bezier',
                    points: newPoints
                });

                if (newPoints.length === 4) {
                    actions.addShape({
                        type: 'bezier',
                        points: newPoints
                    });
                    setBezierPoints([]);
                    setDrawingShape(null);
                }
                break;
            }

            case 'quadBezier': {
                const newPoints = [...bezierPoints, snappedPos];
                setBezierPoints(newPoints);
                setDrawingShape({
                    type: 'quadBezier',
                    points: newPoints
                });

                if (newPoints.length === 3) {
                    actions.addShape({
                        type: 'quadBezier',
                        points: newPoints
                    });
                    setBezierPoints([]);
                    setDrawingShape(null);
                }
                break;
            }

            case 'bezierPath': {
                // Bezier path: click to add points, every 3 points after the first creates a new bezier segment
                // Double-click or click near start to close and fill
                const newPoints = [...bezierPoints, snappedPos];
                setBezierPoints(newPoints);
                setDrawingShape({
                    type: 'bezierPath',
                    points: newPoints
                });

                // Check if closing path (clicked near first point) - need at least 4 points (1 start + 3 for one bezier)
                if (bezierPoints.length >= 4) {
                    const first = bezierPoints[0];
                    const dist = Math.sqrt((snappedPos.x - first.x) ** 2 + (snappedPos.y - first.y) ** 2);
                    if (dist < 15) {
                        // Close the path
                        actions.addShape({
                            type: 'bezierPath',
                            points: bezierPoints, // Don't include the closing click
                            closed: true
                        });
                        setBezierPoints([]);
                        setDrawingShape(null);
                    }
                }
                break;
            }

            case 'text': {
                const text = prompt('Enter text:');
                if (text) {
                    actions.addShape({
                        type: 'text',
                        x: snappedPos.x,
                        y: snappedPos.y,
                        text: text,
                        fontSize: 24,
                        fontFamily: 'Arial'
                    });
                }
                break;
            }
        }
    };

    const handleMouseMove = (e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const pos = screenToCanvas(screenX, screenY);
        const snappedPos = snapToGrid(pos);

        setMousePos(snappedPos);

        // Handle panning
        if (isPanning && dragStart) {
            const dx = e.clientX - dragStart.x;
            const dy = e.clientY - dragStart.y;
            actions.setPan(state.viewport.panX + dx, state.viewport.panY + dy);
            setDragStart({ x: e.clientX, y: e.clientY });
            return;
        }

        // Handle shape transformation (move all selected shapes)
        if (transformMode === 'move' && dragStart && state.selectedShapeIds.length > 0) {
            const dx = pos.x - dragStart.x;
            const dy = pos.y - dragStart.y;

            // Move all selected shapes
            actions.moveSelectedShapes(dx, dy);
            setDragStart(pos);
            return;
        }

        // Handle drawing preview
        if (isDrawing && drawingShape) {
            switch (drawingShape.type) {
                case 'rectangle': {
                    setDrawingShape({
                        ...drawingShape,
                        width: snappedPos.x - dragStart.x,
                        height: snappedPos.y - dragStart.y
                    });
                    break;
                }

                case 'ellipse': {
                    const rx = Math.abs(snappedPos.x - dragStart.x);
                    const ry = Math.abs(snappedPos.y - dragStart.y);
                    setDrawingShape({
                        ...drawingShape,
                        rx,
                        ry
                    });
                    break;
                }

                case 'circle': {
                    const dx = snappedPos.x - dragStart.x;
                    const dy = snappedPos.y - dragStart.y;
                    const radius = Math.sqrt(dx * dx + dy * dy);
                    setDrawingShape({
                        ...drawingShape,
                        radius
                    });
                    break;
                }

                case 'line': {
                    setDrawingShape({
                        ...drawingShape,
                        x2: snappedPos.x,
                        y2: snappedPos.y
                    });
                    break;
                }

                case 'arc': {
                    const dx = snappedPos.x - dragStart.x;
                    const dy = snappedPos.y - dragStart.y;
                    const radius = Math.sqrt(dx * dx + dy * dy);
                    const endAngle = Math.atan2(dy, dx);
                    setDrawingShape({
                        ...drawingShape,
                        radius,
                        endAngle
                    });
                    break;
                }
            }
        }

        // Update polygon preview
        if (state.activeTool === 'polygon' && polygonPoints.length > 0) {
            setDrawingShape({
                type: 'polygon',
                points: [...polygonPoints, snappedPos]
            });
        }

        // Update bezier preview
        if ((state.activeTool === 'bezier' || state.activeTool === 'quadBezier' || state.activeTool === 'bezierPath') && bezierPoints.length > 0) {
            setDrawingShape({
                type: state.activeTool,
                points: [...bezierPoints, snappedPos]
            });
        }
    };

    const handleMouseUp = (e) => {
        if (isPanning) {
            setIsPanning(false);
            setDragStart(null);
            return;
        }

        if (transformMode) {
            setTransformMode(null);
            setDragStart(null);
            return;
        }

        if (isDrawing && drawingShape) {
            // Add shape if it has non-zero dimensions
            const hasSize = (() => {
                switch (drawingShape.type) {
                    case 'rectangle':
                        return Math.abs(drawingShape.width) > 2 && Math.abs(drawingShape.height) > 2;
                    case 'ellipse':
                        return drawingShape.rx > 2 && drawingShape.ry > 2;
                    case 'circle':
                        return drawingShape.radius > 2;
                    case 'line':
                        return Math.abs(drawingShape.x2 - drawingShape.x1) > 2 ||
                            Math.abs(drawingShape.y2 - drawingShape.y1) > 2;
                    case 'arc':
                        return drawingShape.radius > 2;
                    default:
                        return true;
                }
            })();

            if (hasSize) {
                actions.addShape(drawingShape);
            }

            setIsDrawing(false);
            setDrawingShape(null);
            setDragStart(null);
        }
    };

    const handleWheel = (e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? 0.9 : 1.1;
        const newZoom = Math.max(0.1, Math.min(5, state.viewport.zoom * delta));
        actions.setZoom(newZoom);
    };

    const handleDoubleClick = (e) => {
        const rect = canvasRef.current.getBoundingClientRect();
        const screenX = e.clientX - rect.left;
        const screenY = e.clientY - rect.top;
        const pos = screenToCanvas(screenX, screenY);

        // Double-click to end polygon
        if (state.activeTool === 'polygon' && polygonPoints.length >= 3) {
            actions.addShape({
                type: 'polygon',
                points: [...polygonPoints]
            });
            setPolygonPoints([]);
            setDrawingShape(null);
        }

        // Double-click to end bezierPath
        if (state.activeTool === 'bezierPath' && bezierPoints.length >= 4) {
            actions.addShape({
                type: 'bezierPath',
                points: [...bezierPoints],
                closed: true
            });
            setBezierPoints([]);
            setDrawingShape(null);
        }
    };

    // Keyboard shortcuts
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Delete selected shapes
            if ((e.key === 'Delete' || e.key === 'Backspace') && state.selectedShapeIds.length > 0) {
                e.preventDefault();
                actions.deleteSelectedShapes();
            }

            // Copy (Ctrl+C)
            if (e.ctrlKey && e.key === 'c' && state.selectedShapeIds.length > 0) {
                e.preventDefault();
                actions.copyShapes();
            }

            // Paste (Ctrl+V)
            if (e.ctrlKey && e.key === 'v' && state.clipboard.length > 0) {
                e.preventDefault();
                actions.pasteShapes();
            }

            // Duplicate (Ctrl+D)
            if (e.ctrlKey && e.key === 'd' && state.selectedShapeIds.length > 0) {
                e.preventDefault();
                actions.duplicateShapes();
            }

            // Arrow key movement
            if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && state.selectedShapeIds.length > 0) {
                e.preventDefault();
                const step = e.shiftKey ? state.transformSettings.moveStep * 10 : state.transformSettings.moveStep;
                let dx = 0, dy = 0;
                switch (e.key) {
                    case 'ArrowUp': dy = step; break;
                    case 'ArrowDown': dy = -step; break;
                    case 'ArrowLeft': dx = -step; break;
                    case 'ArrowRight': dx = step; break;
                }
                actions.moveSelectedShapes(dx, dy);
            }

            // Undo/Redo
            if (e.ctrlKey && e.key === 'z') {
                e.preventDefault();
                actions.undo();
            }
            if (e.ctrlKey && e.key === 'y') {
                e.preventDefault();
                actions.redo();
            }

            // Escape to cancel drawing
            if (e.key === 'Escape') {
                setIsDrawing(false);
                setDrawingShape(null);
                setPolygonPoints([]);
                setBezierPoints([]);
                actions.deselectAll();
            }

            // Tool shortcuts (only when not using Ctrl)
            if (!e.ctrlKey && !e.altKey) {
                switch (e.key.toLowerCase()) {
                    case 'v': actions.setActiveTool('select'); break;
                    case 'r': actions.setActiveTool('rectangle'); break;
                    case 'e': actions.setActiveTool('ellipse'); break;
                    case 'l': actions.setActiveTool('line'); break;
                    case 'p': actions.setActiveTool('polygon'); break;
                    case 'a': actions.setActiveTool('arc'); break;
                    case 'b': actions.setActiveTool('bezier'); break;
                    case 'f': actions.setActiveTool('bezierPath'); break;
                    case 't': actions.setActiveTool('text'); break;
                    case 'h': actions.setActiveTool('pan'); break;
                    case 'g': actions.toggleGrid(); break;
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [state.selectedShapeIds, state.clipboard, state.transformSettings, actions]);

    // Render canvas
    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');

        // Clear canvas
        ctx.fillStyle = '#1a1a2e';
        ctx.fillRect(0, 0, canvasSize.width, canvasSize.height);

        // Save context state
        ctx.save();

        // Apply viewport transformations
        const { zoom, panX, panY } = state.viewport;
        const { ortho } = state;

        const centerX = canvasSize.width / 2;
        const centerY = canvasSize.height / 2;

        const orthoWidth = ortho.right - ortho.left;
        const orthoHeight = ortho.top - ortho.bottom;

        const scaleX = canvasSize.width / orthoWidth;
        const scaleY = canvasSize.height / orthoHeight;
        const scale = Math.min(scaleX, scaleY) * zoom;

        // Draw viewport border (represents the OpenGL window)
        const viewWidth = state.windowSize.width * scale / (canvasSize.width / orthoWidth);
        const viewHeight = state.windowSize.height * scale / (canvasSize.height / orthoHeight);

        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 5]);
        ctx.strokeRect(
            centerX + panX - viewWidth / 2,
            centerY + panY - viewHeight / 2,
            viewWidth,
            viewHeight
        );
        ctx.setLineDash([]);

        // Draw grid
        if (state.viewport.showGrid) {
            renderGrid(ctx, state, canvasSize, canvasToScreen);
        }

        // Draw background image
        if (state.backgroundImage && backgroundImageRef.current) {
            ctx.save();
            ctx.globalAlpha = state.backgroundOpacity;
            const { x: sx, y: sy } = canvasToScreen(ortho.left, ortho.top);
            const { x: ex, y: ey } = canvasToScreen(ortho.right, ortho.bottom);
            ctx.drawImage(backgroundImageRef.current, sx, sy, ex - sx, ey - sy);
            ctx.restore();
        }

        // Draw origin axes
        const originScreen = canvasToScreen(0, 0);
        ctx.strokeStyle = 'rgba(255, 100, 100, 0.5)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(0, originScreen.y + panY);
        ctx.lineTo(canvasSize.width, originScreen.y + panY);
        ctx.stroke();

        ctx.strokeStyle = 'rgba(100, 255, 100, 0.5)';
        ctx.beginPath();
        ctx.moveTo(originScreen.x + panX, 0);
        ctx.lineTo(originScreen.x + panX, canvasSize.height);
        ctx.stroke();

        // Draw all shapes from layers
        for (const layer of state.layers) {
            if (!layer.visible) continue;

            for (const shape of layer.shapes) {
                // Skip hidden shapes
                if (shape.visible === false) continue;

                const isSelected = state.selectedShapeIds.includes(shape.id);
                renderShape(ctx, shape, state, canvasToScreen, isSelected);
            }
        }

        // Draw current drawing shape
        if (drawingShape) {
            renderShape(ctx, {
                ...drawingShape,
                fillColor: state.toolOptions.fillColor,
                strokeColor: state.toolOptions.strokeColor,
                strokeWidth: state.toolOptions.strokeWidth,
                fillEnabled: state.toolOptions.fillEnabled,
                strokeEnabled: state.toolOptions.strokeEnabled
            }, state, canvasToScreen, false);
        }

        // Draw transform handles for selected shape
        const selectedShape = actions.getSelectedShape();
        if (selectedShape && state.activeTool === 'select') {
            renderTransformHandles(ctx, selectedShape, canvasToScreen);
        }

        ctx.restore();

    }, [state, canvasSize, drawingShape, canvasToScreen, actions, imageLoaded]);

    return (
        <div className="canvas-container" ref={containerRef}>
            <canvas
                ref={canvasRef}
                width={canvasSize.width}
                height={canvasSize.height}
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onWheel={handleWheel}
                onDoubleClick={handleDoubleClick}
                onContextMenu={(e) => e.preventDefault()}
                style={{ cursor: getCursor(state.activeTool, isPanning, transformMode) }}
            />

            {/* Coordinate Display */}
            <div className="canvas-info">
                <span className="coord">X: {mousePos.x.toFixed(1)}</span>
                <span className="coord">Y: {mousePos.y.toFixed(1)}</span>
                <span className="zoom">{(state.viewport.zoom * 100).toFixed(0)}%</span>
            </div>

            {/* Tool Hint */}
            <div className="canvas-hint">
                {getToolHint(state.activeTool, polygonPoints.length, bezierPoints.length)}
            </div>
        </div>
    );
}

function getCursor(tool, isPanning, transformMode) {
    if (isPanning) return 'grabbing';
    if (transformMode === 'move') return 'move';

    switch (tool) {
        case 'select': return 'default';
        case 'pan': return 'grab';
        case 'text': return 'text';
        default: return 'crosshair';
    }
}

function getToolHint(tool, polygonCount, bezierCount) {
    switch (tool) {
        case 'select': return 'Click to select, drag to move';
        case 'pan': return 'Drag to pan, scroll to zoom';
        case 'rectangle': return 'Click and drag to draw rectangle';
        case 'ellipse': return 'Click and drag to draw ellipse';
        case 'circle': return 'Click and drag to draw circle';
        case 'line': return 'Click and drag to draw line';
        case 'polygon':
            if (polygonCount === 0) return 'Click to start polygon';
            return `${polygonCount} points - Click near start or double-click to close`;
        case 'arc': return 'Click center, drag to set radius and angle';
        case 'bezier':
            if (bezierCount === 0) return 'Click to set start point (4 points total)';
            return `${bezierCount}/4 points - Click to add control points`;
        case 'quadBezier':
            if (bezierCount === 0) return 'Click to set start point (3 points total)';
            return `${bezierCount}/3 points - Click to add control point`;
        case 'bezierPath':
            if (bezierCount === 0) return 'Click to start bezier path (fillable)';
            return `${bezierCount} points - Double-click or click near start to close & fill`;
        case 'text': return 'Click to add text';
        default: return '';
    }
}

export default Canvas;
