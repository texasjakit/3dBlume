# Deployment Guide

This guide covers deploying 3dBlume to production using Vercel.

## Prerequisites

- Vercel account
- GitHub repository
- Domain name (optional)

## Environment Setup

### 1. Environment Variables

Create production environment variables in Vercel dashboard:

```bash
# Required
NODE_ENV=production
VITE_APP_NAME=3dBlume
VITE_API_URL=https://your-domain.vercel.app/api
VITE_CDN_URL=https://your-domain.vercel.app

# File Upload
MAX_FILE_SIZE=50MB
ALLOWED_FILE_TYPES=.gltf,.glb,.obj,.fbx

# Storage (AWS S3)
AWS_ACCESS_KEY_ID=your_aws_key
AWS_SECRET_ACCESS_KEY=your_aws_secret
AWS_S3_BUCKET=3dblume-models
AWS_REGION=us-east-1

# Analytics (optional)
VITE_ANALYTICS_ID=your_google_analytics_id
```

### 2. Vercel Configuration

Create `vercel.json` in project root:

```json
{
  "version": 2,
  "builds": [
    {
      "src": "apps/landing/package.json",
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    },
    {
      "src": "packages/studio/package.json", 
      "use": "@vercel/static-build",
      "config": {
        "distDir": "dist"
      }
    },
    {
      "src": "apps/api/package.json",
      "use": "@vercel/node"
    }
  ],
  "routes": [
    {
      "src": "/studio/(.*)",
      "dest": "/studio/$1"
    },
    {
      "src": "/api/(.*)",
      "dest": "/api/$1"
    },
    {
      "src": "/(.*)",
      "dest": "/landing/$1"
    }
  ],
  "functions": {
    "apps/api/dist/server.js": {
      "maxDuration": 30
    }
  }
}
```

## Build Configuration

### 1. Update Package Scripts

Ensure build scripts work for production:

```json
{
  "scripts": {
    "build": "turbo build",
    "build:web-component": "cd packages/web-component && npm run build",
    "build:studio": "cd packages/studio && npm run build", 
    "build:landing": "cd apps/landing && npm run build",
    "build:api": "cd apps/api && npm run build"
  }
}
```

### 2. CDN Setup for Web Components

The web component needs to be served from a CDN for embed usage.

#### Option A: Vercel Edge Network
```typescript
// packages/web-component/vite.config.ts
export default defineConfig({
  build: {
    lib: {
      entry: 'src/index.ts',
      name: '3DBlume',
      fileName: 'bloom-viewer',
      formats: ['es', 'umd']
    },
    rollupOptions: {
      output: {
        assetFileNames: 'assets/[name].[hash][extname]'
      }
    }
  },
  define: {
    'process.env.CDN_URL': JSON.stringify(process.env.VITE_CDN_URL)
  }
});
```

#### Option B: AWS CloudFront
```bash
# Deploy web component to S3 + CloudFront
aws s3 sync packages/web-component/dist s3://3dblume-cdn/v1/
aws cloudfront create-invalidation --distribution-id YOUR_ID --paths "/v1/*"
```

## Deployment Steps

### 1. Automatic Deployment (Recommended)

Connect your GitHub repository to Vercel:

1. Go to [vercel.com](https://vercel.com)
2. Click "New Project"
3. Import your GitHub repository
4. Configure build settings:
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

### 2. Manual Deployment

```bash
# Install Vercel CLI
npm i -g vercel

# Login to Vercel
vercel login

# Deploy
vercel --prod
```

## Domain Configuration

### 1. Custom Domain
1. Add domain in Vercel dashboard
2. Configure DNS records:
   - `A` record: `76.76.19.61` 
   - `CNAME` record: `cname.vercel-dns.com`

### 2. CDN Subdomain
For web component CDN:
- `cdn.yourdomain.com` → Points to Vercel or CloudFront

## Performance Optimization

### 1. Bundle Analysis
```bash
# Analyze bundle size
npm run build
npx bundle-analyzer packages/web-component/dist
```

### 2. Compression
Vercel automatically enables:
- Gzip compression
- Brotli compression
- Image optimization

### 3. Caching Strategy
```javascript
// vercel.json - Cache headers
{
  "headers": [
    {
      "source": "/cdn/v1/(.*)",
      "headers": [
        {
          "key": "Cache-Control",
          "value": "public, max-age=31536000, immutable"
        }
      ]
    },
    {
      "source": "/api/(.*)",
      "headers": [
        {
          "key": "Cache-Control", 
          "value": "public, max-age=300"
        }
      ]
    }
  ]
}
```

## Monitoring & Analytics

### 1. Vercel Analytics
```bash
# Install Vercel Analytics
npm install @vercel/analytics

# Add to landing page
import { Analytics } from '@vercel/analytics/react';
```

### 2. Performance Monitoring
```typescript
// Add to web component
if (typeof window !== 'undefined' && window.performance) {
  const paintTime = performance.getEntriesByType('paint')[1]?.startTime;
  console.log('First Contentful Paint:', paintTime);
}
```

### 3. Error Tracking
Consider integrating:
- Sentry for error tracking
- LogRocket for user sessions
- Google Analytics for usage metrics

## Production Checklist

### Pre-deployment
- [ ] Environment variables configured
- [ ] Build succeeds locally
- [ ] All tests pass
- [ ] TypeScript compilation successful
- [ ] Bundle size within limits (< 100KB for web component)
- [ ] Performance testing completed

### Post-deployment  
- [ ] Landing page loads correctly
- [ ] Studio interface functional
- [ ] Web component embed works
- [ ] File upload working
- [ ] Shader presets load correctly
- [ ] Mobile compatibility verified
- [ ] Analytics tracking active

## Rollback Strategy

### 1. Vercel Deployments
Vercel keeps deployment history:
```bash
# List deployments
vercel list

# Promote previous deployment
vercel promote [deployment-url]
```

### 2. Feature Flags
Use environment variables for feature toggles:
```typescript
const ENABLE_SHADER_EDITOR = process.env.VITE_ENABLE_SHADER_EDITOR === 'true';
```

## Troubleshooting

### Common Issues

1. **Build Failures**
   - Check TypeScript errors
   - Verify import paths
   - Ensure all dependencies installed

2. **Runtime Errors**
   - Check browser console
   - Verify environment variables
   - Test in incognito mode

3. **Performance Issues**
   - Analyze bundle size
   - Check network requests
   - Profile Three.js performance

4. **CORS Issues**
   - Configure API headers
   - Check CDN configuration
   - Verify domain settings

### Debug Commands
```bash
# Check build locally
npm run build
npm run preview

# Test production bundle
NODE_ENV=production npm start

# Analyze bundle
npx webpack-bundle-analyzer dist
```

## Security Considerations

1. **File Upload Security**
   - Validate file types
   - Scan for malicious content
   - Limit file sizes

2. **API Security**
   - Rate limiting
   - Input validation
   - CORS configuration

3. **Content Security Policy**
```html
<meta http-equiv="Content-Security-Policy" 
      content="default-src 'self'; 
               script-src 'self' 'unsafe-inline' cdn.3dblume.com;
               style-src 'self' 'unsafe-inline';
               img-src 'self' data: blob:;">
```

---

Your 3dBlume deployment should now be live! 🚀

For issues, check Vercel dashboard logs and browser developer tools.