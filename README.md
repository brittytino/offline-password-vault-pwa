# Secure Vault

Offline-first secure vault progressive web app. Vite, React and TypeScript.

## Tech stack

React, Vite, TypeScript, Tailwind CSS with daisyUI, React Router, Framer Motion (landing page only).

## Getting started

Requires Node.js 18 or newer.

```bash
npm install
npm run dev   # development server
npm run build   # production build
npm run lint
```

| Script | Runs |
| :--- | :--- |
| `npm run dev` | `vite` |
| `npm run build` | `vite build` |
| `npm run lint` | `eslint .` |
| `npm run preview` | `vite preview` |

## Project structure

- `public/`: icons, share image, and the landing page's app screenshots (`shots/`)
- `src/pages/`: one file per route. `/` is the landing page, `/unlock` is login and setup, and the rest need an unlocked vault
- `src/components/brand/`: Clem the clam (the mascot) and the logo
- `src/components/ui/`: shared dialogs, fields, empty states and loaders
- `src/components/landing/`: landing page sections
- `src/contexts/`, `src/utils/`: auth, crypto, storage and theme

The app uses client-side routing, so the host must serve `index.html` for unknown paths.

## License

Private repository. All rights reserved.
