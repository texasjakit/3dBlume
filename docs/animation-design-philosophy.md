# Animation Design Philosophy

## Core Principle: "Hints of Motion"
Web 3D should feel alive but never distracting. Think Apple product videos or high-end portfolio sites - subtle, sophisticated motion that enhances rather than dominates.

## Current Problems
- Aggressive spinning animations are unprofessional 
- Complex controls intimidate non-technical users
- Mathematical parameters don't translate to design intent

## User-Friendly Animation Templates

### 1. Mouse Awareness Animations
**"Cursor Tilt"** - Object tilts 2-5° toward mouse cursor
```
Intensity: 0-100% (maps to 0-5° rotation)
Speed: How quickly it responds to cursor movement
```

**"Mouse Follow"** - Object gently rotates to face cursor position
```
Intensity: 0-100% (maps to 0-15° max rotation) 
Dampening: How smoothly it follows (spring physics)
```

**"Shy"** - Object leans slightly away from cursor
```
Intensity: 0-100% (maps to 0-3° away movement)
Distance: How close cursor needs to be to trigger
```

### 2. Idle Behaviors
**"Breathing"** - Very subtle scale pulsing
```
Intensity: 0-100% (maps to 1.0 to 1.01-1.05 scale)
Rhythm: Breathing rate (slow/normal/quick)
```

**"Gentle Float"** - Subtle vertical bobbing
```
Intensity: 0-100% (maps to ±0.05 to ±0.2 units)
Pattern: Sine wave, random drift, or custom curve
```

**"Ambient Rotation"** - Extremely slow rotation
```
Speed: 30-300 seconds per full rotation
Axis: X, Y, Z, or custom vector
```

### 3. Interaction States
**"Hover Lift"** - Slight upward movement + subtle effects when hovered
```
Lift: 0-100% (maps to 0-0.3 units upward)
Glow: Optional subtle emission increase
Shadow: Optional shadow softening
```

**"Focus Draw"** - Subtle scale increase when object enters viewport
```
Scale: 0-100% (maps to 1.0 to 1.1 scale increase)
Transition: Spring, ease, or custom timing
```

## Implementation Strategy

### Template System
```javascript
// Instead of this (technical):
{
  rotationSpeed: 0.02,
  axis: [0, 1, 0], 
  dampening: 0.95,
  maxAngle: Math.PI * 0.08
}

// Users get this (descriptive):
{
  template: "Mouse Follow",
  intensity: 70,        // 0-100%
  speed: "Normal",      // Slow/Normal/Quick  
  combine: ["Breathing"] // Optional additional behaviors
}
```

### User Interface
- **Template Dropdown**: "Mouse Follow", "Gentle Breathing", "Hover Lift"
- **Intensity Slider**: "Subtle" → "Noticeable" (0-100%)
- **Speed Control**: "Slow" → "Quick" with descriptive labels
- **Combine Checkbox**: "Add idle breathing", "Include hover effects"

### Technical Benefits
- Complex 3D math hidden behind simple controls
- Real-time preview as user adjusts settings  
- Multiple templates can be combined safely
- Automatic conflict resolution (e.g., competing rotations)

## Design Goals
1. **Accessible**: Non-coders can create sophisticated 3D animations
2. **Professional**: Subtle enough for business/portfolio websites
3. **Performant**: Optimized animations that don't impact page speed
4. **Flexible**: Template system allows for custom behaviors

## Next Steps
1. Implement template engine with mathematical mappings
2. Create intuitive UI with descriptive controls
3. Build library of proven animation combinations
4. Add real-time preview system for immediate feedback