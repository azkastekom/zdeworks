import { describe, expect, it } from "vitest";
import crypto from "node:crypto";
import { digest, sign, stringToSign, verifySignature, mapDokuStatus, dokuTimestamp } from "@/lib/doku";

describe("DOKU signature", () => {
  const parts = { clientId: "BRN-0001", requestId: "req-1", timestamp: "2026-11-30T04:00:00Z", target: "/checkout/v1/payment", body: '{"a":1}' };

  it("builds string-to-sign in the documented order", () => {
    expect(stringToSign(parts)).toBe(
      `Client-Id:BRN-0001\nRequest-Id:req-1\nRequest-Timestamp:2026-11-30T04:00:00Z\nRequest-Target:/checkout/v1/payment\nDigest:${digest('{"a":1}')}`,
    );
  });

  it("digest = base64(sha256(body))", () => {
    expect(digest('{"a":1}')).toBe(crypto.createHash("sha256").update('{"a":1}').digest("base64"));
  });

  it("omits Digest line for requests without body (GET)", () => {
    expect(stringToSign({ ...parts, body: undefined })).not.toContain("Digest");
  });

  it("signs with HMACSHA256= prefix and verifies", () => {
    const sig = sign("secret", parts);
    expect(sig.startsWith("HMACSHA256=")).toBe(true);
    expect(verifySignature("secret", parts, sig)).toBe(true);
    expect(verifySignature("wrong", parts, sig)).toBe(false);
    expect(verifySignature("secret", { ...parts, body: '{"a":2}' }, sig)).toBe(false);
    expect(verifySignature("secret", parts, null)).toBe(false);
  });

  it("maps statuses", () => {
    expect(mapDokuStatus("SUCCESS")).toBe("PAID");
    expect(mapDokuStatus("FAILED")).toBe("FAILED");
    expect(mapDokuStatus("EXPIRED")).toBe("EXPIRED");
    expect(mapDokuStatus("PENDING")).toBeNull();
  });

  it("formats timestamp without millis", () => {
    expect(dokuTimestamp(new Date("2026-11-30T04:00:00.123Z"))).toBe("2026-11-30T04:00:00Z");
  });
});
