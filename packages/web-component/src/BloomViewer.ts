import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { gsap } from 'gsap';
import type { EmbedConfig, ShaderConfig, AnimationConfig } from '@3dblume/shared';

@customElement('bloom-viewer')
export class BloomViewer extends LitElement {
  @property() modelUrl = '';
  @property() width = '100%';
  @property() height = '400px';
  @property({ type: Object }) config: Partial<EmbedConfig> = {};

  private scene!: THREE.Scene;
  private camera!: THREE.PerspectiveCamera;
  private renderer!: THREE.WebGLRenderer;
  private controls!: OrbitControls;
  private model?: THREE.Object3D;
  private animationFrame?: number;

  // Handle property changes
  updated(changedProperties: Map<string, any>) {
    super.updated(changedProperties);
    
    if (changedProperties.has('config') && this.model) {
      this.applyConfigChanges();
    }
    
    if (changedProperties.has('modelUrl') && this.modelUrl) {
      this.loadModel();
    }
  }
  
  private applyConfigChanges() {
    if (!this.model) return;
    
    // Apply shader if specified
    if (this.config.shader) {
      this.applyShader(this.config.shader);
    }
    
    // Apply animation if specified  
    if (this.config.animation) {
      // Clear existing animations first
      gsap.killTweensOf(this.model.rotation);
      gsap.killTweensOf(this.model.position);
      gsap.killTweensOf(this.model.scale);
      
      this.applyAnimation(this.config.animation);
    } else {
      // Clear animations if no animation config
      gsap.killTweensOf(this.model.rotation);
      gsap.killTweensOf(this.model.position);
      gsap.killTweensOf(this.model.scale);
    }
  }

  static styles = css`
    :host {
      display: block;
      position: relative;
      overflow: hidden;
    }
    
    .viewer-container {
      width: 100%;
      height: 100%;
      position: relative;
    }
    
    canvas {
      width: 100%;
      height: 100%;
      display: block;
    }
    
    .loading {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #666;
      font-family: system-ui, -apple-system, sans-serif;
    }
    
    .error {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      color: #e74c3c;
      font-family: system-ui, -apple-system, sans-serif;
      text-align: center;
    }
  `;

  firstUpdated() {
    this.initThreeJS();
    if (this.modelUrl) {
      this.loadModel(this.modelUrl);
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback();
    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
    }
    this.cleanup();
  }

  private initThreeJS() {
    const container = this.shadowRoot?.querySelector('.viewer-container') as HTMLElement;
    if (!container) return;

    // Scene setup
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0xf5f5f5);

    // Camera setup
    const aspect = container.clientWidth / container.clientHeight;
    this.camera = new THREE.PerspectiveCamera(
      this.config.camera?.fov || 75,
      aspect,
      0.1,
      1000
    );
    
    const cameraPos = this.config.camera?.position || [0, 0, 5];
    this.camera.position.set(...cameraPos);

