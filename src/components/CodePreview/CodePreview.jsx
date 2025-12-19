import React, { useMemo, useState } from 'react';
import { useEditor } from '../../store/EditorContext';
import { generateFreeGLUTCode } from '../../codegen/FreeGLUTGenerator';
import { Icons } from '../Icons/Icons';
import './CodePreview.css';

function CodePreview() {
    const { state, actions } = useEditor();
    const [copied, setCopied] = useState(false);

    const code = useMemo(() => {
        return generateFreeGLUTCode(state);
    }, [state]);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(code);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        } catch (err) {
            console.error('Failed to copy:', err);
        }
    };

    const handleDownload = () => {
        const blob = new Blob([code], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'scene.c';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const lineCount = code.split('\n').length;

    return (
        <div className="modal-overlay" onClick={actions.toggleCodePreview}>
            <div className="modal code-modal" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <div className="modal-title-group">
                        <h2 className="modal-title">
                            <Icons.Code />
                            Generated FreeGLUT Code
                        </h2>
                        <span className="code-stats">
                            {lineCount} lines • scene.c
                        </span>
                    </div>
                    <div className="modal-actions">
                        <button
                            className={`btn btn-secondary ${copied ? 'copied' : ''}`}
                            onClick={handleCopy}
                        >
                            {copied ? (
                                <>
                                    <Icons.Check />
                                    Copied!
                                </>
                            ) : (
                                <>
                                    <Icons.Copy />
                                    Copy
                                </>
                            )}
                        </button>
                        <button className="btn btn-primary" onClick={handleDownload}>
                            <Icons.Download />
                            Download .c
                        </button>
                        <button className="modal-close" onClick={actions.toggleCodePreview}>
                            <Icons.X />
                        </button>
                    </div>
                </div>

                <div className="code-container">
                    <div className="line-numbers">
                        {Array.from({ length: lineCount }, (_, i) => (
                            <span key={i}>{i + 1}</span>
                        ))}
                    </div>
                    <pre className="code-content">
                        <code>{highlightCode(code)}</code>
                    </pre>
                </div>

                <div className="modal-footer">
                    <div className="compile-hint">
                        <Icons.Settings />
                        <span>Compile with: <code>gcc -o scene scene.c -lglut -lGLU -lGL -lm</code></span>
                    </div>
                </div>
            </div>
        </div>
    );
}

// Simple syntax highlighting
function highlightCode(code) {
    // Split code into tokens and apply highlighting
    const lines = code.split('\n');

    return lines.map((line, index) => {
        let highlighted = line;

        // Comments
        if (line.trim().startsWith('//') || line.trim().startsWith('/*') || line.trim().startsWith('*')) {
            return <div key={index} className="line comment">{line}</div>;
        }

        // Preprocessor directives
        if (line.trim().startsWith('#')) {
            return <div key={index} className="line preprocessor">{line}</div>;
        }

        // Apply inline highlighting
        highlighted = applyHighlighting(line);

        return <div key={index} className="line" dangerouslySetInnerHTML={{ __html: highlighted }} />;
    });
}

function applyHighlighting(line) {
    let result = escapeHtml(line);

    // Keywords
    const keywords = ['void', 'int', 'float', 'double', 'char', 'const', 'return', 'if', 'else', 'for', 'while', 'switch', 'case', 'break', 'default'];
    for (const kw of keywords) {
        const regex = new RegExp(`\\b${kw}\\b`, 'g');
        result = result.replace(regex, `<span class="keyword">${kw}</span>`);
    }

    // Built-in GL functions
    const glFuncs = ['glBegin', 'glEnd', 'glVertex2f', 'glColor3f', 'glClear', 'glLoadIdentity', 'glFlush', 'glViewport', 'glMatrixMode', 'glPushMatrix', 'glPopMatrix', 'glTranslatef', 'glRotatef', 'glLineWidth', 'glEnable', 'glDisable', 'glHint', 'glBlendFunc', 'glClearColor', 'glRasterPos2f'];
    for (const fn of glFuncs) {
        const regex = new RegExp(`\\b${fn}\\b`, 'g');
        result = result.replace(regex, `<span class="gl-func">${fn}</span>`);
    }

    // GLUT functions
    const glutFuncs = ['glutInit', 'glutInitDisplayMode', 'glutInitWindowSize', 'glutInitWindowPosition', 'glutCreateWindow', 'glutDisplayFunc', 'glutReshapeFunc', 'glutKeyboardFunc', 'glutMainLoop', 'glutSwapBuffers', 'glutBitmapCharacter', 'gluOrtho2D'];
    for (const fn of glutFuncs) {
        const regex = new RegExp(`\\b${fn}\\b`, 'g');
        result = result.replace(regex, `<span class="glut-func">${fn}</span>`);
    }

    // GL constants
    const glConsts = ['GL_COLOR_BUFFER_BIT', 'GL_PROJECTION', 'GL_MODELVIEW', 'GL_QUADS', 'GL_LINES', 'GL_LINE_LOOP', 'GL_LINE_STRIP', 'GL_TRIANGLE_FAN', 'GL_POLYGON', 'GL_LINE_SMOOTH', 'GL_LINE_SMOOTH_HINT', 'GL_NICEST', 'GL_BLEND', 'GL_SRC_ALPHA', 'GL_ONE_MINUS_SRC_ALPHA', 'GLUT_DOUBLE', 'GLUT_RGB', 'GLUT_BITMAP_HELVETICA_18', 'M_PI'];
    for (const c of glConsts) {
        const regex = new RegExp(`\\b${c}\\b`, 'g');
        result = result.replace(regex, `<span class="constant">${c}</span>`);
    }

    // Numbers
    result = result.replace(/\b(\d+\.?\d*f?)\b/g, '<span class="number">$1</span>');

    // Strings
    result = result.replace(/"([^"]*)"/g, '<span class="string">"$1"</span>');

    return result;
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

export default CodePreview;
