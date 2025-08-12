import '../../web-component/src/index';
import { comicBookDotsShader, holographicShader, wireframeShader, sketchStyleShader } from '@3dblume/shared';
import type { EmbedConfig, ShaderConfig } from '@3dblume/shared';

class SimpleStudioApp {
  private currentModel: string | null = null;
  private currentShader: ShaderConfig | null = null;
  private viewer: any = null;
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

    // Tab switching (if tabs exist)
    document.querySelectorAll('.tab-button').forEach(button => {
      button.addEventListener('click', this.switchTab.bind(this));
    });

    // Test model loading
    document.getElementById('loadTestModel')!.addEventListener('click', this.loadTestModel.bind(this));
  }

  private initShaderPresets() {
    console.log('Shader presets initialized');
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
    if (!file.name.match(/\.(gltf|glb)$/i)) {
      alert('Please select a GLTF or GLB file');
      return;
    }

    // Create a blob URL for the file
    const url = URL.createObjectURL(file);
    this.currentModel = url;

    // Initialize or update the 3D viewer
    this.initViewer();
    
    console.log('File processed:', file.name);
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
    
    console.log('Selected shader:', shaderId);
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
      // Force a property change by creating a new object
      this.viewer.config = { ...this.config };
      this.viewer.requestUpdate();
    }
  }

  private loadTestModel() {
    // Create a simple embedded test cube as a data URL
    const testGltf = {
      "asset": { "version": "2.0", "generator": "3dBlume Test" },
      "scene": 0,
      "scenes": [{ "nodes": [0] }],
      "nodes": [{ "mesh": 0 }],
      "meshes": [{
        "primitives": [{
          "attributes": { "POSITION": 0, "NORMAL": 1 },
          "indices": 2, "material": 0
        }]
      }],
      "materials": [{
        "pbrMetallicRoughness": {
          "baseColorFactor": [0.8, 0.3, 0.3, 1.0],
          "metallicFactor": 0.1, "roughnessFactor": 0.8
        }
      }],
      "accessors": [
        { "bufferView": 0, "componentType": 5126, "count": 8, "type": "VEC3", "max": [1,1,1], "min": [-1,-1,-1] },
        { "bufferView": 1, "componentType": 5126, "count": 8, "type": "VEC3" },
        { "bufferView": 2, "componentType": 5123, "count": 36, "type": "SCALAR" }
      ],
      "bufferViews": [
        { "buffer": 0, "byteOffset": 0, "byteLength": 96 },
        { "buffer": 0, "byteOffset": 96, "byteLength": 96 },
        { "buffer": 0, "byteOffset": 192, "byteLength": 72 }
      ],
      "buffers": [{
        "uri": "data:application/octet-stream;base64,AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AACAvwAAAAAAAACAAACAvwAAAAAAAACAAACAvwAAAAAAAACAAACAvwAAAAAAAACAAAAAAAAAgL8AAACAAAAAAAAAgL8AAACAAAAAAAAAgL8AAACAAAAAAAAAgL8AAACAAAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIC/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAIA/AAAAAAAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAAAAAAAAACAPwAAAAA=",
        "byteLength": 264
      }]
    };

    // Convert to data URL
    const gltfBlob = new Blob([JSON.stringify(testGltf)], { type: 'application/json' });
    this.currentModel = URL.createObjectURL(gltfBlob);
    this.initViewer();
    console.log('Test model loaded with data URL');
  }

  private generateEmbedCode() {
    if (!this.currentModel) {
      alert('Please upload a model first');
      return;
    }

    // Generate embed code
    const embedCode = '<!-- 3dBlume Embed -->\n<script src="https://cdn.3dblume.com/v1/loader.js"></script>\n<bloom-viewer \n  model-url="YOUR_MODEL_URL_HERE"\n  width="100%" \n  height="400px"\n  config=\'' + JSON.stringify(this.config, null, 2) + '\'>\n</bloom-viewer>';

    // Display the code
    const codeOutput = document.getElementById('embedCode')!;
    codeOutput.textContent = embedCode;
    codeOutput.style.display = 'block';
    
    console.log('Embed code generated');
  }

  private switchTab(e: Event) {
    const target = e.target as HTMLElement;
    const tabName = target.dataset.tab;
    
    if (!tabName) return;
    
    // Update active tab button
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    target.classList.add('active');
    
    // Update active tab content
    document.querySelectorAll('.tab-content').forEach(content => content.classList.remove('active'));
    const tabContent = document.getElementById(tabName + 'Tab');
    if (tabContent) {
      tabContent.classList.add('active');
    }
  }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  console.log('3dBlume Studio - Simple Version Loading...');
  try {
    new SimpleStudioApp();
    console.log('✅ 3dBlume Studio initialized successfully');
  } catch (error) {
    console.error('❌ Error initializing studio:', error);
  }
});