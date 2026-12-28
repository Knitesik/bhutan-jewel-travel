// Nitro plugin: starts reading the CMS as soon as the server starts, instead
// of on the first request. Registered in vite.config.ts.

import { definePlugin } from "nitro";
import { warm } from "./store";

export default definePlugin(() => {
	// Workers allow no I/O outside a request, and each isolate is short-lived,
	// so there the first request starts the load instead.
	if (globalThis.navigator?.userAgent === "Cloudflare-Workers") {
		return;
	}
	warm();
});