    // Renderer setup
    this.renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: 'high-performance'
    });
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;

    container.appendChild(this.renderer.domElement);

    // Controls setup
    if (this.config.controls?.enableOrbit !== false) {
      this.controls = new OrbitControls(this.camera, this.renderer.domElement);
      this.controls.enableDamping = true;
      this.controls.dampingFactor = 0.05;
      this.controls.enableZoom = this.config.controls?.enableZoom !== false;
      this.controls.enablePan = this.config.controls?.enablePan !== false;
      this.controls.autoRotate = this.config.controls?.autoRotate || false;
      this.controls.autoRotateSpeed = 2.0;
      
      if (this.config.camera?.target) {
        this.controls.target.set(...this.config.camera.target);
      }
    }

    // Lighting setup
    this.setupLighting();

    // Handle resize
    this.handleResize();
    window.addEventListener('resize', this.handleResize.bind(this));

    // Start render loop
    this.renderLoop();
  }

  private setupLighting() {
    // Ambient light
    const ambientLight = new THREE.AmbientLight(
      0xffffff, 
      this.config.lighting?.ambient || 0.6
    );
    this.scene.add(ambientLight);

    // Directional light
    const directionalLight = new THREE.DirectionalLight(0xffffff, 
      this.config.lighting?.directional.intensity || 0.8
    );
    const lightPos = this.config.lighting?.directional.position || [10, 10, 5];
    directionalLight.position.set(...lightPos);
    directionalLight.castShadow = true;
    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;
    this.scene.add(directionalLight);

    // Environment map for reflections
    const pmremGenerator = new THREE.PMREMGenerator(this.renderer);
    const envMap = pmremGenerator.fromScene(new THREE.Scene()).texture;
    this.scene.environment = envMap;
  }

  private async loadModel(url: string) {
    try {
      const loader = new GLTFLoader();
      const gltf = await loader.loadAsync(url);
      
      if (this.model) {
        this.scene.remove(this.model);
      }

      this.model = gltf.scene;
      
      // Center and scale the model
      const box = new THREE.Box3().setFromObject(this.model);
      const center = box.getCenter(new THREE.Vector3());
      const size = box.getSize(new THREE.Vector3());
      
      const maxDim = Math.max(size.x, size.y, size.z);
      const scale = 2 / maxDim;
      
      this.model.position.sub(center);
      this.model.scale.multiplyScalar(scale);
      
      // Enable shadows
      this.model.traverse((child) => {
        if (child instanceof THREE.Mesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });

      this.scene.add(this.model);

      // Apply shader if specified
      if (this.config.shader) {
        this.applyShader(this.config.shader);
      }

      // Apply animation if specified
      if (this.config.animation) {
        this.applyAnimation(this.config.animation);
      }

      this.requestUpdate();
    } catch (error) {
      console.error('Error loading model:', error);
      this.requestUpdate();
    }
  }

  private applyShader(shaderConfig: ShaderConfig) {
    if (!this.model) return;

    const material = new THREE.ShaderMaterial({
      uniforms: THREE.UniformsUtils.clone(shaderConfig.uniforms),
      vertexShader: shaderConfig.vertexShader,
      fragmentShader: shaderConfig.fragmentShader
    });

    this.model.traverse((child) => {
      if (child instanceof THREE.Mesh) {
        child.material = material;
      }
    });
  }

  private applyAnimation(animationConfig: AnimationConfig) {
    if (!this.model) return;

    const { type, properties } = animationConfig;

    switch (type) {
      case 'rotation':
        // Gentle rotation - much slower and subtler
        gsap.to(this.model.rotation, {
          [properties.axis || 'y']: Math.PI * 0.1, // Only 18 degrees instead of 360
          duration: 5 / (properties.speed || 1),
          ease: 'power2.inOut',
          repeat: -1,
          yoyo: true  // Back and forth instead of spinning
        });
        break;

      case 'float':
        gsap.to(this.model.position, {
          y: properties.intensity,
          duration: 2 / properties.speed,
          ease: 'power2.inOut',
          repeat: -1,
          yoyo: true
        });
        break;

      case 'pulse':
        gsap.to(this.model.scale, {
          x: 1 + properties.intensity * 0.1,
          y: 1 + properties.intensity * 0.1,
          z: 1 + properties.intensity * 0.1,
          duration: 1 / properties.speed,
          ease: 'power2.inOut',
          repeat: -1,
          yoyo: true
        });
        break;
    }
  }

  private renderLoop = () => {
    this.animationFrame = requestAnimationFrame(this.renderLoop);

    if (this.controls) {
      this.controls.update();
    }

    this.renderer.render(this.scene, this.camera);
  };

  private handleResize() {
    const container = this.shadowRoot?.querySelector('.viewer-container') as HTMLElement;
    if (!container) return;

    const width = container.clientWidth;
    const height = container.clientHeight;

    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(width, height);
  }

  private cleanup() {
    if (this.renderer) {
      this.renderer.dispose();
    }
    if (this.controls) {
      this.controls.dispose();
    }
  }

  render() {
    return html`
      <div class="viewer-container" style="width: ${this.width}; height: ${this.height}">
        ${!this.model ? html`<div class="loading">Loading 3D model...</div>` : ''}
      </div>
    `;
  }
}