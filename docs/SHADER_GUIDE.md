# Shader Development Guide

This guide explains how to create custom shaders for 3dBlume.

## Shader Structure

Every shader in 3dBlume follows the `ShaderConfig` interface:

```typescript
export interface ShaderConfig {
  id: string;                    // Unique identifier
  name: string;                  // Display name
  category: ShaderCategory;      // Category for organization
  uniforms: Record<string, ShaderUniform>;  // User controls
  vertexShader: string;         // GLSL vertex shader
  fragmentShader: string;       // GLSL fragment shader
  thumbnail?: string;           // Preview image URL
}
```

## Creating a New Shader

### 1. Basic Template

```typescript
import { ShaderConfig } from '../types.js';

export const yourShader: ShaderConfig = {
  id: 'your-shader-name',
  name: 'Your Shader Display Name',
  category: 'stylized', // or 'photorealistic', 'comic', etc.
  uniforms: {
    uColor: {
      type: 'color',
      value: '#ff6b35',
      label: 'Base Color'
    },
    uIntensity: {
      type: 'float',
      value: 1.0,
      min: 0.0,
      max: 3.0,
      step: 0.1,
      label: 'Intensity'
    }
  },
  vertexShader: \`
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vPosition;

    void main() {
      vNormal = normalize(normalMatrix * normal);
      vUv = uv;
      vPosition = (modelViewMatrix * vec4(position, 1.0)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  \`,
  fragmentShader: \`
    uniform vec3 uColor;
    uniform float uIntensity;
    
    varying vec3 vNormal;
    varying vec2 vUv;
    varying vec3 vPosition;

    void main() {
      // Your shader logic here
      vec3 color = uColor * uIntensity;
      gl_FragColor = vec4(color, 1.0);
    }
  \`
};
```

### 2. Uniform Types

Available uniform types for user controls:

| Type | Description | Properties |
|------|-------------|------------|
| `float` | Number slider | `min`, `max`, `step` |
| `vec2` | 2D vector | `min`, `max`, `step` |
| `vec3` | 3D vector | `min`, `max`, `step` |
| `vec4` | 4D vector | `min`, `max`, `step` |
| `color` | Color picker | - |
| `texture` | Image upload | - |

### 3. Built-in Varyings

Standard varyings available in fragment shader:

```glsl
varying vec3 vNormal;      // Surface normal
varying vec2 vUv;          // UV coordinates
varying vec3 vPosition;    // View space position
varying vec3 vWorldPosition; // World space position (if needed)
```

## Shader Examples

### Comic Book Halftone Effect

```glsl
// Fragment shader
uniform vec3 uColor;
uniform float uDotSize;
uniform float uSpacing;

float halftone(vec2 uv, float dotSize, float spacing) {
  vec2 grid = floor(uv / spacing);
  vec2 center = (grid + 0.5) * spacing;
  float dist = distance(uv, center);
  return smoothstep(dotSize * 0.8, dotSize, dist);
}

void main() {
  vec3 lightDir = normalize(vec3(1.0, 1.0, 1.0));
  float NdotL = max(dot(vNormal, lightDir), 0.0);
  
  float brightness = NdotL;
  float scaledDotSize = uDotSize * (1.0 - brightness * 0.7);
  
  float dotPattern = halftone(vUv * 20.0, scaledDotSize, uSpacing);
  vec3 finalColor = mix(uColor * 0.3, uColor, dotPattern);
  
  gl_FragColor = vec4(finalColor, 1.0);
}
```

### Holographic Effect

```glsl
// Fragment shader
uniform float uTime;
uniform float uIntensity;

vec3 hsv2rgb(vec3 c) {
  vec4 K = vec4(1.0, 2.0 / 3.0, 1.0 / 3.0, 3.0);
  vec3 p = abs(fract(c.xxx + K.xyz) * 6.0 - K.www);
  return c.z * mix(K.xxx, clamp(p - K.xxx, 0.0, 1.0), c.y);
}

void main() {
  vec3 viewDirection = normalize(vPosition);
  float fresnel = dot(vNormal, viewDirection);
  fresnel = pow(1.0 - abs(fresnel), 2.0);

  float hue = vWorldPosition.y * 0.5 + uTime * 0.1;
  hue = fract(hue);
  
  vec3 rainbow = hsv2rgb(vec3(hue, 0.8, 1.0));
  vec3 color = rainbow * fresnel * uIntensity;
  
  gl_FragColor = vec4(color, 0.8 + fresnel * 0.2);
}
```

