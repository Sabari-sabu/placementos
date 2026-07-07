# Placement OS

A dark, GitHub-styled dashboard for tracking placement prep: assessments, topic
mastery, revision scheduling, mock tests, company prep, HR interview practice,
resume, and achievements. Data is saved to your browser's `localStorage`, so it
persists between visits on the same device/browser.

## Run it locally

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`).

## Build for production

```bash
npm run build
npm run preview
```

## Push to your own GitHub repository

From inside this folder:

```bash
git init
git add .
git commit -m "Initial commit: Placement OS"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo>.git
git push -u origin main
```

Replace the remote URL with your actual repository URL.

## Notes / known limitations

- **Storage**: data lives in `localStorage`, scoped to one browser on one
  device. It is not synced across devices. Swapping in Firebase/Supabase later
  means replacing the `usePersistentState` hook in `src/App.tsx` with calls to
  your backend of choice — the rest of the app doesn't need to change.
- **Resume uploads**: the Resume page lets you pick a PDF, but only the file
  name/size is recorded, not the file contents. Wire up real storage
  (Supabase Storage, Firebase Storage, S3, etc.) to keep the actual file.
- **Export**: CSV export and browser print are included. PDF/Excel export and
  an AI Coach are not built — the codebase is structured so both can be added
  later without restructuring existing pages.
- **Types**: `src/App.tsx` uses `// @ts-nocheck` for now to keep the single
  file quick to read; add proper interfaces incrementally if you want stricter
  type safety.
