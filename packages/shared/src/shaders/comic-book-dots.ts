import { ShaderConfig } from '../types';

export const comicBookDotsShader: ShaderConfig = {
  id: 'comic-book-dots',
  name: 'Comic Book Dots',
  category: 'comic',
  uniforms: {
    uColor: {
      type: 'color',
      value: '#ff6b35',
      label: 'Base Color'
    },
    uDotSize: {
      type: 'float',
      value: 0.05,
      min: 0.01,
      max: 0.2,
      step: 0.001,
      label: 'Dot Size'
    },
    uDotSpacing: {
      type: 'float',
      value: 0.08,
      min: 0.02,
      max: 0.3,
      step: 0.001,
      label: 'Dot Spacing'
    },
    uIntensity: {
      type: 'float',
      value: 1.0,
      min: 0.1,
      max: 3.0,
      step: 0.1,
      label: 'Contrast'
    }
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vPosition;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vUv = uv;
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform float uDotSize;
    uniform float uDotSpacing;
    uniform float uIntensity;
    
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vPosition;

    float halftone(vec2 uv, float dotSize, float spacing) {
      vec2 grid = floor(uv / spacing);
      vec2 center = (grid + 0.5) * spacing;
      float dist = distance(uv, center);
      return smoothstep(dotSize * 0.8, dotSize, dist);
    }

    void main() {
      // Basic lighting calculation
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      float NdotL = max(dot(vNormal, lightDir), 0.0);
      
      // Create halftone pattern based on lighting
      float brightness = NdotL * uIntensity;
      float scaledDotSize = uDotSize * (1.0 - brightness * 0.7);
      
      // Generate halftone dots
      float dotPattern = halftone(vUv * 20.0, scaledDotSize, uDotSpacing);
      
      // Mix base color with dot pattern
      vec3 finalColor = mix(uColor * 0.3, uColor, dotPattern);
      finalColor *= brightness + 0.3; // Ensure some base visibility
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};