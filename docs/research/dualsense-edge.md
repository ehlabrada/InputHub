# DualSense Edge research

## References to audit
- Sony official controller support: https://www.playstation.com/en-us/support/hardware/dualsense-edge/
- WebHID API: https://developer.mozilla.org/en-US/docs/Web/API/WebHID_API
- Edge Config: https://www.edge-config.com/
- DualSense Edge Studio: https://samabr85.github.io/DSEdge-Studio/
- Browser configurator: https://github.com/steffalon/dualsense-edge-profile-web-application
- Titania: https://github.com/neptuwunium/titania

Existing third-party tools suggest direct profile management is feasible. These links are research leads, not a completed source or license audit. No third-party implementation has been copied. Verify the exact license and revision before reuse; Sony authorization for commercial integration has not been established.

## Experimental scope
Start with Sony USB vendor ID 0x054c and DualSense Edge product ID 0x0df2. Confirm on actual hardware. The first playground only requests permission and opens/closes the device. No HID feature reports are sent.

Record firmware versions, report IDs and sizes, slot layout, byte order, integrity checks and failure behavior from documented evidence or controlled tests. Preserve anonymized fixtures. Do not probe unknown write commands or firmware endpoints.

Success requires reading existing profiles, safely backing up a slot, writing a validated configuration, verifying read-back and confirming PS5 behavior. Physical trigger stops and stick caps cannot be changed by software.
