# 🎨 FreeGLUT Studio

> A powerful web-based visual editor for creating OpenGL graphics with automatic FreeGLUT C code generation.

![Version](https://img.shields.io/badge/version-1.0.0-blue.svg)
![React](https://img.shields.io/badge/React-18.2.0-61dafb.svg)
![Vite](https://img.shields.io/badge/Vite-5.0.0-646cff.svg)
![License](https://img.shields.io/badge/license-MIT-green.svg)

## ✨ Features

### 🖌️ Drawing Tools
- **Selection & Pan** - Select, move, and pan around the canvas
- **Basic Shapes** - Rectangle, Ellipse, Circle, Line, Polygon
- **Curves** - Arc, Cubic Bezier, Quadratic Bezier, Bezier Path Fill
- **Text** - Add text elements to your scene

### 🎯 Advanced Features
- **Layer Management** - Organize shapes in multiple layers with visibility and lock controls
- **Transform Controls** - Move, resize, and rotate shapes
- **Color Customization** - Fill and stroke colors with opacity control
- **Grid System** - Toggleable grid with snap-to-grid functionality
- **Background Image Import** - Trace over reference images
- **Undo/Redo** - Full history support for non-destructive editing

### 💻 Code Generation
- **Automatic C Code Generation** - Export your design as ready-to-compile FreeGLUT/OpenGL C code
- **gluOrtho2D Configuration** - Customize orthographic projection settings
- **Window Size Settings** - Configure the OpenGL window dimensions
- **Copy & Download** - Easily copy code to clipboard or download as `.c` file

### 📁 Project Management
- **Save/Load Projects** - Save your work as JSON files
- **Export to C** - Generate complete, compilable FreeGLUT programs

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/MahbubHasan777/Freeglut-Studio.git
   cd Freeglut-Studio
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open in browser**
   Navigate to `http://localhost:3000` (or the port shown in terminal)

### Build for Production

```bash
npm run build
```

The built files will be in the `dist` folder.

## 🎮 Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `V` | Select tool |
| `H` | Pan tool |
| `R` | Rectangle |
| `E` | Ellipse |
| `C` | Circle |
| `L` | Line |
| `P` | Polygon |
| `A` | Arc |
| `B` | Cubic Bezier |
| `F` | Bezier Path Fill |
| `T` | Text |
| `G` | Toggle Grid |
| `Ctrl+Z` | Undo |
| `Ctrl+Y` | Redo |

## 🛠️ Technology Stack

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **UUID** - Unique ID generation
- **File Saver** - File download functionality

## 📂 Project Structure

```
freeglut-studio/
├── src/
│   ├── components/
│   │   ├── Canvas/          # Main drawing canvas
│   │   ├── CodePreview/     # Code generation modal
│   │   ├── Icons/           # SVG icon components
│   │   ├── LayerPanel/      # Layer management UI
│   │   ├── OrthoSettings/   # gluOrtho2D configuration
│   │   ├── PropertiesPanel/ # Shape properties editor
│   │   └── Toolbar/         # Main toolbar
│   ├── codegen/
│   │   └── FreeGLUTGenerator.js  # C code generator
│   ├── store/
│   │   └── EditorContext.jsx     # Global state management
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
├── index.html
├── vite.config.js
└── package.json
```

## 🖼️ Generated Code Example

FreeGLUT Studio generates complete, compilable C code:

```c
#include <GL/freeglut.h>
#include <math.h>

void display() {
    glClear(GL_COLOR_BUFFER_BIT);
    
    // Rectangle
    glColor3f(0.231, 0.510, 0.965);
    glBegin(GL_QUADS);
        glVertex2f(-100.0, -50.0);
        glVertex2f(100.0, -50.0);
        glVertex2f(100.0, 50.0);
        glVertex2f(-100.0, 50.0);
    glEnd();
    
    glutSwapBuffers();
}

int main(int argc, char** argv) {
    glutInit(&argc, argv);
    glutInitDisplayMode(GLUT_DOUBLE | GLUT_RGB);
    glutInitWindowSize(800, 600);
    glutCreateWindow("FreeGLUT Studio Export");
    
    glClearColor(0.0, 0.0, 0.0, 1.0);
    glMatrixMode(GL_PROJECTION);
    gluOrtho2D(-400, 400, -300, 300);
    
    glutDisplayFunc(display);
    glutMainLoop();
    return 0;
}
```

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the project
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details. (Not yet uploaded)

## 🙏 Acknowledgments

- Built with [React](https://reactjs.org/)
- Powered by [Vite](https://vitejs.dev/)
- Icons inspired by popular design tools

---

<p align="center">
  Made with ❤️ by <a href="https://www.linkedin.com/in/mahbub-hasan-634766378/">Mahbub Hasan</a>
</p>
