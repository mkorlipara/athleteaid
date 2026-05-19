import { ApiError } from "../src/api/client";

describe("ApiError", () => {
  it("stores status", () => {
    const err = new ApiError("fail", 500);
    expect(err.status).toBe(500);
    expect(err.message).toBe("fail");
  });
});
