# Architecture

## Decisions
- pnpm workspace with a minimal Vite TypeScript playground for hardware experiments. Next.js is reserved for the eventual community web application.
- controller-sdk owns device selection and lifecycle; protocol codecs and transports will be separated as evidence accumulates.
- profile-schema owns versioned, portable configuration data. Do not mistake it for Sony's native format.
- Future server: Next.js, Supabase/PostgreSQL and IGDB (subject to terms). No cloud infrastructure is needed for the proof of concept.

## Trust boundary
Community JSON -> schema validation -> user confirmation -> local SDK -> device-specific codec -> USB WebHID. Hardware communication stays in the browser. Never accept raw report payloads from community content.

## Milestone gates
1. Connect and disconnect on real hardware.
2. Read profiles and establish fixture-based decoding.
3. Verify backup and restoration, slot selection, validation and read-back before enabling writes.
4. Confirm installed profiles function on PS5, including after power cycling.
5. Add community features only after the hardware workflow is reliable.

WebHID requires a supported browser and secure context (localhost is suitable for development). Firmware compatibility and commercial licensing remain open questions.
