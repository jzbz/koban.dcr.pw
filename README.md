# koban.dcr.pw

Static website for [Decred Koban](https://github.com/jzbz/dcr-koban), a pure-Rust, Slint-powered desktop wallet for [Decred](https://decred.org).

## Overview

- **Zero runtime dependencies:** Self-contained HTML, CSS, and vanilla JavaScript with no third-party CDNs, analytics, or build step required at serving time.
- **Five-theme glass design system:** Mirrors the five native themes from Decred Koban (`Obsidian & Gold`, `Washi & Ink`, `Decred Modern`, `Decred Blue`, and `Stealth`).
- **Interactive desktop preview:** Demonstrates Overview, StakeShuffle Privacy, Auto-VSP Staking, Politeia & on-chain Governance, client-side Web Crypto SHA-256 `dcrtime` timestamping, Hardware & Tor routing, balance privacy masking, and the `Ctrl`/`Cmd`+`K` command palette.
- **Multi-platform install & verification guide:** Covers Cargo source builds, Nix flake, Linux Flatpak / Arch AUR / tarballs, macOS universal app / Homebrew cask, Windows static-CRT installer / winget, and PGP-signed `SHA256SUMS.asc` verification.

## Layout

- `index.html` — Landing page, interactive simulator markup, SEO/Open Graph metadata, and JSON-LD structured data.
- `assets/css/style.css` — Five-theme token system, frosted glass components, simulator styling, and responsive layouts.
- `assets/js/app.js` — Theme switcher, interactive wallet simulator, Web Crypto SHA-256 `dcrtime` demo, command palette, platform-aware install tabs, and clipboard toast.
- `assets/fonts/` — Self-hosted `Sora` and `JetBrains Mono` WOFF2 fonts with SIL Open Font License 1.1 notices (`OFL-Sora.txt`, `OFL-JetBrainsMono.txt`).
- `assets/images/` — Koban coin SVGs, guilloché watermark, app icons, and Open Graph card (`og-image.svg` / `og-image.png`).

## Local Preview

Serve the directory with any static HTTP server:

```sh
python3 -m http.server 8080
```

## License

ISC License — see [LICENSE](LICENSE). Bundled typefaces (`Sora` and `JetBrains Mono`) are licensed under the SIL Open Font License 1.1.
