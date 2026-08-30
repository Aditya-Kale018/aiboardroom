# AI Boardroom

A responsive React + TypeScript interface for structured, multi-agent executive review. This fork applies the Senate AI visual language to the boardroom experience: a strict light palette, editorial headings, crisp black borders, lime interaction states, compact information density, and restrained motion.

## Run locally

```bash
npm install
npm run dev
```

Open the local Vite URL and use the bundled demo credentials:

- Login ID: `admin@aiboardroom.local`
- Password: `Boardroom2026`

Create a production bundle with:

```bash
npm run build
```

## Demo flow

1. Sign in with the demo credentials.
2. Review or edit the decision query and selected personas.
3. Submit the session to watch staggered persona positions and the sequential debate.
4. Abort during a live run to confirm partial content is preserved.
5. Use Session Report, Replays, Personas, and Settings from the navigation.

The current application is a self-contained frontend demonstration. Its simulated session data and streaming behavior live in `src/data/mockBoardroom.ts` and `src/App.tsx`; it makes no runtime calls to fonts, CDNs, or LLM services.

## Design notes

- Senate AI palette: `#F3F3F1`, `#F1F1EF`, `#12141F`, `#242424`, and `#B6F55A`
- System UI font stack with a local serif fallback for editorial headings
- Flat one-pixel borders, two-pixel corner radius, and no decorative shadows or glow
- Responsive navigation and board cards with no page-level horizontal overflow
- Visible keyboard focus and reduced-motion support
