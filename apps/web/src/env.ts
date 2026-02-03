import { createEnv } from "@t3-oss/env-core";
import { z } from "zod";

export const env = createEnv({
	clientPrefix: "CONVEX_",

	client: {
		CONVEX_URL: z.url(),
		CONVEX_SITE_URL: z.url(),
	},

	runtimeEnv: import.meta.env,

	emptyStringAsUndefined: true,
});
