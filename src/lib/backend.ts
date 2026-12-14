import { createClientFromEnv } from "@aws-amplifygen3/backend-client-js";
import type { Database } from "./database.types";

/** Server-side only: reads AMPLIFY_BACKEND_URL and AMPLIFY_BACKEND_PUBLISHABLE_KEY, which every deployment carries. */
export function serverBackend(): ReturnType<typeof createClientFromEnv<Database>> {
  return createClientFromEnv<Database>();
}
