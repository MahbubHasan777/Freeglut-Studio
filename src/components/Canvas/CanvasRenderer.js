// Canvas Renderer - Shape drawing functions

export function renderShape(ctx, shape, state, canvasToScreen, isSelected) {
    ctx.save();

    const { fillColor, strokeColor, strokeWidth, fillEnabled, strokeEnabled, rotation } = shape;

    // Apply rotation if set
    if (rotation) {
        const center = getShapeCenter(shape);
        const screenCenter = canvasToScreen(center.x, center.y);
        ctx.translate(screenCenter.x, screenCenter.y);
        ctx.rotate(-rotation * Math.PI / 180);
        ctx.translate(-screenCenter.x, -screenCenter.y);
    }

    switch (shape.type) {
        case 'rectangle':
            renderRectangle(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth);
            break;
        case 'ellipse':
            renderEllipse(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth);
            break;
        case 'circle':
            renderCircle(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth);
            break;
        case 'line':
            renderLine(ctx, shape, canvasToScreen, strokeColor, strokeWidth);
            break;
        case 'polygon':
            renderPolygon(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth);
            break;
        case 'arc':
            renderArc(ctx, shape, canvasToScreen, strokeEnabled, strokeColor, strokeWidth);
            break;
        case 'bezier':
            renderBezier(ctx, shape, canvasToScreen, strokeEnabled, strokeColor, strokeWidth);
            break;
        case 'quadBezier':
            renderQuadBezier(ctx, shape, canvasToScreen, strokeEnabled, strokeColor, strokeWidth);
            break;
        case 'bezierPath':
            renderBezierPath(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth);
            break;
        case 'text':
            renderText(ctx, shape, canvasToScreen, fillColor);
            break;
    }

    ctx.restore();
}

function getShapeCenter(shape) {
    switch (shape.type) {
        case 'rectangle':
            return { x: shape.x + shape.width / 2, y: shape.y + shape.height / 2 };
        case 'ellipse':
        case 'circle':
        case 'arc':
            return { x: shape.cx, y: shape.cy };
        case 'line':
            return { x: (shape.x1 + shape.x2) / 2, y: (shape.y1 + shape.y2) / 2 };
        case 'polygon':
        case 'bezier':
        case 'quadBezier':
        case 'bezierPath':
            if (shape.points && shape.points.length > 0) {
                const sumX = shape.points.reduce((s, p) => s + p.x, 0);
                const sumY = shape.points.reduce((s, p) => s + p.y, 0);
                return { x: sumX / shape.points.length, y: sumY / shape.points.length };
            }
            return { x: 0, y: 0 };
        case 'text':
            return { x: shape.x, y: shape.y };
        default:
            return { x: 0, y: 0 };
    }
}

function renderRectangle(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth) {
    const { x, y, width, height } = shape;

    // Get screen coordinates for corners
    const topLeft = canvasToScreen(x, y + height);
    const bottomRight = canvasToScreen(x + width, y);

    const screenX = Math.min(topLeft.x, bottomRight.x);
    const screenY = Math.min(topLeft.y, bottomRight.y);
    const screenWidth = Math.abs(bottomRight.x - topLeft.x);
    const screenHeight = Math.abs(bottomRight.y - topLeft.y);

    if (fillEnabled) {
        ctx.fillStyle = fillColor;
        ctx.fillRect(screenX, screenY, screenWidth, screenHeight);
    }

    if (strokeEnabled) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.strokeRect(screenX, screenY, screenWidth, screenHeight);
    }
}

function renderEllipse(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth) {
    const { cx, cy, rx, ry } = shape;

    const center = canvasToScreen(cx, cy);
    const edge = canvasToScreen(cx + rx, cy + ry);

    const screenRx = Math.abs(edge.x - center.x);
    const screenRy = Math.abs(edge.y - center.y);

    ctx.beginPath();
    ctx.ellipse(center.x, center.y, screenRx, screenRy, 0, 0, Math.PI * 2);

    if (fillEnabled) {
        ctx.fillStyle = fillColor;
        ctx.fill();
    }

    if (strokeEnabled) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
    }
}

