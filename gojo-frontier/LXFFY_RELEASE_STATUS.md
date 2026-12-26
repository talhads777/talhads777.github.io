# LXFFY PWA 2.6.2 release staging

This branch is the isolated release candidate for the LXFFY PWA.

## Release artifact
- Local source bundle: LXFFY_PWA_2.6.2_PAGES_SUBPATH.zip
- Archive SHA-256: 6c667e480725b0a7ada92fdb9f80ad101a369cd2bdb6ed2bc1840b2dcf54ab87
- Package validation: PASS
- Automated release contract: PASS
- Service worker syntax: PASS
- Update manager syntax: PASS
- Gzip payload integrity: PASS
- Manifest and per-file SHA-256 manifest: PASS

## Deployment state
The source package is validated locally. Publication is not complete until all release assets are committed, CI passes, the pull request is reviewed/merged, and the GitHub Pages URL is checked from an external client.

## Trust boundaries
The PWA is a client only. GOJO Core remains the only provider/policy authority. This package does not deploy or update the GOJO server, OnePlus worker, Android app, DANTE runtime, or agent registry. No paid provider or paid plugin is required.
