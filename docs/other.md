# ShaderForge - Documentation & Architecture

## Core Philosophy

**First Principle:** A web designer should be able to go from 3D model to stunning web visual in under 60 seconds without writing code or understanding shaders.

**Delivery Method:** Embedded Web Components - the most stable, framework-agnostic solution that works everywhere HTML works.

## User Workflow (The Golden Path)

### 30-Second Quick Start
1. **Drop** your 3D file onto the upload zone
2. **Pick** a shader preset (or use auto-suggest)
3. **Copy** the embed code
4. **Paste** into your website
5. Done. It just works.

### The Actual User Journey

```
User arrives → Sees immediate visual examples → Uploads model → 
Real-time preview loads → Clicks through shader presets → 
Tweaks 1-2 sliders → Copies embed code → It works everywhere
```

## Technical Architecture

### Tech Stack (Maximum Stability)

**Editor/Platform:**
- **Vanilla JavaScript ES6** - No framework churn, works forever
- **Three.js** - Direct usage, no wrapper libraries
- **PostgreSQL** - Battle-tested data storage
- **Node.js + Express** - Simple, stable backend
- **AWS S3** - Reliable file storage
- **CloudFront** - CDN for global performance

**Embed Delivery:**
- **Web Components** - W3C standard, works in all modern browsers
- **Vanilla Three.js** - Minimal bundle, maximum compatibility
- **Self-contained** - No external dependencies

### Why This Stack?

- **No React/Vue/Svelte** in embeds = works on any site regardless of their stack
- **Web Components** = future-proof W3C standard
- **PostgreSQL over Firebase** = you own your data, predictable costs
- **Express over trendy frameworks** = boring, stable, hireable talent
- **AWS over smaller providers** = never goes down, enterprise-ready

## System Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     Editor Interface                      │
│                    (editor.shaderforge.io)               │
└────────────────────┬────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────┐
│                      API Layer                           │
│                   (api.shaderforge.io)                   │
│                                                          │
│  • Model processing    • Shader compilation              │
│  • Optimization        • Embed generation                │
└────────┬───────────────────────────────┬────────────────┘
         │                               │
         ▼                               ▼
┌──────────────────┐           ┌──────────────────────────┐
│   PostgreSQL     │           │        S3 + CDN          │
│                  │           │                          │
│ • User data      │           │ • Optimized models       │
│ • Shader params  │           │ • Texture files          │
│ • Embed configs  │           │ • Compiled shaders       │
└──────────────────┘           └──────────────────────────┘
                                         │
                                         ▼
┌─────────────────────────────────────────────────────────┐
│                    Embed Delivery                        │
│                   (cdn.shaderforge.io)                   │
│                                                          │
│  <shader-forge src="model-id-here"></shader-forge>      │
└─────────────────────────────────────────────────────────┘
```

## File Structure

```
shaderforge/
├── editor/
│   ├── index.html
│   ├── css/
│   │   └── main.css
│   ├── js/
│   │   ├── uploader.js
│   │   ├── viewport.js
│   │   ├── shader-library.js
│   │   ├── controls.js
│   │   └── export.js
│   └── shaders/
│       ├── templates/
│       │   ├── toon.glsl
│       │   ├── halftone.glsl
│       │   ├── fresnel.glsl
│       │   └── ...
│       └── includes/
│           ├── noise.glsl
│           └── utils.glsl
├── api/
│   ├── server.js
│   ├── routes/
│   │   ├── upload.js
│   │   ├── process.js
│   │   ├── embed.js
│   │   └── auth.js
│   ├── middleware/
│   │   ├── optimize.js
│   │   └── cache.js
│   └── db/
│       └── schema.sql
├── embed/
│   ├── shader-forge.js (Web Component)
│   ├── loader.js (Lightweight initializer)
│   └── build.js (Bundler config)
└── cdn/
    └── [Generated files served via CloudFront]