function renderCircle(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth) {
    const { cx, cy, radius } = shape;

    const center = canvasToScreen(cx, cy);
    const edge = canvasToScreen(cx + radius, cy);

    const screenRadius = Math.abs(edge.x - center.x);

    ctx.beginPath();
    ctx.arc(center.x, center.y, screenRadius, 0, Math.PI * 2);

    if (fillEnabled) {
        ctx.fillStyle = fillColor;
        ctx.fill();
    }

    if (strokeEnabled) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
    }
}

function renderLine(ctx, shape, canvasToScreen, strokeColor, strokeWidth) {
    const { x1, y1, x2, y2 } = shape;

    const start = canvasToScreen(x1, y1);
    const end = canvasToScreen(x2, y2);

    ctx.beginPath();
    ctx.moveTo(start.x, start.y);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = strokeWidth;
    ctx.stroke();
}

function renderPolygon(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth) {
    const { points } = shape;

    if (!points || points.length < 2) return;

    ctx.beginPath();
    const first = canvasToScreen(points[0].x, points[0].y);
    ctx.moveTo(first.x, first.y);

    for (let i = 1; i < points.length; i++) {
        const pt = canvasToScreen(points[i].x, points[i].y);
        ctx.lineTo(pt.x, pt.y);
    }

    ctx.closePath();

    if (fillEnabled) {
        ctx.fillStyle = fillColor;
        ctx.fill();
    }

    if (strokeEnabled) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
    }
}

function renderArc(ctx, shape, canvasToScreen, strokeEnabled, strokeColor, strokeWidth) {
    const { cx, cy, radius, startAngle, endAngle } = shape;

    const center = canvasToScreen(cx, cy);
    const edge = canvasToScreen(cx + radius, cy);
    const screenRadius = Math.abs(edge.x - center.x);

    ctx.beginPath();
    // Note: Canvas arcs go clockwise, OpenGL arcs typically go counter-clockwise
    ctx.arc(center.x, center.y, screenRadius, -startAngle, -endAngle, true);

    if (strokeEnabled) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
    }
}

function renderBezier(ctx, shape, canvasToScreen, strokeEnabled, strokeColor, strokeWidth) {
    const { points } = shape;

    if (!points || points.length < 2) return;

    const screenPoints = points.map(p => canvasToScreen(p.x, p.y));

    ctx.beginPath();
    ctx.moveTo(screenPoints[0].x, screenPoints[0].y);

    if (points.length === 4) {
        ctx.bezierCurveTo(
            screenPoints[1].x, screenPoints[1].y,
            screenPoints[2].x, screenPoints[2].y,
            screenPoints[3].x, screenPoints[3].y
        );
    } else {
        // Draw incomplete bezier as line segments
        for (let i = 1; i < screenPoints.length; i++) {
            ctx.lineTo(screenPoints[i].x, screenPoints[i].y);
        }
    }

    if (strokeEnabled) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
    }

    // Draw control points
    ctx.fillStyle = '#ff6b6b';
    for (const pt of screenPoints) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw control lines
    if (points.length === 4) {
        ctx.strokeStyle = 'rgba(255, 107, 107, 0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(screenPoints[0].x, screenPoints[0].y);
        ctx.lineTo(screenPoints[1].x, screenPoints[1].y);
        ctx.moveTo(screenPoints[2].x, screenPoints[2].y);
        ctx.lineTo(screenPoints[3].x, screenPoints[3].y);
        ctx.stroke();
        ctx.setLineDash([]);
    }
}

