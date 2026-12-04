# Mobile-First RTL PWA over Native Mobile

We chose to build Bloomy as a mobile-first Persian RTL Progressive Web App using Next.js (App Router, TypeScript, Tailwind CSS) rather than native iOS/Android binaries.

## Considered Options

- **React Native / Expo**: Native feel, but Iranian users face Apple App Store restrictions and sideloading friction, and native apps do not serve the SEO goals explicitly requested for Bloomy's coffee magazine and roastery directory.
- **Pure Client-Only Vite SPA**: Simpler static deployment, but lacks server-side rendering for SEO and requires a separate backend service for persistence.

## Consequences

- Tasters install Bloomy directly on iOS/Android home screens with zero store gate.
- Story Studio exports crisp 1080×1920 PNGs and transparent PNG stickers directly in the browser using HTML5 Canvas + Web Share API.
- Desktop viewers see a refined centered mobile canvas frame with full touch/mouse support while mobile devices render edge-to-edge.
