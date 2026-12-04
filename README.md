# YTM Loudness Normalizer

Normalize YouTube Music playback loudness to your preferred target level.

This browser extension reads YouTube Music loudness metadata and applies a gain correction in real time using the Web Audio API.

## Features

- Normalize playback toward a chosen loudness target
- Presets:
  - Aggressive (`-7 dB`)
  - Loud (`-11 dB`)
  - Balanced (`-14 dB`, default)
  - Quiet (`-19 dB`)
  - Custom (`-60 dB` to `-7 dB`)
- Instant enable/disable toggle
- Live updates when settings change
- Nerd stats overlay rows for:
  - Extension status
  - Post-YouTube loudness
  - Target loudness
  - Applied gain

## How it works

1. A page-injected script (`src/content/inject.js`) hooks `fetch` and `XMLHttpRequest` responses and extracts `loudnessDb`.
2. The main content script (`src/content/content.js`) receives loudness messages and computes normalization values.
3. The audio engine (`src/content/audio-normalizer.js`) wires the page `<video>` element into an `AudioContext` + `GainNode` graph.
4. Gain is smoothed with `setTargetAtTime` to reduce abrupt changes.
5. Settings are configured through the toolbar popup, stored in extension storage, and applied live.

Normalization logic is based on:

- `postYtDb = min(-7, loudnessDb - 7)`
- `adjustmentDb = targetDb - postYtDb`
- `gainLinear = clamp(10^(adjustmentDb/20), 0.01, 4.0)`

## Project structure

- `src/content/content.js` — main orchestration
- `src/content/inject.js` — loudness extraction hook
- `src/content/audio-normalizer.js` — audio graph and gain application
- `src/content/message-handler.js` — storage + message handling
- `src/content/stats-overlay.js` — YouTube Music nerd stats integration
- `src/content/constants.js` — shared constants
- `src/content/utils.js` — logging, formatting, and math helpers
- `src/popup/popup.html` — toolbar popup interface
- `src/popup/popup.js` — settings controls and storage updates
- `src/popup/popup.css` — popup styling
- `src/manifest-chrome.json` — Chrome MV3 manifest
- `src/manifest-firefox.json` — Firefox MV3 manifest
- `webpack.config.cjs` — dual build output (`dist/chrome`, `dist/firefox`)

## Requirements

### Supported operating systems

This project can be built on:

- Windows 10 / Windows 11
- macOS
- Linux

### Build environment

You will need:

- Node.js
- npm (included with Node.js)
- A terminal / command prompt
- Chrome and/or Firefox for loading and testing the unpacked extension

### Required program version

#### Node.js

Install a current **Node.js LTS** release.

Recommended version:
- Use the latest available LTS version for your platform

Installation:
- Download Node.js from https://nodejs.org/
- Install the LTS version
- Verify the installation:

```bat
node -v
npm -v
```

If Node.js and npm print version numbers, your build environment is ready.

## Step-by-step build instructions

Follow these steps to build an exact local copy of the extension from source:

1. **Get the source code**
    - Clone or download this repository.
    - Make sure the root folder contains `package.json`, `webpack.config.cjs`, and the `src/` directory.

2. **Install dependencies**
    - Open a terminal in the project root.
    - Run:

```bat
npm install
```

3. **Build the extension**
    - Run the main build script:

```bat
npm run build
```

This generates browser-specific output in:
- `dist/chrome`
- `dist/firefox`

4. **Package the built extension**
    - Run the packaging script to create release archives:

```bat
npm run zip
```

This creates zip files under `dist/`.

5. **Load the unpacked extension**
    - Chrome: load the `dist/chrome` folder as an unpacked extension.
    - Firefox: load `dist/firefox/manifest.json` as a temporary add-on.

## Build scripts

The build process is defined in `package.json` and `webpack.config.cjs`.

## Publishing a GitHub release

Official releases are published through the GitHub Actions **Release** workflow.

The repository's version declarations are the single source of truth. GitHub Actions validates and publishes the version without modifying the repository's version files.

### Before publishing

