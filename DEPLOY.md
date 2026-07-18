# Deploy the Play Well Lab (one page, ~10 minutes)

This folder is the complete, ready-to-publish Lab. Publishing it uses the same
free GitHub Pages setup as UPLINK, on the same **lilburnpianostudio** GitHub
org (your D4 decision). No command line needed: everything below is clicks.

## What you are publishing

| File | What it is |
|---|---|
| `index.html` | The Lab landing page (two tool cards) |
| `chord-compass.html` | Chord Compass |
| `circle-of-fifths.html` | Circle of Fifths |
| `chord-engine.js` | The shared chord brain (both tools load it) |
| `chord-compass-admin.html` | Your content editor (unlisted: only people with the exact link see it) |
| `engine-tests.js` | Self-test battery (used by the admin tool; harmless to publish) |
| `tests/chord-engine.tests.js` | Chord battery used by the admin save guard |
| `DEPLOY.md` | This file |

The folder also contains five later Lab experiments: `ear-track.html`,
`live-mvp.html`, `rhythm-track.html`, `songwriter-bench.html`, and their shared
`samples.js`. They are not linked from the v1 landing page, but uploading the
whole folder makes their direct URLs public. For the OPUS-08 v1 release, upload
only the eight files listed above (including the `tests/chord-engine.tests.js` path).

## Step 1: Create the repository

1. Go to **github.com** and sign in (the account that owns the `lilburnpianostudio` org).
2. Click the **+** in the top-right corner, then **New repository**.
3. Under **Owner**, pick **lilburnpianostudio** (the org, not your personal account).
4. Repository name: **play-well-lab** (lowercase, exactly like that).
5. Leave it **Public** (Pages on the free plan needs public).
6. Do NOT check "Add a README" (keeps the next step simpler).
7. Click **Create repository**.

## Step 2: Upload the files

1. On the new empty repo page, click the **"uploading an existing file"** link
   (it is in the quick-setup text near the top).
2. In File Explorer, open `PKA-Business\apps\play-well-lab\` and select these
   eight v1 files: `index.html`, `chord-compass.html`,
   `circle-of-fifths.html`, `chord-engine.js`, `chord-compass-admin.html`,
   `engine-tests.js`, `tests/chord-engine.tests.js`, and `DEPLOY.md`. Preserve the
   `tests/` folder path when uploading.
3. Wait for all 8 files to show in the list.
4. In the "Commit changes" box at the bottom, type `Play Well Lab v1` and click
   **Commit changes**.

## Step 3: Turn on GitHub Pages

1. In the repo, click **Settings** (top tab), then **Pages** (left sidebar).
2. Under **Build and deployment**:
   - Source: **Deploy from a branch**
   - Branch: **main**, folder **/ (root)**
3. Click **Save**.
4. Wait 1-2 minutes, then refresh the page. A green box appears with your URL:

   **https://lilburnpianostudio.github.io/play-well-lab/**

## Step 4: Verify it works (do this on your iPhone)

1. Open the URL above on your phone.
2. Tap **Chord Compass**, then **rotate to landscape**: the full keyboard
   should fit on screen with no side-scrolling.
3. Turn Sound on in the ☰ menu, tap a key: you should hear piano after the
   first tap (iOS needs one tap to unlock audio).
4. The definition-of-done chord: tap **C, E, G, A** in the main range, then
   **F** in the sand-colored bass octave. The card should read **F Major 7(9)**
   with "C Major 6/F" listed as an alternate reading.
5. Tap the Circle of Fifths tab, tap **E♭**: you should see 3 flats
   (B♭, E♭, A♭) and the **▶ Show the 7-3-6** tour.

If anything fails on your real iPhone (especially touch targets on the black
keys), note it and hand it back to Larry: Chrome device-mode testing was done,
but the PRD calls for a real-phone check before linking from the site.

## Step 5: Link it from the website

1. In the Wix editor, go to the **Resources / For Students** section.
2. Add a button or link: text **"Play Well Lab (free practice tools)"**,
   URL `https://lilburnpianostudio.github.io/play-well-lab/`,
   set it to open in a **new tab**.
3. Publish the site.

## Updating the Lab later

- **Content edits (chord descriptions):** open `chord-compass-admin.html`
  locally (double-click the file), edit, click **Save chord-engine.js** and
  overwrite the copy in this folder. Every save is verified against the test
  battery automatically. Then re-upload `chord-engine.js` to the repo
  (repo page, **Add file → Upload files**, drag it in, commit). Pages
  republishes on its own in about a minute.
- **Anything else:** same upload flow with whichever file changed.

## Notes for the record

- The GitHub Pages URL keeps the old studio name (`lilburnpianostudio`).
  That was your explicit D4 call (continuity with UPLINK); revisit at the
  December Wix re-audit alongside the domain question.
- Sound samples load from a CDN (unpkg + gleitz soundfont files). If a student
  is offline the app still works: it falls back to a quiet built-in synth.
- FluidR3 soundfont is MIT-licensed; the required credit line is already in
  the page footers.
