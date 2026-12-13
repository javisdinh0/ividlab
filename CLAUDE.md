# CLAUDE.md

## Khôi phục sau sự cố 2026-10-10 — đọc trước khi làm tiếp

- Dự án đã được khôi phục sau sự cố máy ngày 2026-10-10. Gốc dự án: `%OneDrive%\000 iViDLab\`; không viết cứng ổ đĩa (dùng đường dẫn tương đối hoặc biến môi trường `OneDrive`).
- WIP trong worktree đã commit local: `github-limits-website-faa283` (nhánh `claude/admin-traffic-control-page-01041c`, **đi trước origin 18 commit, chưa push**), `light-dark-mode-toggle-208673` (`vid/light-dark-mode-toggle-208673`), `silly-mclaren-c6f848` → nhánh mới `claude/silly-mclaren-c6f848`. Chưa push.
- Build thử 2026-10-10: `vite build` OK.
- Chi tiết đợt khôi phục: `%OneDrive%\000 iViDLab\_migration\RESTORE-2026-10-10-VIDPC.md` · rule chung: `%OneDrive%\000 iViDLab\_AgentRules\CLAUDE.md`.

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Vite dev server, http://localhost:5173
npm run build     # Vite build → dist/ + SSR build → prerender (also runs postbuild, see below)
npm run preview   # Preview the production build locally (http://localhost:4173)
npm run optimize-media  # After adding article images: PNG/JPG → .webp, GIF → .mp4 (see docs/peb-member/README.md)
npm run deploy    # Build + push dist/ to gh-pages via scripts/deploy.cjs
                   # (optional custom commit message: npm run deploy -- "message")
```

There is no test suite and no lint config in this repo.

### Deploy (`npm run deploy`)

Runs `scripts/deploy.cjs`: builds `dist/`, refuses to proceed if any `.rules`/`.gs`/`.md` leaked into it, replaces the content of a temp `gh-pages` worktree with the new `dist/`, and commits+pushes only if something actually changed.

**Hosting (since 2026-12-13):** `ividlab.com` is no longer served by GitHub Pages. It runs on a server in Vietnam (Caddy, no access logs) that pulls the `gh-pages` branch every 2 minutes, so `npm run deploy` is unchanged; check the live site 2–3 minutes after deploying. Server notes live outside this repo: `_migration\phap-ly\vps\README.md`. The `/privacy/` page describes this hosting — keep it in step if the hosting changes.

The repo previously shipped the `gh-pages` npm package for this (`gh-pages -d dist`), which is **removed now** — it spawned `git` via `child_process.spawn()` with piped (non-inherited) stdio, which broke Git Credential Manager on this machine (`fatal: Cannot prompt because user interactivity has been disabled`) even though the exact same `git push` succeeds when run directly in a shell. `scripts/deploy.cjs` spawns git with `stdio: 'inherit'` instead, which fixes it — keep that when touching the script.

### Windows environment notes

- Node isn't on PATH in a fresh shell: `$env:Path = "C:\Program Files\nodejs;" + $env:Path` (PowerShell). npm/node are not visible from Git Bash on this machine — always run `npm`/`node` from PowerShell.
- Repo has `core.autocrlf=true`. When committing onto `gh-pages`, use `-c core.autocrlf=false` on the commit or every file shows as changed.

## Architecture

This is **two things sharing one Vite build**, deployed together through the `gh-pages` branch to `ividlab.com` (see **Hosting** above):

