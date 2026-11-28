# Development instructions

- Use TypeScript strict mode, pnpm workspaces and small, focused modules.
- Keep controller protocol logic independent of UI and browser transport.
- Never send arbitrary community-provided HID bytes to hardware.
- Require explicit device selection; never write on connection.
- Do not implement profile writes until protocol evidence, backups, validation and read-back verification are in place. Never modify firmware.
- Keep physical adjustments and in-game settings separate from programmable settings.
- Add tests with fake transports and known binary fixtures before protocol writes.
- Verify third-party licenses and preserve required notices. Do not copy unreviewed code.
- Do not commit secrets, personal hardware identifiers or user profile dumps.
- Run typecheck and build; report any checks not executed. Use feature branches and PRs.
