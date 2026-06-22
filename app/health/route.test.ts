import { describe, expect, it } from "@jest/globals";
import { GET } from "./route";

describe("GET /health", () => {
  it("returns 200 with an ok status and a timestamp", async () => {
    const response = await GET();
    expect(response.status).toBe(200);
    const body = await response.json();
    expect(body.status).toBe("ok");
    expect(typeof body.timestamp).toBe("string");
  });
});
