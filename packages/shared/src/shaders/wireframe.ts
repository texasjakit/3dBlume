import { ShaderConfig } from '../types';

export const wireframeShader: ShaderConfig = {
  id: 'wireframe',
  name: 'Enhanced Wireframe',
  category: 'wireframe',
  uniforms: {
    uColor: {
      type: 'color',
      value: '#00ff88',
      label: 'Wire Color'
    },
    uThickness: {
      type: 'float',
      value: 0.015,
      min: 0.001,
      max: 0.1,
      step: 0.001,
      label: 'Wire Thickness'
    },
    uGlow: {
      type: 'float',
      value: 2.0,
      min: 0.1,
      max: 5.0,
      step: 0.1,
      label: 'Glow Intensity'
    }
  },
  vertexShader: `
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vPosition;
    varying vec3 vBarycentric;

    attribute vec3 barycentric;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vUv = uv;
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      vBarycentric = barycentric;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform vec3 uColor;
    uniform float uThickness;
    uniform float uGlow;
    
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vPosition;
    varying vec3 vBarycentric;

    float edgeFactor() {
      vec3 d = fwidth(vBarycentric);
      vec3 a3 = smoothstep(vec3(0.0), d * uThickness, vBarycentric);
      return min(min(a3.x, a3.y), a3.z);
    }

    void main() {
      // Create wireframe effect
      float edge = 1.0 - edgeFactor();
      
      // Add glow effect
      vec3 viewDirection = normalize(vPosition);
      float fresnel = pow(1.0 - abs(dot(vNormal, viewDirection)), uGlow);
      
      // Combine wireframe and glow
      vec3 color = uColor * (edge + fresnel * 0.3);
      
      // Add transparency for interior
      float alpha = edge + fresnel * 0.5;
      alpha = clamp(alpha, 0.1, 1.0);
      
      gl_FragColor = vec4(color, alpha);
    }
  `
};