## Performance Guidelines

### Mobile Optimization
- Avoid complex loops in fragment shaders
- Use `lowp` precision for mobile: `precision lowp float;`
- Minimize texture lookups
- Use built-in functions (sin, cos, etc.) sparingly

### Shader Complexity Levels
- **Low**: Simple color/lighting calculations
- **Medium**: Pattern generation, noise functions
- **High**: Multiple texture lookups, complex math

### Performance Testing
```glsl
// Use conditional compilation for quality levels
#ifdef HIGH_QUALITY
  // Complex calculations
#else
  // Simplified version
#endif
```

## Common GLSL Functions

### Utility Functions
```glsl
// Smooth minimum
float smin(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (b - a) / k, 0.0, 1.0);
  return mix(b, a, h) - k * h * (1.0 - h);
}

// Remap value from one range to another
float remap(float value, float min1, float max1, float min2, float max2) {
  return min2 + (value - min1) * (max2 - min2) / (max1 - min1);
}

// Simple noise (pseudo-random)
float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}
```

### Pattern Generators
```glsl
// Checkerboard pattern
float checkerboard(vec2 uv, float scale) {
  vec2 grid = floor(uv * scale);
  return mod(grid.x + grid.y, 2.0);
}

// Stripe pattern
float stripes(vec2 uv, float scale) {
  return sin(uv.y * scale * 3.14159) * 0.5 + 0.5;
}
```

## Testing Your Shader

### Manual Testing Checklist
- [ ] Works on different 3D models (cube, sphere, complex meshes)
- [ ] Responds correctly to lighting changes
- [ ] Parameters provide meaningful visual changes
- [ ] No visual artifacts or seams
- [ ] Performs well on mobile devices
- [ ] Handles edge cases (very bright/dark models)

### Debug Tips
```glsl
// Visualize normals
gl_FragColor = vec4(vNormal * 0.5 + 0.5, 1.0);

// Visualize UVs
gl_FragColor = vec4(vUv, 0.0, 1.0);

// Check for NaN/inf
if (any(isnan(color)) || any(isinf(color))) {
  gl_FragColor = vec4(1.0, 0.0, 0.0, 1.0); // Red error
}
```

## Shader Categories

### Photorealistic
- PBR materials with metallic/roughness workflow
- Realistic lighting models (Cook-Torrance, etc.)
- Environment mapping and reflections

### Stylized
- Toon/cel shading
- Artistic interpretations
- Non-photorealistic rendering (NPR)

### Comic
- Halftone patterns
- Ben-Day dots
- Pop art effects

### Holographic
- Fresnel effects
- Iridescence
- Color shifting

### Technical
- Wireframe rendering
- X-ray effects
- Debug visualizations

## Publishing Your Shader

1. Create shader file in `packages/shared/src/shaders/`
2. Export from `packages/shared/src/index.ts`
3. Add thumbnail image to `public/shader-thumbnails/`
4. Test thoroughly with various models
5. Submit pull request with examples

## Advanced Topics

### Animation in Shaders
```glsl
// Time-based animation
uniform float uTime;
vec3 animatedColor = baseColor + sin(uTime) * 0.1;

// Model-based animation
vec3 worldPos = (modelMatrix * vec4(position, 1.0)).xyz;
float wave = sin(worldPos.y + uTime * 2.0);
```

### Multi-pass Effects
For complex effects requiring multiple rendering passes, coordinate with the web component architecture.

### Custom Attributes
If your shader requires additional vertex attributes, coordinate with the model loading system.

---

Happy shader coding! Create something amazing! ✨