1. Update the version in `package.json`.
2. Update the top-level `version` and `packages[""].version` fields in `package-lock.json`.
3. Update the `version` field in both browser manifests:
   - `src/manifest-chrome.json`
   - `src/manifest-firefox.json`
4. Make sure all version declarations match and use the stable `X.Y.Z` format. Do not include the `v` prefix in these files.
5. Commit and push the version changes to the `main` branch.
6. Verify that the extension works in Chrome and Firefox.

### Run the release workflow

1. Open the repository's **Actions** tab.
2. Select the **Release** workflow.
3. Click **Run workflow**.
4. Make sure the selected branch is `main`.
5. Run the workflow. No version input is required.

The workflow performs these checks before installing dependencies or building:

- Validates the stable Semantic Versioning format.
- Checks that `package.json`, `package-lock.json`, and both browser manifests use the same version.
- Checks that the corresponding Git tag does not already exist.

Once validation succeeds, the workflow:

- Installs dependencies using `npm ci`.
- Builds the production Chrome and Firefox extensions.
- Verifies the generated manifests and required build files.
- Packages and validates both ZIP archives.
- Creates the corresponding `vX.Y.Z` Git tag.
- Publishes the GitHub Release with automatically generated release notes.

### Release assets

Each release contains:

- `ytm-loudness-normalizer-chrome-vX.Y.Z.zip`
- `ytm-loudness-normalizer-firefox-vX.Y.Z.zip`

The release tag uses the `vX.Y.Z` format, while the version declared in the project files does not include the `v` prefix.


### Main scripts

- `npm run build` — compiles the extension into browser-specific `dist/` folders
- `npm run zip` — packages both browser builds into zip archives
- `npm run release:build` — runs the full build + packaging flow

### Browser-specific packaging

- `npm run zip:chrome`
- `npm run zip:firefox`

### Local version bump helpers

- `npm run release:patch`
- `npm run release:minor`
- `npm run release:major`

These commands are intended for local version bumping and packaging. They do not synchronize the browser manifest versions or publish a GitHub Release. Make sure both browser manifests are updated before using them to produce versioned local packages.

For official releases, use the GitHub Actions release workflow below.

If you want a single command that performs the full technical build and packaging process, use:

```bat
npm run release:build
```

## Development commands

Build once:

```bat
npm run build
```

Watch mode:

```bat
npm run dev
```

Lint:

```bat
npm run lint
```

Format:

```bat
npm run format
```

## Build output

After building, the generated extension files are placed here:

- `dist/chrome`
- `dist/firefox`

Each build contains:

- a browser-specific `manifest.json`
- the compiled content scripts
- the injected script
- the toolbar popup assets

## Load the extension

### Chrome

1. Open `chrome://extensions/`
2. Enable **Developer mode**
3. Click **Load unpacked**
4. Select the `dist/chrome` folder

### Firefox

1. Open `about:debugging#/runtime/this-firefox`
2. Click **Load Temporary Add-on...**
3. Select `dist/firefox/manifest.json`

## Permissions

From the manifests (`src/manifest-chrome.json`, `src/manifest-firefox.json`):

- `storage` — persist user settings
- `https://music.youtube.com/*` host permission — run on YouTube Music pages only

## Notes and limitations

- The extension relies on YouTube Music response payloads containing `loudnessDb`; upstream changes may affect detection.
- Audio processing starts after a user gesture when required by browser autoplay policies.
- Gain is clamped to avoid extreme amplification or attenuation.
- The Firefox build includes a `browser_specific_settings.gecko.id` entry in `src/manifest-firefox.json`.

## Troubleshooting

### `node` or `npm` is not recognized
Install Node.js from https://nodejs.org/ and reopen your terminal.

### Build succeeds but the extension does not appear to work
- Make sure you loaded the built output from `dist/chrome` or `dist/firefox`
- Reload the extension after rebuilding
- Open YouTube Music in a tab that matches `https://music.youtube.com/*`

### No loudness values appear
- The extension depends on YouTube Music network responses that include loudness metadata
- Try reloading the page and starting playback again

## License

See `LICENSE`.