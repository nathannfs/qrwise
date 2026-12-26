import { fileURLToPath } from "node:url"

import { defineConfig } from "vitest/config"

export default defineConfig({
	resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
	test: {
		include: ["test/**/*.test.ts"],
		fileParallelism: false,
		env: {
			DATABASE_URL:
				process.env.TEST_DATABASE_URL ?? "postgres://qrwise:qrwise@localhost:5432/qrwise",
			BETTER_AUTH_URL: "http://localhost:3000",
			BETTER_AUTH_SECRET: "only-for-tests-only-for-tests-only-for-tests",
			DEMO_MODE: "",
			DEMO_EMAIL: "visitor@example.com",
			DEMO_PASSWORD: "visitor-password",
		},
	},
})
