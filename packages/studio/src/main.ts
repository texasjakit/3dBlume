import '../../../web-component/src/index';
import { comicBookDotsShader, holographicShader, wireframeShader, sketchStyleShader } from '@3dblume/shared';
import type { EmbedConfig, ShaderConfig } from '@3dblume/shared';
import * as monaco from 'monaco-editor';

// Monaco editor worker setup for Vite
self.MonacoEnvironment = {
  getWorkerUrl: function (workerId, label) {
    const getWorkerEntryPoint = (label) => {
      switch (label) {
        case 'json':
          return new URL('monaco-editor/esm/vs/language/json/json.worker', import.meta.url);
        case 'css':
        case 'scss':
        case 'less':
          return new URL('monaco-editor/esm/vs/language/css/css.worker', import.meta.url);
        case 'html':
        case 'handlebars':
        case 'razor':
          return new URL('monaco-editor/esm/vs/language/html/html.worker', import.meta.url);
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

class StudioApp {
  private currentModel: string | null = null;
  private currentShader: ShaderConfig | null = null;
  private viewer: any = null;
  private vertexEditor: monaco.editor.IStandaloneCodeEditor | null = null;
  private fragmentEditor: monaco.editor.IStandaloneCodeEditor | null = null;
  private customShader: ShaderConfig | null = null;
  private config: Partial<EmbedConfig> = {
    controls: {
      enableOrbit: true,
      enableZoom: true,
      enablePan: true,
      autoRotate: false
    },
    camera: {
      position: [0, 0, 5],
      target: [0, 0, 0],
      fov: 75
    },
    lighting: {
      ambient: 0.6,
      directional: {
        intensity: 0.8,
        position: [10, 10, 5]
      }
    }
  };

  constructor() {
    this.initEventListeners();
    this.initShaderPresets();
    this.initMonacoEditor();
  }

  private initEventListeners() {
    // File upload
    const uploadArea = document.getElementById('uploadArea')!;
    const fileInput = document.getElementById('fileInput')! as HTMLInputElement;

    uploadArea.addEventListener('click', () => fileInput.click());
    uploadArea.addEventListener('dragover', this.handleDragOver.bind(this));
    uploadArea.addEventListener('drop', this.handleDrop.bind(this));
    fileInput.addEventListener('change', this.handleFileSelect.bind(this));

    // Shader presets
    document.getElementById('shaderPresets')!.addEventListener('click', (e) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('shader-preset')) {
        this.selectShader(target.dataset.shader!);
        
        // Update active state
        document.querySelectorAll('.shader-preset').forEach(btn => 
          btn.classList.remove('active'));
        target.classList.add('active');
      }
    });

    // Animation controls
    document.getElementById('animationType')!.addEventListener('change', this.updateAnimation.bind(this));
    document.getElementById('animationSpeed')!.addEventListener('input', this.updateAnimation.bind(this));
    document.getElementById('animationIntensity')!.addEventListener('input', this.updateAnimation.bind(this));

    // Export
    document.getElementById('generateEmbed')!.addEventListener('click', this.generateEmbedCode.bind(this));

    // Tab switching
    document.querySelectorAll('.tab-button').forEach(button => {
      button.addEventListener('click', this.switchTab.bind(this));
    });

    // Shader editor controls
    document.getElementById('compileShader')!.addEventListener('click', this.compileCustomShader.bind(this));
    document.getElementById('resetShader')!.addEventListener('click', this.resetCustomShader.bind(this));
  }

  private initShaderPresets() {
    // For now, we'll use the comic book dots shader as an example
    // In a full implementation, you'd load all available shaders
  }

  private handleDragOver(e: DragEvent) {
    e.preventDefault();
    e.currentTarget!.classList.add('drag-over');
  }

  private handleDrop(e: DragEvent) {
    e.preventDefault();
    e.currentTarget!.classList.remove('drag-over');
    
    const files = e.dataTransfer?.files;
    if (files && files.length > 0) {
      this.processFile(files[0]);
    }
  }

  private handleFileSelect(e: Event) {
    const target = e.target as HTMLInputElement;
    if (target.files && target.files.length > 0) {
      this.processFile(target.files[0]);
    }
  }

  private async processFile(file: File) {
    if (!file.name.match(/\\.(gltf|glb)$/i)) {
      alert('Please select a GLTF or GLB file');
      return;
    }

    // Create a blob URL for the file
    const url = URL.createObjectURL(file);
    this.currentModel = url;

    // Initialize or update the 3D viewer
    this.initViewer();
  }

  private initViewer() {
    const viewport = document.getElementById('viewport')!;
    
    // Clear viewport
    viewport.innerHTML = '';

    // Create the viewer element
    this.viewer = document.createElement('bloom-viewer');
    this.viewer.modelUrl = this.currentModel;
    this.viewer.width = '100%';
    this.viewer.height = '100%';
    this.viewer.config = { ...this.config };

    viewport.appendChild(this.viewer);
  }

  private selectShader(shaderId: string) {
    // Select shader based on ID
    switch (shaderId) {
      case 'comic-book-dots':
        this.currentShader = comicBookDotsShader;
        break;
      case 'holographic':
        this.currentShader = holographicShader;
        break;
      case 'wireframe':
        this.currentShader = wireframeShader;
        break;
      case 'sketch':
        this.currentShader = sketchStyleShader;
        break;
      default:
        console.warn('Shader not implemented:', shaderId);
        return;
    }
    
    this.config.shader = this.currentShader;
    this.updateParameterControls();
    this.updateViewer();
  }

  private updateParameterControls() {
    const container = document.getElementById('parameterControls')!;
    container.innerHTML = '';

    if (!this.currentShader) return;

    Object.entries(this.currentShader.uniforms).forEach(([key, uniform]) => {
      if (uniform.type === 'float') {
        const control = document.createElement('div');
        control.className = 'parameter-control';
        control.innerHTML = `
          <label>${uniform.label || key}</label>
          <input type="range" 
                 id="param-${key}" 
                 min="${uniform.min || 0}" 
                 max="${uniform.max || 1}" 
                 step="${uniform.step || 0.01}" 
                 value="${uniform.value}">
        `;
        container.appendChild(control);

        // Add event listener
        const input = control.querySelector('input')!;
        input.addEventListener('input', (e) => {
          const value = parseFloat((e.target as HTMLInputElement).value);
          this.updateShaderUniform(key, value);
        });
      } else if (uniform.type === 'color') {
        const control = document.createElement('div');
        control.className = 'parameter-control';
        control.innerHTML = `
          <label>${uniform.label || key}</label>
          <input type="color" id="param-${key}" value="${uniform.value}">
        `;
        container.appendChild(control);

        const input = control.querySelector('input')!;
        input.addEventListener('input', (e) => {
          const value = (e.target as HTMLInputElement).value;
          this.updateShaderUniform(key, value);
        });
      }
    });
  }

  private updateShaderUniform(key: string, value: any) {
    if (!this.currentShader) return;
    
    this.currentShader.uniforms[key].value = value;
    this.updateViewer();
  }

  private updateAnimation() {
    const type = (document.getElementById('animationType')! as HTMLSelectElement).value;
    const speed = parseFloat((document.getElementById('animationSpeed')! as HTMLInputElement).value);
    const intensity = parseFloat((document.getElementById('animationIntensity')! as HTMLInputElement).value);

    if (type) {
      this.config.animation = {
        id: 'custom',
        name: 'Custom Animation',
        type: type as any,
        properties: { speed, intensity }
      };
    } else {
      this.config.animation = undefined;
    }

    this.updateViewer();
  }

  private updateViewer() {
    if (this.viewer) {
      this.viewer.config = { ...this.config };
      this.viewer.requestUpdate();
    }
  }

  private generateEmbedCode() {
    if (!this.currentModel) {
      alert('Please upload a model first');
      return;
    }

    // Generate embed code
    const embedCode = `<!-- 3dBlume Embed -->
<script src="https://cdn.3dblume.com/v1/loader.js"></script>
<bloom-viewer 
  model-url="YOUR_MODEL_URL_HERE"
  width="100%" 
  height="400px"
  config='${JSON.stringify(this.config, null, 2)}'>
</bloom-viewer>`;

    // Display the code
    const codeOutput = document.getElementById('embedCode')!;
    codeOutput.textContent = embedCode;
    codeOutput.style.display = 'block';
  }

  private switchTab(e: Event) {
    const target = e.target as HTMLElement;
    const tabName = target.dataset.tab;
    
    // Update active tab button
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    target.classList.add('active');
    
    // Update active tab content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    document.getElementById(tabName + 'Tab')!.classList.add('active');
  }

  private async initMonacoEditor() {
    // Wait for DOM to be ready
    await new Promise(resolve => {
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', resolve);
      } else {
        resolve(null);
      }
    });

    // Setup GLSL syntax highlighting
    monaco.languages.register({ id: 'glsl' });
    monaco.languages.setMonarchTokensProvider('glsl', {
      tokenizer: {
        root: [
          [/\b(attribute|uniform|varying|const|in|out|inout)\b/, 'keyword'],
          [/\b(float|int|bool|vec[234]|mat[234]|sampler2D|samplerCube)\b/, 'type'],
          [/\b(gl_Position|gl_FragColor|gl_FragCoord|gl_Normal)\b/, 'variable.predefined'],
          [/\b(sin|cos|tan|pow|sqrt|normalize|dot|cross|mix|smoothstep)\b/, 'support.function'],
          [/\/\*/, 'comment', '@comment'],
          [/\/\/.*$/, 'comment'],
          [/".*?"/, 'string'],
          [/\d*\.\d+([eE][\-+]?\d+)?[fF]?/, 'number.float'],
          [/\d+/, 'number'],
        ],
        comment: [
          [/[^\/*]+/, 'comment'],
          [/\*\//, 'comment', '@pop'],
          [/[\/*]/, 'comment']
        ]
      }
    });

    // Default shader template
    const defaultVertexShader = `attribute vec3 position;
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
}`;

    const defaultFragmentShader = `precision highp float;

uniform vec3 uColor;
uniform float uTime;

varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vPosition;

void main() {
  // Basic lighting
  vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
  float NdotL = max(dot(vNormal, lightDir), 0.0);
  
  // Your custom shader logic here
  vec3 color = uColor * NdotL;
  
  gl_FragColor = vec4(color, 1.0);
}`;

    // Initialize vertex shader editor
    this.vertexEditor = monaco.editor.create(document.getElementById('vertexShaderEditor')!, {
      value: defaultVertexShader,
      language: 'glsl',
      theme: 'vs-dark',
      minimap: { enabled: false },
      fontSize: 12,
      lineNumbers: 'on',
      automaticLayout: true,
    });

    // Initialize fragment shader editor
    this.fragmentEditor = monaco.editor.create(document.getElementById('fragmentShaderEditor')!, {
      value: defaultFragmentShader,
      language: 'glsl',
      theme: 'vs-dark',
      minimap: { enabled: false },
      fontSize: 12,
      lineNumbers: 'on',
      automaticLayout: true,
    });
  }

  private compileCustomShader() {
    if (!this.vertexEditor || !this.fragmentEditor) return;

    const vertexShader = this.vertexEditor.getValue();
    const fragmentShader = this.fragmentEditor.getValue();

    // Create custom shader config
    this.customShader = {
      id: 'custom-shader',
      name: 'Custom Shader',
      category: 'stylized',
      uniforms: {
        uColor: {
          type: 'color',
          value: '#ff6b35',
          label: 'Base Color'
        },
        uTime: {
          type: 'float',
          value: 0,
          label: 'Time'
        }
      },
      vertexShader,
      fragmentShader
    };

    // Apply to viewer
    this.currentShader = this.customShader;
    this.config.shader = this.currentShader;
    this.updateParameterControls();
    this.updateViewer();

    // Show success message
    const compileButton = document.getElementById('compileShader')!;
    const originalText = compileButton.textContent;
    compileButton.textContent = '✓ Applied!';
    compileButton.style.background = '#10b981';
    setTimeout(() => {
      compileButton.textContent = originalText;
      compileButton.style.background = '';
    }, 2000);
  }

  private resetCustomShader() {
    if (!this.vertexEditor || !this.fragmentEditor) return;

    // Reset to default shader code
    const defaultVertexShader = `attribute vec3 position;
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
}`;

    const defaultFragmentShader = `precision highp float;

uniform vec3 uColor;
uniform float uTime;

varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vPosition;

void main() {
  // Basic lighting
  vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
  float NdotL = max(dot(vNormal, lightDir), 0.0);
  
  // Your custom shader logic here
  vec3 color = uColor * NdotL;
  
  gl_FragColor = vec4(color, 1.0);
}`;

    this.vertexEditor.setValue(defaultVertexShader);
    this.fragmentEditor.setValue(defaultFragmentShader);
  }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new StudioApp();
});