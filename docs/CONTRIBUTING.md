# Contributing to 3dBlume

Thank you for your interest in contributing to 3dBlume! This guide will help you get started.

## Development Setup

### Prerequisites
- Node.js 18+ 
- npm or pnpm
- Git

### Installation
```bash
# Clone the repository
git clone https://github.com/yourusername/3dblume.git
cd 3dblume

# Install dependencies
npm install

# Copy environment variables
cp .env.example .env

# Start development servers
npm run dev
```

### Project Structure
```
3dBlume/
├── packages/
│   ├── web-component/     # Embeddable viewer component
│   ├── studio/           # Shader editing interface
│   └── shared/           # Shared utilities and types
├── apps/
│   ├── landing/          # Marketing landing page
│   └── api/              # Backend API
└── docs/                 # Documentation
```

## Development Workflow

### Making Changes
1. Create a feature branch: `git checkout -b feature/your-feature-name`
2. Make your changes
3. Test your changes: `npm run test`
4. Check types: `npm run typecheck`
5. Lint code: `npm run lint`
6. Commit your changes: `git commit -m "feat: add your feature"`
7. Push to your fork: `git push origin feature/your-feature-name`
8. Create a Pull Request

### Commit Convention
We use conventional commits:
- `feat:` New features
- `fix:` Bug fixes
- `docs:` Documentation changes
- `style:` Code formatting
- `refactor:` Code refactoring
- `test:` Adding tests
- `chore:` Maintenance tasks

### Adding New Shaders
1. Create shader file in `packages/shared/src/shaders/your-shader.ts`
2. Follow the `ShaderConfig` interface
3. Add uniform controls for user customization
4. Export from `packages/shared/src/index.ts`
5. Add to studio preset list
6. Test with various 3D models

### Testing
- **Manual Testing**: Use the studio interface with various GLTF/GLB models
- **Visual Testing**: Verify shaders work across different devices
- **Performance Testing**: Ensure 60fps on desktop, 30fps on mobile
- **Compatibility Testing**: Test embed in different websites/frameworks

## Code Style

### TypeScript Guidelines
- Use strict mode
- Prefer explicit types over `any`
- Use modern ES6+ features
- Follow existing naming conventions

### Shader Guidelines
- Comment complex GLSL code
- Use meaningful uniform names
- Provide min/max ranges for parameters
- Test performance on mobile devices

### Component Guidelines
- Use Lit web components for UI
- Follow reactive property patterns
- Handle errors gracefully
- Provide loading states

## Performance Requirements

### Web Component
- Bundle size < 100KB gzipped
- First paint < 1 second
- 60fps on desktop, 30fps minimum on mobile
- Graceful degradation for older devices

### Studio Interface
- Responsive design (mobile-first)
- Real-time shader compilation
- Drag & drop file handling
- Error boundary handling

## Browser Support
- Chrome 80+
- Firefox 78+
- Safari 13+
- Edge 80+
- Mobile browsers with WebGL support

## Questions?

- Create an issue for bugs or feature requests
- Start discussions for design decisions
- Check existing issues before creating new ones

Happy coding! 🚀