import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  jest,
} from "@jest/globals";
import { logRequest } from "./logger";

describe("logRequest", () => {
  let logSpy: jest.SpiedFunction<typeof console.log>;

  beforeEach(() => {
    logSpy = jest.spyOn(console, "log").mockImplementation(() => undefined);
  });

  afterEach(() => {
    logSpy.mockRestore();
  });

  it("logs a single structured JSON line with the given fields", () => {
    logRequest({
      id: "req-1",
      method: "POST",
      path: "/review",
      status: 200,
      ms: 42,
      ip: "1.2.3.4",
    });

    expect(logSpy).toHaveBeenCalledTimes(1);
    const logged = JSON.parse(logSpy.mock.calls[0][0] as string);
    expect(logged).toMatchObject({
      id: "req-1",
      method: "POST",
      path: "/review",
      status: 200,
      ms: 42,
      ip: "1.2.3.4",
    });
  });
});
