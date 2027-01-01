# Invoice Generator - Developer Guidelines

## Tech Stack
- React 19 with TypeScript
- Vite for bundling
- Tailwind CSS v4 for styling (`@custom-variant dark` class mode)
- jsPDF for pure-vector client-side PDF export
- Lucide React for icons

## Commands
- Run dev server: `npm run dev`
- Build for production: `npm run build`
- Preview production build: `npm run preview`

## Code Style
- Use functional components with strict TypeScript interfaces (`src/types/invoice.ts`).
- Keep financial calculations pure and centralized in `src/utils/currency.ts`.
- Keep persistence and URL hash encoding isolated in `src/utils/storage.ts`.
- Ensure all interactive elements have accessible `aria-label` attributes and visible keyboard focus states.
- Respect `prefers-reduced-motion` across all motion choreography.
