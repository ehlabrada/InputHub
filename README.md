# InputHub

A community platform for discovering, sharing and installing game-specific controller profiles, starting with the DualSense Edge.

## Status
Experimental hardware proof of concept. The playground detects and opens a controller connection; profile reading and writing are not implemented yet.

## Getting started
Requires Node.js 22+, pnpm 10, desktop Chrome or Edge, and a DualSense Edge connected by a USB data cable.

```sh
corepack enable
pnpm install
pnpm dev
```

Open the local URL printed by Vite. Select Connect controller and approve the browser device picker. Disconnect when finished. No reports are written to the controller.

Run `pnpm typecheck` and `pnpm build` before submitting changes.

## Roadmap
1. Verify hardware protocol and licensing; read and decode existing profiles.
2. Implement backup, validated encoding, slot-specific writes and read-back verification.
3. Build community discovery, publishing and installation using Next.js and PostgreSQL.

See [architecture](docs/architecture.md) and [research](docs/research/dualsense-edge.md). InputHub is independent and not affiliated with Sony. See LICENSE.
