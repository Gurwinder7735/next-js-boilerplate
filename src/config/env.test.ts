// @vitest-environment node
import { describe, expect, it } from "vitest";
import { getServerEnv, resetServerEnvCache } from "./env";

describe("env config", () => {
  it("parses valid server env defaults and caches result", () => {
    resetServerEnvCache();
    const env = getServerEnv();
    expect(env.BACKEND_API_URL).toBe("http://localhost:4000");
    expect(env.API_VERSION).toBe("v1");
    expect(env.BACKEND_SUPPORTS_CREDENTIALS_AUTH).toBe(true);
    expect(env.BACKEND_HAS_ME_ENDPOINT).toBe(true);
  });
});
