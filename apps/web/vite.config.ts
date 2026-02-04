import tailwindcss from "@tailwindcss/vite";
import { devtools } from "@tanstack/devtools-vite";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import viteReact from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { fileURLToPath, URL } from "url";
import { defineConfig } from "vite";
import devtoolsJson from "vite-plugin-devtools-json";
import viteTsConfigPaths from "vite-tsconfig-paths";

const config = defineConfig({
	// Load .env files from the backend package where Convex writes them
	envDir: fileURLToPath(new URL("../../packages/backend", import.meta.url)),
	// Expose both VITE_ and CONVEX_ prefixed variables to client code
	envPrefix: ["VITE_", "CONVEX_"],
	resolve: {
		alias: {
			"@": fileURLToPath(new URL("./src", import.meta.url)),
			"@repo/ui": fileURLToPath(new URL("../../packages/ui/src", import.meta.url)),
		},
	},
	plugins: [
		devtoolsJson(),
		devtools(),
		nitro({ preset: "bun" }),
		// this is the plugin that enables path aliases
		viteTsConfigPaths({
			projects: ["./tsconfig.json"],
		}),
		tailwindcss(),
		tanstackStart(),
		viteReact({
			babel: {
				plugins: ["babel-plugin-react-compiler"],
			},
		}),
	],
});

export default config;
