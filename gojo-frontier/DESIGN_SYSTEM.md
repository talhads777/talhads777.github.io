# LXFFY Grand Line Design System 2.7.0

LXFFY is the user-facing PWA. GOJO Frontier remains its runtime lineage; GOJO Core remains the single authority for remote provider routing, policy and approvals.

## Screens
- Chat: captain welcome, Core status, conversation stream, composer and five-tab navigation.
- Theme Studio: eight form palettes and granular presentation controls.
- iPhone-first responsive layout; larger screens use a centered workspace.
- Ambient motion and depth are optional. Reduced-motion preference removes nonessential animation.

## Palette families
East Blue / Straw Hat classic; Gear Second; Gear Third; Gear Fourth Boundman, Tankman and Snakeman; Gear Fifth; Thousand Sunny. Colors are original interpretations. No official One Piece art, character images or logos are bundled.

## Customization
Accent hue, interface scale, bubble geometry, chat opacity, corner radius, 3D depth, glass blur, ambient animation, 3D effects, reduced motion and local-only wallpaper.

## Wallpaper privacy
User-selected PNG/JPEG/WebP/AVIF image, maximum 5 MiB, stored as a Blob in device-local IndexedDB. It is not uploaded or service-worker cached.

## Architecture
The PWA is a client only. GOJO Core is the sole remote routing/policy authority. The client does not expose shell/root/filesystem powers. Server, device and agent releases are separate signed deployment lanes.
