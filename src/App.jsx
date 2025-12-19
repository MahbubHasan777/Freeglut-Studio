import React from 'react';
import { useEditor } from './store/EditorContext';
import Toolbar from './components/Toolbar/Toolbar';
import Canvas from './components/Canvas/Canvas';
import LayerPanel from './components/LayerPanel/LayerPanel';
import PropertiesPanel from './components/PropertiesPanel/PropertiesPanel';
import CodePreview from './components/CodePreview/CodePreview';
import OrthoSettings from './components/OrthoSettings/OrthoSettings';
import './App.css';

function App() {
    const { state } = useEditor();

    return (
        <div className="app">
            {/* Top Toolbar */}
            <Toolbar />

            {/* Main Content Area */}
            <div className="app-content">
                {/* Canvas Area */}
                <div className="canvas-area">
                    <Canvas />
                </div>

                {/* Right Sidebar */}
                <div className="sidebar">
                    <LayerPanel />
                    <PropertiesPanel />
                </div>
            </div>

            {/* Modal Overlays */}
            {state.showCodePreview && <CodePreview />}
            {state.showOrthoSettings && <OrthoSettings />}
        </div>
    );
}

export default App;