function renderQuadBezier(ctx, shape, canvasToScreen, strokeEnabled, strokeColor, strokeWidth) {
    const { points } = shape;

    if (!points || points.length < 2) return;

    const screenPoints = points.map(p => canvasToScreen(p.x, p.y));

    ctx.beginPath();
    ctx.moveTo(screenPoints[0].x, screenPoints[0].y);

    if (points.length === 3) {
        ctx.quadraticCurveTo(
            screenPoints[1].x, screenPoints[1].y,
            screenPoints[2].x, screenPoints[2].y
        );
    } else {
        // Draw incomplete bezier as line segments
        for (let i = 1; i < screenPoints.length; i++) {
            ctx.lineTo(screenPoints[i].x, screenPoints[i].y);
        }
    }

    if (strokeEnabled) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
    }

    // Draw control points
    ctx.fillStyle = '#a855f7';
    for (const pt of screenPoints) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw control lines
    if (points.length === 3) {
        ctx.strokeStyle = 'rgba(168, 85, 247, 0.5)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(screenPoints[0].x, screenPoints[0].y);
        ctx.lineTo(screenPoints[1].x, screenPoints[1].y);
        ctx.lineTo(screenPoints[2].x, screenPoints[2].y);
        ctx.stroke();
        ctx.setLineDash([]);
    }
}

function renderBezierPath(ctx, shape, canvasToScreen, fillEnabled, strokeEnabled, fillColor, strokeColor, strokeWidth) {
    const { points, closed } = shape;

    if (!points || points.length < 2) return;

    const screenPoints = points.map(p => canvasToScreen(p.x, p.y));

    ctx.beginPath();
    ctx.moveTo(screenPoints[0].x, screenPoints[0].y);

    // Draw bezier segments: every 3 points after the first creates a cubic bezier
    let i = 1;
    while (i + 2 < screenPoints.length) {
        ctx.bezierCurveTo(
            screenPoints[i].x, screenPoints[i].y,
            screenPoints[i + 1].x, screenPoints[i + 1].y,
            screenPoints[i + 2].x, screenPoints[i + 2].y
        );
        i += 3;
    }

    // Draw remaining points as lines
    while (i < screenPoints.length) {
        ctx.lineTo(screenPoints[i].x, screenPoints[i].y);
        i++;
    }

    if (closed) {
        ctx.closePath();
    }

    if (fillEnabled && closed) {
        ctx.fillStyle = fillColor;
        ctx.fill();
    }

    if (strokeEnabled) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.stroke();
    }

    // Draw control points
    ctx.fillStyle = '#22c55e';
    for (const pt of screenPoints) {
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw control point lines
    if (points.length > 1) {
        ctx.strokeStyle = 'rgba(34, 197, 94, 0.4)';
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(screenPoints[0].x, screenPoints[0].y);
        for (let j = 1; j < screenPoints.length; j++) {
            ctx.lineTo(screenPoints[j].x, screenPoints[j].y);
        }
        ctx.stroke();
        ctx.setLineDash([]);
    }
}

function renderText(ctx, shape, canvasToScreen, fillColor) {
    const { x, y, text, fontSize, fontFamily } = shape;

    const pos = canvasToScreen(x, y);

    ctx.font = `${fontSize || 16}px ${fontFamily || 'Arial'}`;
    ctx.fillStyle = fillColor;
    ctx.textBaseline = 'bottom';
    ctx.fillText(text || '', pos.x, pos.y);
}

export function renderTransformHandles(ctx, shape, canvasToScreen) {
    const bounds = getShapeBounds(shape);
    if (!bounds) return;

    const topLeft = canvasToScreen(bounds.minX, bounds.maxY);
    const bottomRight = canvasToScreen(bounds.maxX, bounds.minY);

    const x = topLeft.x - 5;
    const y = topLeft.y - 5;
    const w = bottomRight.x - topLeft.x + 10;
    const h = bottomRight.y - topLeft.y + 10;

    // Draw bounding box
    ctx.strokeStyle = '#58a6ff';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(x, y, w, h);
    ctx.setLineDash([]);

    // Draw corner handles
    const handleSize = 8;
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#58a6ff';
    ctx.lineWidth = 2;

    const handles = [
        { x: x, y: y }, // top-left
        { x: x + w / 2, y: y }, // top-center
        { x: x + w, y: y }, // top-right
        { x: x + w, y: y + h / 2 }, // right-center
        { x: x + w, y: y + h }, // bottom-right
        { x: x + w / 2, y: y + h }, // bottom-center
        { x: x, y: y + h }, // bottom-left
        { x: x, y: y + h / 2 }, // left-center
    ];

    for (const handle of handles) {
        ctx.fillRect(
            handle.x - handleSize / 2,
            handle.y - handleSize / 2,
            handleSize,
            handleSize
        );
        ctx.strokeRect(
            handle.x - handleSize / 2,
            handle.y - handleSize / 2,
            handleSize,
            handleSize
        );
    }

    // Draw rotation handle
    ctx.fillStyle = '#a855f7';
    ctx.beginPath();
    ctx.arc(x + w / 2, y - 20, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Line to rotation handle
    ctx.strokeStyle = '#58a6ff';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x + w / 2, y);
    ctx.lineTo(x + w / 2, y - 14);
    ctx.stroke();
}

