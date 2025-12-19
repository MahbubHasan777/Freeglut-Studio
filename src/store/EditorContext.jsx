import React, { createContext, useContext, useReducer, useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';

// Initial State
const initialState = {
    // Layers
    layers: [
        {
            id: 'layer-1',
            name: 'Layer 1',
            visible: true,
            locked: false,
            shapes: []
        }
    ],
    activeLayerId: 'layer-1',
    selectedShapeId: null,

    // Viewport
    viewport: {
        zoom: 1,
        panX: 0,
        panY: 0,
        showGrid: true,
        gridSize: 20,
        snapToGrid: false
    },

    // Ortho Settings (gluOrtho2D)
    ortho: {
        left: -400,
        right: 400,
        bottom: -300,
        top: 300
    },

    // Window Settings
    windowSize: {
        width: 800,
        height: 600
    },

    // Current Tool
    activeTool: 'select',

    // Tool Options
    toolOptions: {
        fillColor: '#3b82f6',
        strokeColor: '#ffffff',
        strokeWidth: 2,
        fillEnabled: true,
        strokeEnabled: true
    },

    // Background Image
    backgroundImage: null,
    backgroundOpacity: 0.5,

    // History for Undo/Redo
    history: [],
    historyIndex: -1,
    maxHistorySize: 50,

    // UI State
    showCodePreview: false,
    showOrthoSettings: false
};

// Action Types
const ActionTypes = {
    // Layers
    ADD_LAYER: 'ADD_LAYER',
    DELETE_LAYER: 'DELETE_LAYER',
    UPDATE_LAYER: 'UPDATE_LAYER',
    REORDER_LAYERS: 'REORDER_LAYERS',
    SET_ACTIVE_LAYER: 'SET_ACTIVE_LAYER',

    // Shapes
    ADD_SHAPE: 'ADD_SHAPE',
    UPDATE_SHAPE: 'UPDATE_SHAPE',
    DELETE_SHAPE: 'DELETE_SHAPE',
    SELECT_SHAPE: 'SELECT_SHAPE',
    DESELECT_ALL: 'DESELECT_ALL',

    // Viewport
    SET_ZOOM: 'SET_ZOOM',
    SET_PAN: 'SET_PAN',
    TOGGLE_GRID: 'TOGGLE_GRID',
    SET_GRID_SIZE: 'SET_GRID_SIZE',
    TOGGLE_SNAP: 'TOGGLE_SNAP',

    // Ortho
    SET_ORTHO: 'SET_ORTHO',
    SET_WINDOW_SIZE: 'SET_WINDOW_SIZE',

    // Tools
    SET_ACTIVE_TOOL: 'SET_ACTIVE_TOOL',
    SET_TOOL_OPTIONS: 'SET_TOOL_OPTIONS',

    // Background
    SET_BACKGROUND_IMAGE: 'SET_BACKGROUND_IMAGE',
    SET_BACKGROUND_OPACITY: 'SET_BACKGROUND_OPACITY',

    // History
    UNDO: 'UNDO',
    REDO: 'REDO',
    SAVE_HISTORY: 'SAVE_HISTORY',

    // UI
    TOGGLE_CODE_PREVIEW: 'TOGGLE_CODE_PREVIEW',
    TOGGLE_ORTHO_SETTINGS: 'TOGGLE_ORTHO_SETTINGS',

    // Bulk
    LOAD_STATE: 'LOAD_STATE'
};

// Reducer
function editorReducer(state, action) {
    switch (action.type) {
        // Layer Actions
        case ActionTypes.ADD_LAYER: {
            const newLayer = {
                id: uuidv4(),
                name: `Layer ${state.layers.length + 1}`,
                visible: true,
                locked: false,
                shapes: []
            };
            return {
                ...state,
                layers: [...state.layers, newLayer],
                activeLayerId: newLayer.id
            };
        }

        case ActionTypes.DELETE_LAYER: {
            if (state.layers.length <= 1) return state;
            const newLayers = state.layers.filter(l => l.id !== action.payload);
            const newActiveId = state.activeLayerId === action.payload
                ? newLayers[0].id
                : state.activeLayerId;
            return {
                ...state,
                layers: newLayers,
                activeLayerId: newActiveId,
                selectedShapeId: null
            };
        }

        case ActionTypes.UPDATE_LAYER: {
            return {
                ...state,
                layers: state.layers.map(layer =>
                    layer.id === action.payload.id
                        ? { ...layer, ...action.payload.updates }
                        : layer
                )
            };
        }

        case ActionTypes.REORDER_LAYERS: {
            return {
                ...state,
                layers: action.payload
            };
        }

        case ActionTypes.SET_ACTIVE_LAYER: {
            return {
                ...state,
                activeLayerId: action.payload,
                selectedShapeId: null
            };
        }

        // Shape Actions
        case ActionTypes.ADD_SHAPE: {
            const activeLayer = state.layers.find(l => l.id === state.activeLayerId);
            if (!activeLayer || activeLayer.locked) return state;

            const newShape = {
                id: uuidv4(),
                ...action.payload,
                fillColor: state.toolOptions.fillColor,
                strokeColor: state.toolOptions.strokeColor,
                strokeWidth: state.toolOptions.strokeWidth,
                fillEnabled: state.toolOptions.fillEnabled,
                strokeEnabled: state.toolOptions.strokeEnabled,
                rotation: 0
            };

            return {
                ...state,
                layers: state.layers.map(layer =>
                    layer.id === state.activeLayerId
                        ? { ...layer, shapes: [...layer.shapes, newShape] }
                        : layer
                ),
                selectedShapeId: newShape.id
            };
        }

        case ActionTypes.UPDATE_SHAPE: {
            return {
                ...state,
                layers: state.layers.map(layer => ({
                    ...layer,
                    shapes: layer.shapes.map(shape =>
                        shape.id === action.payload.id
                            ? { ...shape, ...action.payload.updates }
                            : shape
                    )
                }))
            };
        }

        case ActionTypes.DELETE_SHAPE: {
            return {
                ...state,
                layers: state.layers.map(layer => ({
                    ...layer,
                    shapes: layer.shapes.filter(shape => shape.id !== action.payload)
                })),
                selectedShapeId: state.selectedShapeId === action.payload ? null : state.selectedShapeId
            };
        }

        case ActionTypes.SELECT_SHAPE: {
            return {
                ...state,
                selectedShapeId: action.payload
            };
        }

        case ActionTypes.DESELECT_ALL: {
            return {
                ...state,
                selectedShapeId: null
            };
        }

        // Viewport Actions
        case ActionTypes.SET_ZOOM: {
            return {
                ...state,
                viewport: { ...state.viewport, zoom: action.payload }
            };
        }

        case ActionTypes.SET_PAN: {
            return {
                ...state,
                viewport: {
                    ...state.viewport,
                    panX: action.payload.x,
                    panY: action.payload.y
                }
            };
        }

        case ActionTypes.TOGGLE_GRID: {
            return {
                ...state,
                viewport: { ...state.viewport, showGrid: !state.viewport.showGrid }
            };
        }

        case ActionTypes.SET_GRID_SIZE: {
            return {
                ...state,
                viewport: { ...state.viewport, gridSize: action.payload }
            };
        }

        case ActionTypes.TOGGLE_SNAP: {
            return {
                ...state,
                viewport: { ...state.viewport, snapToGrid: !state.viewport.snapToGrid }
            };
        }

        // Ortho Actions
        case ActionTypes.SET_ORTHO: {
            return {
                ...state,
                ortho: { ...state.ortho, ...action.payload }
            };
        }

        case ActionTypes.SET_WINDOW_SIZE: {
            return {
                ...state,
                windowSize: { ...action.payload }
            };
        }

        // Tool Actions
        case ActionTypes.SET_ACTIVE_TOOL: {
            return {
                ...state,
                activeTool: action.payload
            };
        }

        case ActionTypes.SET_TOOL_OPTIONS: {
            return {
                ...state,
                toolOptions: { ...state.toolOptions, ...action.payload }
            };
        }

        // Background Actions
        case ActionTypes.SET_BACKGROUND_IMAGE: {
            return {
                ...state,
                backgroundImage: action.payload
            };
        }

        case ActionTypes.SET_BACKGROUND_OPACITY: {
            return {
                ...state,
                backgroundOpacity: action.payload
            };
        }

        // History Actions
        case ActionTypes.UNDO: {
            if (state.historyIndex < 0) return state;
            const previousState = state.history[state.historyIndex];
            return {
                ...state,
                ...previousState,
                history: state.history,
                historyIndex: state.historyIndex - 1
            };
        }

        case ActionTypes.REDO: {
            if (state.historyIndex >= state.history.length - 1) return state;
            const nextState = state.history[state.historyIndex + 1];
            return {
                ...state,
                ...nextState,
                history: state.history,
                historyIndex: state.historyIndex + 1
            };
        }

        case ActionTypes.SAVE_HISTORY: {
            const stateToSave = {
                layers: state.layers,
                ortho: state.ortho,
                windowSize: state.windowSize,
                backgroundImage: state.backgroundImage,
                backgroundOpacity: state.backgroundOpacity
            };

            const newHistory = state.history.slice(0, state.historyIndex + 1);
            newHistory.push(stateToSave);

            if (newHistory.length > state.maxHistorySize) {
                newHistory.shift();
            }

            return {
                ...state,
                history: newHistory,
                historyIndex: newHistory.length - 1
            };
        }

        // UI Actions
        case ActionTypes.TOGGLE_CODE_PREVIEW: {
            return {
                ...state,
                showCodePreview: !state.showCodePreview
            };
        }

        case ActionTypes.TOGGLE_ORTHO_SETTINGS: {
            return {
                ...state,
                showOrthoSettings: !state.showOrthoSettings
            };
        }

        // Load State
        case ActionTypes.LOAD_STATE: {
            return {
                ...state,
                ...action.payload
            };
        }

        default:
            return state;
    }
}

// Context
const EditorContext = createContext(null);

// Provider Component
export function EditorProvider({ children }) {
    const [state, dispatch] = useReducer(editorReducer, initialState);

    // Helper to save history before state-changing actions
    const saveHistory = useCallback(() => {
        dispatch({ type: ActionTypes.SAVE_HISTORY });
    }, []);

    // Action Creators
    const actions = {
        // Layers
        addLayer: useCallback(() => {
            saveHistory();
            dispatch({ type: ActionTypes.ADD_LAYER });
        }, [saveHistory]),

        deleteLayer: useCallback((id) => {
            saveHistory();
            dispatch({ type: ActionTypes.DELETE_LAYER, payload: id });
        }, [saveHistory]),

        updateLayer: useCallback((id, updates) => {
            dispatch({ type: ActionTypes.UPDATE_LAYER, payload: { id, updates } });
        }, []),

        reorderLayers: useCallback((layers) => {
            saveHistory();
            dispatch({ type: ActionTypes.REORDER_LAYERS, payload: layers });
        }, [saveHistory]),

        setActiveLayer: useCallback((id) => {
            dispatch({ type: ActionTypes.SET_ACTIVE_LAYER, payload: id });
        }, []),

        // Shapes
        addShape: useCallback((shape) => {
            saveHistory();
            dispatch({ type: ActionTypes.ADD_SHAPE, payload: shape });
        }, [saveHistory]),

        updateShape: useCallback((id, updates) => {
            dispatch({ type: ActionTypes.UPDATE_SHAPE, payload: { id, updates } });
        }, []),

        deleteShape: useCallback((id) => {
            saveHistory();
            dispatch({ type: ActionTypes.DELETE_SHAPE, payload: id });
        }, [saveHistory]),

        selectShape: useCallback((id) => {
            dispatch({ type: ActionTypes.SELECT_SHAPE, payload: id });
        }, []),

        deselectAll: useCallback(() => {
            dispatch({ type: ActionTypes.DESELECT_ALL });
        }, []),

        // Viewport
        setZoom: useCallback((zoom) => {
            dispatch({ type: ActionTypes.SET_ZOOM, payload: zoom });
        }, []),

        setPan: useCallback((x, y) => {
            dispatch({ type: ActionTypes.SET_PAN, payload: { x, y } });
        }, []),

        toggleGrid: useCallback(() => {
            dispatch({ type: ActionTypes.TOGGLE_GRID });
        }, []),

        setGridSize: useCallback((size) => {
            dispatch({ type: ActionTypes.SET_GRID_SIZE, payload: size });
        }, []),

        toggleSnap: useCallback(() => {
            dispatch({ type: ActionTypes.TOGGLE_SNAP });
        }, []),

        // Ortho
        setOrtho: useCallback((ortho) => {
            saveHistory();
            dispatch({ type: ActionTypes.SET_ORTHO, payload: ortho });
        }, [saveHistory]),

        setWindowSize: useCallback((size) => {
            saveHistory();
            dispatch({ type: ActionTypes.SET_WINDOW_SIZE, payload: size });
        }, [saveHistory]),

        // Tools
        setActiveTool: useCallback((tool) => {
            dispatch({ type: ActionTypes.SET_ACTIVE_TOOL, payload: tool });
        }, []),

        setToolOptions: useCallback((options) => {
            dispatch({ type: ActionTypes.SET_TOOL_OPTIONS, payload: options });
        }, []),

        // Background
        setBackgroundImage: useCallback((image) => {
            saveHistory();
            dispatch({ type: ActionTypes.SET_BACKGROUND_IMAGE, payload: image });
        }, [saveHistory]),

        setBackgroundOpacity: useCallback((opacity) => {
            dispatch({ type: ActionTypes.SET_BACKGROUND_OPACITY, payload: opacity });
        }, []),

        // History
        undo: useCallback(() => {
            dispatch({ type: ActionTypes.UNDO });
        }, []),

        redo: useCallback(() => {
            dispatch({ type: ActionTypes.REDO });
        }, []),

        // UI
        toggleCodePreview: useCallback(() => {
            dispatch({ type: ActionTypes.TOGGLE_CODE_PREVIEW });
        }, []),

        toggleOrthoSettings: useCallback(() => {
            dispatch({ type: ActionTypes.TOGGLE_ORTHO_SETTINGS });
        }, []),

        // Utilities
        getSelectedShape: useCallback(() => {
            for (const layer of state.layers) {
                const shape = layer.shapes.find(s => s.id === state.selectedShapeId);
                if (shape) return shape;
            }
            return null;
        }, [state.layers, state.selectedShapeId]),

        getActiveLayer: useCallback(() => {
            return state.layers.find(l => l.id === state.activeLayerId);
        }, [state.layers, state.activeLayerId]),

        getAllShapes: useCallback(() => {
            const shapes = [];
            for (const layer of state.layers) {
                if (layer.visible) {
                    shapes.push(...layer.shapes);
                }
            }
            return shapes;
        }, [state.layers])
    };

    return (
        <EditorContext.Provider value={{ state, actions, dispatch }}>
            {children}
        </EditorContext.Provider>
    );
}

// Hook
export function useEditor() {
    const context = useContext(EditorContext);
    if (!context) {
        throw new Error('useEditor must be used within an EditorProvider');
    }
    return context;
}

export { ActionTypes };
