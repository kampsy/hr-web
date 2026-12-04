import { defineEnvVars } from "@sveltejs/kit/env";

/**
 * Public runtime config. Declared here so the value is available via
 * `$app/env/public` (SvelteKit v3 env system). Falls back to the local
 * hr-cloud default so auth pages render without extra setup.
 */
export const variables = defineEnvVars({
  PUBLIC_API_URL: {
    public: true,
    schema: (value) => value || "http://localhost:1323/api/v1",
    description: "Base URL of the hr-cloud backend (Echo HTTP)",
  },
});
