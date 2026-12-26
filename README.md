# Secure Vault

Offline-first secure vault progressive web app. Vite, React and TypeScript.

## Tech stack

React, Vite, TypeScript, Tailwind CSS with daisyUI, React Router, Three.js (the mascot), Framer Motion and Lenis (landing page only).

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
- `src/components/brand/`: the logo and Clem the clam. `clemScene.ts` is the 3D model, `Clem3D` shows it live, and `Clem` shows stills from `public/clem/`
- `src/components/ui/`: shared dialogs, fields, empty states and loaders
- `src/components/landing/`: landing page sections. `Stage` moves the 3D mascot between them; each section sets its position with `data-pose`
- `src/contexts/`, `src/utils/`: auth, crypto, storage and theme

## How the vault is locked

One random key encrypts every item. It is stored only in encrypted form, twice: once locked by the master password and once by the recovery phrase (12 BIP39 words). Resetting a forgotten password uses the phrase to open the key, then locks it with the new password. Losing both means the vault can't be opened. See `src/utils/keyring.ts`.

Emergency contacts each get their own 12 words, which open the vault on this device or an exported emergency file anywhere else. There is no server, so there is no waiting period. See `src/utils/emergency.ts`.

The app uses client-side routing, so the host must serve `index.html` for unknown paths.

## License

Private repository. All rights reserved.
