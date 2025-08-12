import { ShaderConfig } from '../types';

export const sketchStyleShader: ShaderConfig = {
  id: 'sketch-style',
  name: 'Sketch Style',
  category: 'sketch',
  uniforms: {
    uColor: {
      type: 'color',
      value: '#2d3748',
      label: 'Ink Color'
    },
    uLineIntensity: {
      type: 'float',
      value: 1.2,
      min: 0.1,
      max: 3.0,
      step: 0.1,
      label: 'Line Intensity'
    },
    uCrossHatchScale: {
      type: 'float',
      value: 8.0,
      min: 2.0,
      max: 20.0,
      step: 0.5,
      label: 'Crosshatch Scale'
    },
    uPaperColor: {
      type: 'color',
      value: '#f7fafc',
      label: 'Paper Color'
    }
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vPosition;
    varying vec3 vWorldPosition;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vUv = uv;
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      vWorldPosition = (modelMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform vec3 uPaperColor;
    uniform float uLineIntensity;
    uniform float uCrossHatchScale;
    
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vPosition;
    varying vec3 vWorldPosition;

    // Noise function
    float random(vec2 st) {
      return fract(sin(dot(st.xy, vec2(12.9898,78.233))) * 43758.5453123);
    }

    float noise(vec2 st) {
      vec2 i = floor(st);
      vec2 f = fract(st);
      float a = random(i);
      float b = random(i + vec2(1.0, 0.0));
      float c = random(i + vec2(0.0, 1.0));
      float d = random(i + vec2(1.0, 1.0));
      vec2 u = f * f * (3.0 - 2.0 * f);
      return mix(a, b, u.x) + (c - a)* u.y * (1.0 - u.x) + (d - b) * u.x * u.y;
    }

    float crosshatch(vec2 uv, float brightness) {
      float scale = uCrossHatchScale;
      
      // Diagonal lines
      float line1 = sin((uv.x + uv.y) * scale) * 0.5 + 0.5;
      float line2 = sin((uv.x - uv.y) * scale) * 0.5 + 0.5;
      
      // Combine based on brightness
      float hatch = 1.0;
      
      if (brightness < 0.8) {
        hatch = min(hatch, line1);
      }
      if (brightness < 0.6) {
        hatch = min(hatch, line2);
      }
      if (brightness < 0.4) {
        hatch = min(hatch, sin(uv.x * scale * 2.0) * 0.5 + 0.5);
      }
      if (brightness < 0.2) {
        hatch = min(hatch, sin(uv.y * scale * 2.0) * 0.5 + 0.5);
      }
      
      return hatch;
    }

    void main() {
      // Basic lighting calculation
      vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
      float NdotL = max(dot(vNormal, lightDir), 0.0);
      
      // Add ambient lighting
      float brightness = NdotL * 0.8 + 0.2;
      
      // Add some noise for hand-drawn feel
      vec2 noiseUv = vUv * 50.0 + vWorldPosition.xy * 0.1;
      float paperNoise = noise(noiseUv) * 0.1;
      brightness += paperNoise;
      
      // Calculate crosshatch pattern
      float hatch = crosshatch(vUv * 20.0, brightness);
      
      // Mix ink color with paper color based on hatching
      vec3 finalColor = mix(uColor, uPaperColor, hatch * uLineIntensity);
      
      // Add slight edge darkening
      vec3 viewDirection = normalize(vPosition);
      float fresnel = 1.0 - abs(dot(vNormal, viewDirection));
      finalColor = mix(finalColor, uColor, fresnel * 0.3);
      
      gl_FragColor = vec4(finalColor, 1.0);
    }
  `
};