function getShapeBounds(shape) {
    switch (shape.type) {
        case 'rectangle': {
            const { x, y, width, height } = shape;
            return {
                minX: Math.min(x, x + width),
                maxX: Math.max(x, x + width),
                minY: Math.min(y, y + height),
                maxY: Math.max(y, y + height)
            };
        }

        case 'ellipse':
        case 'circle': {
            const r = shape.radius || shape.rx || 0;
            const ry = shape.ry || r;
            return {
                minX: shape.cx - (shape.rx || r),
                maxX: shape.cx + (shape.rx || r),
                minY: shape.cy - ry,
                maxY: shape.cy + ry
            };
        }

        case 'arc': {
            const { cx, cy, radius } = shape;
            return {
                minX: cx - radius,
                maxX: cx + radius,
                minY: cy - radius,
                maxY: cy + radius
            };
        }

        case 'line': {
            const { x1, y1, x2, y2 } = shape;
            return {
                minX: Math.min(x1, x2),
                maxX: Math.max(x1, x2),
                minY: Math.min(y1, y2),
                maxY: Math.max(y1, y2)
            };
        }

        case 'polygon':
        case 'bezier':
        case 'quadBezier':
        case 'bezierPath': {
            if (!shape.points || shape.points.length === 0) return null;
            const xs = shape.points.map(p => p.x);
            const ys = shape.points.map(p => p.y);
            return {
                minX: Math.min(...xs),
                maxX: Math.max(...xs),
                minY: Math.min(...ys),
                maxY: Math.max(...ys)
            };
        }

        case 'text': {
            const width = (shape.text?.length || 1) * (shape.fontSize || 16) * 0.6;
            const height = shape.fontSize || 16;
            return {
                minX: shape.x,
                maxX: shape.x + width,
                minY: shape.y - height,
                maxY: shape.y
            };
        }

        default:
            return null;
    }
}

export function renderGrid(ctx, state, canvasSize, canvasToScreen) {
    const { ortho, viewport } = state;
    const { gridSize } = viewport;

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;

    // Calculate visible range in ortho coordinates
    const startX = Math.floor(ortho.left / gridSize) * gridSize;
    const endX = Math.ceil(ortho.right / gridSize) * gridSize;
    const startY = Math.floor(ortho.bottom / gridSize) * gridSize;
    const endY = Math.ceil(ortho.top / gridSize) * gridSize;

    // Draw vertical lines
    for (let x = startX; x <= endX; x += gridSize) {
        const top = canvasToScreen(x, ortho.top);
        const bottom = canvasToScreen(x, ortho.bottom);

        ctx.beginPath();
        ctx.moveTo(top.x, top.y);
        ctx.lineTo(bottom.x, bottom.y);
        ctx.stroke();
    }

    // Draw horizontal lines
    for (let y = startY; y <= endY; y += gridSize) {
        const left = canvasToScreen(ortho.left, y);
        const right = canvasToScreen(ortho.right, y);

        ctx.beginPath();
        ctx.moveTo(left.x, left.y);
        ctx.lineTo(right.x, right.y);
        ctx.stroke();
    }
}