```

## Embed Implementation

### For End Users (What They Copy/Paste)

```html
<!-- Option 1: Simple (Recommended) -->
<script src="https://cdn.shaderforge.io/v1/loader.js"></script>
<shader-forge model="abc123" width="100%" height="400"></shader-forge>

<!-- Option 2: Async Loading (Performance-First) -->
<script>
  (function(){
    var s=document.createElement('script');
    s.src='https://cdn.shaderforge.io/v1/loader.js';
    s.async=true;
    document.head.appendChild(s);
  })();
</script>
<shader-forge model="abc123" loading="lazy"></shader-forge>

<!-- Option 3: iframe Fallback (Maximum Compatibility) -->
<iframe 
  src="https://embed.shaderforge.io/abc123" 
  width="100%" 
  height="400" 
  frameborder="0">
</iframe>
```

### Web Component Architecture

```javascript
// shader-forge.js - The actual web component
class ShaderForge extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
  }

  connectedCallback() {
    const modelId = this.getAttribute('model');
    this.initializeThree();
    this.loadModel(modelId);
    this.setupInteraction();
  }

  initializeThree() {
    // Minimal Three.js setup
    // No external dependencies
    // Built-in fallbacks for WebGL issues
  }

  loadModel(id) {
    // Fetch from CDN
    // Progressive loading
    // Error boundaries
  }
}

