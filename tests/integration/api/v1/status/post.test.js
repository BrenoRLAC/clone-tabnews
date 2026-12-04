import orchestrator from "tests/orchestrator.js";

beforeAll(async () => {
  await orchestrator.waitForAllServices();
});

describe("POST /api/v1/status", () => {
  describe("Anonymous user", () => {
    test("Rejecting POST with 405 Method Not Allowed", async () => {
      const response = await fetch("http://localhost:3000/api/v1/status", {
        method: "POST",
      });

      expect(response.status).toBe(405);
      expect(response.headers.get("Allow")).toBe("GET");

      const responseBody = await response.json();
      expect(responseBody).toEqual({
        name: "MethodNotAllowed",
        message: "Method not allowed for this endpoint.",
        action: "Verify if the HTTP method sent is valid for this endpoint.",
        status_code: 405,
      });
    });
  });
});
