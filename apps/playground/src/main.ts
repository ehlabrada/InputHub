import { connectEdge, disconnectEdge, type HidAccess, type HidDevice } from "@inputhub/controller-sdk";

const connect = document.querySelector<HTMLButtonElement>("#connect")!;
const disconnect = document.querySelector<HTMLButtonElement>("#disconnect")!;
const status = document.querySelector<HTMLParagraphElement>("#status")!;
const hid = (navigator as Navigator & { hid?: HidAccess }).hid;
let device: HidDevice | null = null;

function refresh() {
  connect.disabled = !hid || device !== null;
  disconnect.disabled = device === null;
}
function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : String(error);
}
if (!hid) status.textContent = "WebHID unavailable. Use desktop Chrome or Edge on localhost or HTTPS.";
refresh();
connect.addEventListener("click", async () => {
  if (!hid || device) return;
  connect.disabled = true;
  try {
    device = await connectEdge(hid);
    status.textContent = device ? "Connected: " + device.productName : "No compatible controller selected.";
  } catch (error) {
    status.textContent = "Connection failed: " + errorMessage(error);
  } finally { refresh(); }
});
disconnect.addEventListener("click", async () => {
  if (!device) return;
  disconnect.disabled = true;
  try {
    await disconnectEdge(device);
    device = null;
    status.textContent = "Disconnected.";
  } catch (error) {
    status.textContent = "Disconnect failed: " + errorMessage(error);
  } finally { refresh(); }
});
