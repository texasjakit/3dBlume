export interface ShaderConfig {
  id: string;
  name: string;
  category: 'photorealistic' | 'stylized' | 'comic' | 'holographic' | 'wireframe' | 'sketch' | 'retro' | 'glitch';
  uniforms: Record<string, ShaderUniform>;
  vertexShader: string;
  fragmentShader: string;
  thumbnail?: string;
}

export interface ShaderUniform {
  type: 'float' | 'vec2' | 'vec3' | 'vec4' | 'color' | 'texture';
  value: any;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
}

export interface AnimationConfig {
  id: string;
  name: string;
  type: 'rotation' | 'float' | 'pulse' | 'parallax' | 'scroll';
  properties: {
    speed: number;
    intensity: number;
    axis?: 'x' | 'y' | 'z';
    easing?: string;
  };
}

export interface ModelData {
  id: string;
  url: string;
  name: string;
  size: number;
  optimized?: boolean;
  bounds?: {
    min: [number, number, number];
    max: [number, number, number];
  };
}

export interface EmbedConfig {
  modelId: string;
  shader: ShaderConfig;
  animation?: AnimationConfig;
  controls: {
    enableOrbit: boolean;
    enableZoom: boolean;
    enablePan: boolean;
    autoRotate: boolean;
  };
  camera: {
    position: [number, number, number];
    target: [number, number, number];
    fov: number;
  };
  lighting: {
    ambient: number;
    directional: {
      intensity: number;
      position: [number, number, number];
    };
  };
}