1. **The main SPA** (`index.html` → `src/`) — a single-page React 19 site (Header/Hero/Tools/Guides/PebMember/About/Footer in `src/components/`). No router library: `App.jsx` holds `activeTab` state and conditionally renders sections; each tab has its own path from `src/routes.json` (`/`, `/tools/`, `/guides/`, `/tekla-component/`, `/private/`, `/about/` — `/private/` because `/amc-private/` is the static login app), mirrored with `pushState`. Legacy `/?tab=<id>` links (incl. `peb-member`) still open the right tab and are rewritten to the path. **Prerender:** `npm run build` also runs `vite build --ssr src/entry-server.jsx` and `scripts/prerender.mjs` writes `dist/<path>/index.html` per route with the React markup + per-tab title/description/canonical/og (the Tekla tab also embeds both `posts.json` as `window.__IVIDLAB_DATA__` so it doesn't refetch). `main.jsx` uses `createRoot` (not hydrate) because the visitor's stored lang/theme can differ from the prerendered `vi`/`light`. Components must therefore render without `window`/`localStorage` (only touch them in effects or guarded). Adding a tab = add it to `routes.json` (+ translations); sitemap picks it up. i18n is a plain lookup object (`src/i18n/translations.js`, `vi`/`en`) indexed by the `lang` state and passed down as a `t` prop — there's no i18n library. Theme (`light`/`dark`) and language are stored in `localStorage` (`ividlab-theme`, `ividlab-lang` — shared with the static pages) and the theme is applied via `data-theme` on `<html>`. Tool/guide listing data lives in `src/data/tools.js` and `src/data/guides.js`.

2. **Static sub-apps under `public/`** — plain HTML/JS (no React, no build step), copied byte-for-byte into `dist/` by Vite. Each is effectively an independent mini-app:
   - `public/autocad/**` — static AutoCAD/AutoLISP tutorial pages.
   - `public/tekla/peb-member/**` — the **PEB Member** category (Tekla plugin). Articles share `assets/article.css|js`; `posts.json` is the single list of the category's articles (read at runtime by both the SPA tab `/tekla-component/` and each article's "more in this category" block); `downloads.json` maps each Tekla version to a `.tsep` package in `public/fordownload/peb-member/` for the download combobox. How to add an article / publish a new plugin version: `docs/peb-member/README.md`.
   - `public/rficonsole/**` — multi-project RFI console using **Firebase** (Auth + Firestore) directly from client JS (`firebase.js`, `auth.js`, `admin/admin.js`). **Cache-busting:** every internal `<script src>`, `<link href>` and `import` in this folder must carry `?v=__BUILD__` (same specifier everywhere, so one module instance) — `scripts/stamp-rficonsole.cjs` (postbuild) replaces it in `dist/` with a content hash. Cloudflare serves `.js/.css` with `max-age=14400`, so without it users stay on the old build for up to 4 h after a deploy.
   - `public/amc-private/**` — **AMC Private tools**, a login-gated category (Google Sign-In, same Firebase project as `/admin`). Only the page shell lives here: article HTML, images and the reader allowlist are in Firestore (`amcPosts`, `amcPosts/{slug}/img`, `amcReaders`) because this repo is public; article sources live in the private SDU repo (`%OneDrive%\000 iViDLab\AutoCAD\Steel Design Universe\Docs\Web-AMC-Private`) and are uploaded via the owner page `public/admin/amc.html`. Never copy article content into `public/`. Details: `docs/amc-private/README.md`.
   - VietDuong Photo (thư viện ảnh Google Drive) đã tách sang repo riêng [github.com/javisdinh0/vietduongphoto](https://github.com/javisdinh0/vietduongphoto), `javisdinh0.github.io/vietduongphoto`; không còn thư mục nào của nó trong repo này. Nó vẫn dùng chung Firebase project `ividlab-rficonsole` (rules `photoAlbums`/`photoRequests` trong `firebase/rficonsole/firestore.rules` vẫn nằm ở đây).
   - `public/admin/**` — **traffic dashboard** (`ividlab.com/admin/`), owner-only, reusing the RFI Console's Firebase project/`config/owners` allowlist rather than a separate login. Data source is `public/traffic-track.js`, a single shared script included on every public page (`<script type="module" src="/traffic-track.js">` in each page's `<head>`) that writes one `trafficHits` doc per page load; the PEB Member download button additionally calls `window.iViDTrack.download(packageKey)`. Details: `docs/admin/README.md`.

   The survey portal + grading tool that used to live at `public/dinhtieuthuong/**` (backend `backend/dinhtieuthuong/**`, docs `docs/dinhtieuthuong/**`) was split out to its own repo/domain — [github.com/javisdinh0/edupage](https://github.com/javisdinh0/edupage), `edupage.space`. Not part of this repo anymore.

   `vite.config.js` adds a second Rollup entry (`public/brand-guidelines.html`) beyond `index.html`; Vite emits it to `dist/public/brand-guidelines.html`, and the `postbuild` npm script copies it to `dist/brand-guidelines.html` too — both paths existing in `dist/` is expected, not a bug.

### Source vs. served split (important when touching backend/docs code)

Anything placed under `public/` is served publicly at `ividlab.com/<path>` — this repo's GitHub is **public**, so nothing sensitive belongs there. Non-web source lives in sibling top-level dirs instead, and is deployed *manually* to services outside this repo, not by the Vite build:

| Dir | What | How it reaches production |
|---|---|---|
| `firebase/rficonsole/*.rules` | Firestore/Storage security rules — covers RFI Console **and** the `/admin` traffic dashboard (same Firebase project) | Pasted by hand into Firebase Console |
| `docs/**` | Deploy docs for each sub-app | Not deployed; reference only |

Because the repo is public, **do not hardcode secrets/IDs in `backend/**/Code.gs`** — read them from Apps Script `PropertiesService.getScriptProperties()` instead.

### Local-only handoff notes

`docs/HANDOFF.md` is gitignored on purpose (`/docs/HANDOFF.md` in `.gitignore`) — it's a running local note of environment gotchas and session-to-session state that must never be pushed (repo is public). It exists only in whichever working copy last wrote it; check whether it's present before assuming it's out of date, and don't recreate it from scratch if it's just missing from your current worktree.

## Giao Gemini (skill `gemini-cowork`)

Ghi 2026-11-09 từ kiểm kê T21 (agy đọc tài liệu và file dự án, Claude kiểm chọn lọc). Lệnh chạy từ thư mục dự án (`ROOT`). `{{TOOLS}}` là chỗ giữ trong phiếu, script tự thay bằng `Cowork\gemini`. Lệnh đánh dấu *(chưa chạy thử)* thì lần giao đầu tiên là lần kiểm: mã thoát 4 nghĩa là chính lệnh kiểm sai, sửa mục này.

- `CHECK` build: `npm run build` (chạy `npm install` trước; `postbuild` prerender + sitemap ghi vào `dist\`) *(chưa chạy thử)*. Không có test.
- Không cho người làm chạy `npm run deploy`.
- Hợp giao: sửa giao diện/nội dung có `npm run build` kiểm, đọc/tóm tắt.
