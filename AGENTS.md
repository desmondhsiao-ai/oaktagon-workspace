# Architecture
- Keep Stage L workflows in browser-safe `src/lib/stage` and `src/components/stage`, sharing one React provider across floating windows to avoid divergent state.
- Persist device-local captures and uploaded file bytes in IndexedDB; API keys remain in React memory only because this is an explicitly client-side BYO workspace.
- Stage Lock governs only uploaded workspace copies and their download controls, never claims OS-level file protection; unlock requires assigned objectives with explicit completion evidence.
- Home-screen support is manifest-only, with no service worker or offline caching, to preserve preview safety.
- GEID records (XML built locally from auditor JSON) and VFL fingerprints live on Stage entries in IndexedDB; new fields stay optional so older saved entries keep loading.
