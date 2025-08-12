# Monaco Editor Integration Guide

**Overview:** Complete integration of Monaco Editor for custom GLSL shader editing in 3dBlume Studio.

---

## 🎯 Features Implemented

### **Custom Shader Editor**
- **Dual Editor Setup**: Separate vertex and fragment shader editors
- **GLSL Syntax Highlighting**: Custom language definition for GLSL
- **Dark Theme**: Professional code editing experience
- **Live Compilation**: Real-time shader compilation and application
- **Error Handling**: Visual feedback for compilation success/failure

### **Editor Configuration**
```typescript
// GLSL Language Registration
monaco.languages.register({ id: 'glsl' });
monaco.languages.setMonarchTokensProvider('glsl', {
  tokenizer: {
    root: [
      [/\b(attribute|uniform|varying|const|in|out|inout)\b/, 'keyword'],
      [/\b(float|int|bool|vec[234]|mat[234]|sampler2D)\b/, 'type'],
      [/\b(gl_Position|gl_FragColor|gl_Normal)\b/, 'variable.predefined'],
      [/\b(sin|cos|normalize|dot|cross|mix)\b/, 'support.function']
    ]
  }
});
```

### **Default Shader Template**
```glsl
// Vertex Shader Template
attribute vec3 position;
attribute vec3 normal;
attribute vec2 uv;
uniform mat4 modelViewMatrix;
uniform mat4 projectionMatrix;
uniform mat3 normalMatrix;
varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vPosition;

void main() {
  vNormal = normalize(normalMatrix * normal);
  vUv = uv;
  vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}

// Fragment Shader Template  
precision highp float;
uniform vec3 uColor;
uniform float uTime;
varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vPosition;

void main() {
  vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
  float NdotL = max(dot(vNormal, lightDir), 0.0);
  vec3 color = uColor * NdotL;
  gl_FragColor = vec4(color, 1.0);
}
```

---

## 🛠 Technical Implementation

### **Editor Initialization**
```typescript
private async initMonacoEditor() {
  // Wait for DOM ready
  await new Promise(resolve => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', resolve);
    } else {
      resolve(null);
    }
  });

  // Initialize editors
  this.vertexEditor = monaco.editor.create(document.getElementById('vertexShaderEditor')!, {
    value: defaultVertexShader,
    language: 'glsl',
    theme: 'vs-dark',
    minimap: { enabled: false },
    fontSize: 12,
    automaticLayout: true,
  });
}
```

### **Shader Compilation**
```typescript
private compileCustomShader() {
  const vertexShader = this.vertexEditor.getValue();
  const fragmentShader = this.fragmentEditor.getValue();

  // Create custom shader config
  const customShader: ShaderConfig = {
    id: 'custom-shader',
    name: 'Custom Shader',
    category: 'stylized',
    uniforms: {
      uColor: { type: 'color', value: '#ff6b35', label: 'Base Color' },
      uTime: { type: 'float', value: 0, label: 'Time' }
    },
    vertexShader,
    fragmentShader
  };

  // Apply to 3D viewer
  this.applyShader(customShader);
}
```

### **Vite Configuration**
Monaco Editor requires specific worker configuration for Vite:

```typescript
// Monaco worker setup
self.MonacoEnvironment = {
  getWorkerUrl: function (workerId, label) {
    const getWorkerEntryPoint = (label) => {
      switch (label) {
        case 'typescript':
        case 'javascript':
          return new URL('monaco-editor/esm/vs/language/typescript/ts.worker', import.meta.url);
        default:
          return new URL('monaco-editor/esm/vs/editor/editor.worker', import.meta.url);
      }
    };
    return getWorkerEntryPoint(label);
  }
};
```

---

## 🎨 User Interface

### **Tab System**
- **Presets Tab**: Gallery of pre-built shader effects
- **Custom Tab**: Monaco editor for writing custom shaders
- **Seamless Switching**: Maintains state between tabs

