# 3dBlume

Transform 3D models into stunning web experiences with custom shaders and animations. No coding required.

## Features

- **Custom Shaders**: Comic book dots, holographic effects, sketch styles, and more
- **Real-time Preview**: See changes instantly with interactive controls
- **Web Components**: Framework-agnostic embeds that work everywhere
- **Rich Animations**: Rotation, floating, pulsing, and mouse interactions
- **Mobile Optimized**: Responsive design with automatic performance scaling

## Quick Start

```bash
# Install dependencies
npm install

# Start development servers
npm run dev

# Build for production  
npm run build
```

## Development

This is a monorepo with the following packages:

- **packages/web-component**: The embeddable 3D viewer component
- **packages/studio**: Model upload and shader editing interface  
- **packages/shared**: Shared types, utilities, and shader presets
- **apps/landing**: Marketing landing page
- **apps/api**: Backend API for file processing

### Running Individual Apps

```bash
# Studio (shader editor) - http://localhost:3001
cd packages/studio && npm run dev

# Landing page - http://localhost:3000  
cd apps/landing && npm run dev
```

## Usage

1. **Upload Model**: Drag and drop your GLTF/GLB file
2. **Choose Shader**: Select from presets or create custom effects
3. **Add Animation**: Apply rotation, floating, or interaction effects
4. **Generate Embed**: Copy the web component code
5. **Paste Anywhere**: Works in any HTML page or framework

## Embed Example

```html
<script src="https://cdn.3dblume.com/v1/loader.js"></script>
<bloom-viewer 
  model-url="path/to/your/model.glb"
  width="100%" 
  height="400px">
</bloom-viewer>
```

## Tech Stack

- **Frontend**: Three.js + GSAP + Lit Web Components
- **Build**: Vite + TypeScript + Turbo
- **Deploy**: Vercel

## License

MIT