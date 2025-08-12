import { ShaderConfig } from '../types';

export const holographicShader: ShaderConfig = {
  id: 'holographic',
  name: 'Holographic',
  category: 'holographic',
  uniforms: {
    uTime: {
      type: 'float',
      value: 0,
      label: 'Time'
    },
    uIntensity: {
      type: 'float',
      value: 1.0,
      min: 0.1,
      max: 3.0,
      step: 0.1,
      label: 'Intensity'
    },
    uShift: {
      type: 'float',
      value: 0.5,
      min: 0.0,
      max: 2.0,
      step: 0.1,
      label: 'Color Shift'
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
    uniform float uTime;
    uniform float uIntensity;
    uniform float uShift;
    
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vPosition;
    varying vec3 vWorldPosition;

    vec3 hsv2rgb(vec3 c) {
      vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
      vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
      return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
    }

    void main() {
      vec3 viewDirection = normalize(vPosition);
      float fresnel = dot(vNormal, viewDirection);
      fresnel = pow(1.0 - abs(fresnel), 2.0);

      // Create shifting rainbow colors
      float hue = uShift + vWorldPosition.y * 0.5 + uTime * 0.1;
      hue = fract(hue);
      
      vec3 rainbow = hsv2rgb(vec3(hue, 0.8, 1.0));
      
      // Combine with fresnel for edge-lit effect
      vec3 color = rainbow * fresnel * uIntensity;
      
      // Add some base color to prevent pure black
      color += rainbow * 0.2;
      
      gl_FragColor = vec4(color, 0.8 + fresnel * 0.2);
    }
  `
};