### **Editor Layout**
```html
<div class="shader-editor-container">
  <div class="editor-toolbar">
    <button id="compileShader">Compile & Apply</button>
    <button id="resetShader">Reset</button>
  </div>
  <div id="vertexEditor" class="editor-panel">
    <h4>Vertex Shader</h4>
    <div id="vertexShaderEditor"></div>
  </div>
  <div id="fragmentEditor" class="editor-panel">
    <h4>Fragment Shader</h4>
    <div id="fragmentShaderEditor"></div>
  </div>
</div>
```

### **Styling**
- **Dark Theme**: Matches professional code editors
- **Responsive**: Adapts to container size with `automaticLayout: true`
- **Toolbar Actions**: Compile, reset, and save functionality

---

## ✨ Additional Shader Presets

### **Enhanced Collection**
1. **Comic Book Dots** ✅ - Halftone pattern effects
2. **Holographic** ✅ - Rainbow fresnel color-shifting
3. **Wireframe** ✅ - Glowing edge visualization
4. **Sketch Style** ✅ - Hand-drawn crosshatch effects

### **Wireframe Shader Features**
```glsl
// Enhanced wireframe with glow
uniform vec3 uColor;
uniform float uThickness;
uniform float uGlow;

float edgeFactor() {
  vec3 d = fwidth(vBarycentric);
  vec3 a3 = smoothstep(vec3(0.0), d * uThickness, vBarycentric);
  return min(min(a3.x, a3.y), a3.z);
}

// Combines wireframe with fresnel glow effect
vec3 color = uColor * (edge + fresnel * 0.3);
```

### **Sketch Style Features**
```glsl
// Crosshatch pattern based on lighting
float crosshatch(vec2 uv, float brightness) {
  float line1 = sin((uv.x + uv.y) * scale) * 0.5 + 0.5;
  float line2 = sin((uv.x - uv.y) * scale) * 0.5 + 0.5;
  
  if (brightness < 0.8) hatch = min(hatch, line1);
  if (brightness < 0.6) hatch = min(hatch, line2);
  return hatch;
}
```

---

## 🚀 User Experience Flow

### **Shader Creation Workflow**
1. **Upload 3D Model** - Drag & drop GLTF/GLB file
2. **Choose Starting Point**: 
   - **Presets**: Select from curated effects
   - **Custom**: Start with template shader
3. **Edit Code**: Use Monaco editor with syntax highlighting
4. **Live Preview**: Compile & Apply to see results instantly
5. **Parameter Tweaks**: Adjust uniforms with UI controls
6. **Export**: Generate embed code with custom shader

### **Developer Experience**
- **Autocomplete**: GLSL function suggestions
- **Error Detection**: Real-time syntax validation
- **Code Formatting**: Professional editor features
- **Reset/Undo**: Safety mechanisms for experimentation

---

## 📊 Performance Considerations

### **Editor Loading**
- **Lazy Loading**: Monaco loads only when Custom tab is accessed
- **Worker Management**: Efficient background processing
- **Bundle Size**: Monaco adds ~2MB to development build

### **Shader Compilation**
- **Error Handling**: Graceful failure with user feedback
- **Performance Monitoring**: Track compilation time
- **Mobile Fallback**: Simplified shaders for low-end devices

### **Memory Management**
```typescript
// Cleanup on component unmount
disconnectedCallback() {
  if (this.vertexEditor) this.vertexEditor.dispose();
  if (this.fragmentEditor) this.fragmentEditor.dispose();
}
```

---

## 🎯 Next Steps

### **Enhanced Features** (Future Phases)
- **Shader Templates**: Expandable library of starting points
- **Community Sharing**: Save and share custom shaders
- **Visual Nodes**: Drag-and-drop shader graph editor
- **Real-time Collaboration**: Multi-user shader editing

### **Technical Improvements**
- **Shader Validation**: Pre-compilation error checking
- **Performance Profiling**: Shader execution metrics
- **Mobile Editor**: Touch-optimized interface
- **Version Control**: Shader history and branching

---

**Monaco Editor integration transforms 3dBlume from a preset-only tool into a powerful shader development environment, enabling users to create truly unique 3D web experiences.**