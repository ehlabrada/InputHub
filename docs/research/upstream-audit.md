# Initial upstream audit

Pinned references:
- [TypeScript decoder](https://github.com/steffalon/dualsense-edge-profile-web-application/blob/3b9244d5ca0e7caf333a1f1da573ddb9e591b3b0/src/helper/bytesToProfile.ts)
- [Studio protocol](https://github.com/samaBR85/DSEdge-Studio/blob/d35ffdba147f46d94b34f5ce5f75a0cb3bd9fe35/docs/PROTOCOL.md)
- [Studio implementation](https://github.com/samaBR85/DSEdge-Studio/blob/d35ffdba147f46d94b34f5ce5f75a0cb3bd9fe35/web/proto.js)

Both projects use MIT; full upstream notices are in third-party/. The first decoder processes name bytes individually, substitutes a generated ID and mutates empty-slot data. Its encoder starts from zeroed buffers and uses a fixed timestamp. Do not adopt it wholesale. Its CRC helper also produces variable-length hexadecimal output rather than a fixed four-byte representation. Studio documents the richer layout and preserves opaque bytes, making it the better decoder reference. Its actual hardware validation is an upstream claim, not our own test result.

The initial adaptation handles only reads, uses WebHID DataView payloads (report ID supplied separately), validates part sizes and IDs, retains raw bytes, and checks the profile checksum. Empty slots are identified by the first part marker; no writes, clear commands or firmware operations are implemented. A checksum mismatch is surfaced as a status for diagnosis, not hidden. Real device captures are required to establish read report behavior. No Edge Config code used; its reuse permission is unverified.

Next gates: fake transport tests and real captures; check transport framing on macOS Chromium; compare decoded values to PS5; assess per-report CRC semantics on read responses; implement validated encoding with preserved unknown bytes; backup and verification before any writes. Third-party dependencies and the rest of each source tree have not been fully audited.
