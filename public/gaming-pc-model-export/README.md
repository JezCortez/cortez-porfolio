# Gaming PC Model Export

This folder contains the extracted code snippets and setup notes required to reuse the gaming desktop PC 3D model in another project.

## Included files

- snippets/CanvasLoader.tsx
- snippets/ComputersCanvas.tsx
- snippets/HeroSectionExample.tsx
- assets/desktop_pc/*
- requirements.md
- ATTRIBUTION.txt

## Quick integration

1. Copy snippets/ComputersCanvas.tsx and snippets/CanvasLoader.tsx into your project.
2. Copy assets/desktop_pc from this export into your target project's public folder.
3. Install dependencies listed in requirements.md.
4. Render <ComputersCanvas /> in any section/page where you want the model.
5. Keep attribution from ATTRIBUTION.txt in your project docs/site credits.

## Where this came from in the current codebase

- Model canvas logic: src/components/canvas/computers.tsx
- Hero usage: src/components/hero.tsx
- Canvas barrel export: src/components/canvas/index.ts
- Component barrel export: src/components/index.ts
- App composition: src/app.tsx
- React mount: src/main.tsx
- Model assets: public/desktop_pc/
