// Nitro plugin: starts reading the CMS as soon as the server starts, instead
// of on the first request. Registered in vite.config.ts.

import { definePlugin } from "nitro";
import { warm } from "./store";

export default definePlugin(() => {
	warm();
});