customElements.define('shader-forge', ShaderForge);
```

## Database Schema

```sql
-- Core tables only, expand as needed
CREATE TABLE users (
  id UUID PRIMARY KEY,
  email VARCHAR(255) UNIQUE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE models (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES users(id),
  file_url TEXT,
  optimized_url TEXT,
  metadata JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE embeds (
  id VARCHAR(8) PRIMARY KEY, -- Short IDs for embeds
  model_id UUID REFERENCES models(id),
  shader_config JSONB,
  view_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_embeds_model ON embeds(model_id);
CREATE INDEX idx_models_user ON models(user_id);
```

## Shader System

### Modular Shader Architecture

```glsl
// Base vertex shader (shared)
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
```

```glsl
// Fragment shader template
precision highp float;

varying vec3 vNormal;
varying vec2 vUv;
varying vec3 vPosition;

// User-controllable uniforms
uniform vec3 uColor;
uniform float uIntensity;
uniform sampler2D uTexture;

// Shader-specific includes
#include <noise>
#include <lighting>

void main() {
  vec3 color = uColor;
  
  // Shader-specific logic here
  #ifdef TOON
    color = toonShading(color, vNormal);
  #endif
  
  #ifdef HALFTONE
    color = halftone(color, vUv);
  #endif
  
  gl_FragColor = vec4(color, 1.0);
}
```

## Model Processing Pipeline

```javascript
// optimize.js - Server-side model processing
async function processModel(inputFile) {
  const pipeline = [
    validateModel,      // Check file integrity
    extractGeometry,    // Parse 3D data
    optimizeGeometry,   // Reduce polygons if needed
    compressTextures,   // Optimize images
    generateLODs,       // Create level-of-detail versions
    packageForWeb      // Final optimization
  ];
  
  let model = inputFile;
  for (const step of pipeline) {
    model = await step(model);
  }
  
  return {
    original: inputFile.url,
    optimized: model.url,
    metadata: model.info
  };
}
```

## Performance Requirements

### Embed Performance Targets
- **Initial Load:** < 100kb for loader script
- **Model Load:** Progressive, first paint in < 1 second
- **Frame Rate:** 60fps on modern devices, 30fps minimum
- **Fallback:** Static image for no WebGL support

### Optimization Strategy
```javascript
// Automatic quality adjustment
const performanceMonitor = {
  targetFPS: 30,
  currentQuality: 'high',
  
  adjust() {
    if (this.fps < this.targetFPS) {
      this.decreaseQuality();
    } else if (this.fps > 50 && this.currentQuality !== 'high') {
      this.increaseQuality();
    }
  },
  
  qualitySettings: {
    high: { shadows: true, antialias: true, pixelRatio: 2 },
    medium: { shadows: false, antialias: true, pixelRatio: 1 },
    low: { shadows: false, antialias: false, pixelRatio: 0.5 }
  }
};
```

## API Endpoints

```javascript
// RESTful, predictable, versioned
const API = {
  // Model operations
  'POST   /api/v1/upload': 'Upload new model',
  'GET    /api/v1/models/:id': 'Get model data',
  'PUT    /api/v1/models/:id': 'Update model settings',
  'DELETE /api/v1/models/:id': 'Delete model',
  
  // Shader operations  
  'GET    /api/v1/shaders': 'List available shaders',
  'POST   /api/v1/shaders/apply': 'Apply shader to model',
  
  // Embed operations
  'POST   /api/v1/embed': 'Generate embed code',
  'GET    /api/v1/embed/:id': 'Get embed configuration',
  
  // Analytics (for users)
  'GET    /api/v1/analytics/:embedId': 'View counts, performance'
};
```

## Security Considerations

```javascript
// Content Security Policy for embeds
const CSP = {
  'default-src': ["'self'"],
  'script-src': ["'self'", "'unsafe-inline'", 'cdn.shaderforge.io'],
  'style-src': ["'self'", "'unsafe-inline'"],
  'img-src': ["'self'", 'data:', 'blob:', 'cdn.shaderforge.io'],
  'connect-src': ["'self'", 'api.shaderforge.io']
};

// Model validation
const validateUpload = (file) => {
  const maxSize = 50 * 1024 * 1024; // 50MB
  const allowedTypes = ['.obj', '.gltf', '.glb', '.fbx'];
  const allowedMimes = ['model/gltf+json', 'model/gltf-binary'];
  
  // Scan for malicious content
  // Validate structure
  // Check textures
  return isValid;
};
```

## Launch Checklist

### Week 1: Core Infrastructure
- [ ] Set up AWS account and S3 buckets
- [ ] Configure CloudFront CDN
- [ ] Initialize PostgreSQL database
- [ ] Deploy basic Node.js API
- [ ] Create upload endpoint

### Week 2: Editor MVP
- [ ] Basic Three.js viewport
- [ ] Model upload and display
- [ ] First 3 shader implementations
- [ ] Parameter controls
- [ ] Export embed code function

### Week 3: Embed System
- [ ] Web Component implementation
- [ ] CDN deployment pipeline
- [ ] Cross-browser testing
- [ ] Performance monitoring
- [ ] Fallback mechanisms

### Week 4: Polish & Launch
- [ ] Landing page
- [ ] Documentation site
- [ ] Example gallery
- [ ] Load testing
- [ ] Soft launch to beta users

## Success Metrics

```javascript
// Track what matters
const metrics = {
  activation: 'User creates first embed',
  retention: 'User creates 2nd embed within 7 days',
  performance: 'Embed loads in < 2 seconds on 3G',
  reliability: '99.9% uptime for embed delivery',
  satisfaction: 'Support tickets < 1% of active users'
};
```

## Development Principles

1. **Boring is Good** - Use proven tech that won't break
2. **User Time is Sacred** - Every second counts in the workflow  
3. **It Just Works** - No configuration needed for embeds
4. **Progressive Enhancement** - Beautiful on high-end, functional on potatoes
5. **Own Your Stack** - Minimize external dependencies

## Getting Started (For Developers)

```bash
# Clone and setup
git clone https://github.com/yourusername/shaderforge
cd shaderforge
npm install

# Environment variables
cp .env.example .env
# Edit .env with your AWS credentials and database

# Database setup
psql -U postgres -f api/db/schema.sql

# Development
npm run dev:api    # Start API server
npm run dev:editor # Start editor dev server
npm run dev:embed  # Watch and build embed component

# Production build
npm run build
npm run deploy
```

---

This architecture prioritizes **stability**, **simplicity**, and **speed**. Every technical decision stems from the core user need: making 3D look amazing on the web without friction.

The boring tech stack means you can focus on making exceptional shaders rather than fighting framework updates. The Web Component approach ensures your embeds work everywhere, forever.