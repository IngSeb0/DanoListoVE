import { describe, expect, it } from "vitest";
import { toPublicVerificationView } from "@/lib/public-view";

describe("toPublicVerificationView", () => {
  it("does not expose private identifiers", () => {
    const view = toPublicVerificationView({
      public_code: "DLV-ABCDEF123456",
      created_at: "2026-06-27T00:00:00.000Z",
      property_type: "vivienda",
      state: "Merida",
      municipality: "Libertador",
      evidence_count: 2,
      status: "finalized",
      integrity_available: true,
    });

    expect(view).toEqual({
      publicCode: "DLV-ABCDEF123456",
      createdAt: "2026-06-27T00:00:00.000Z",
      propertyType: "vivienda",
      state: "Merida",
      municipality: "Libertador",
      evidenceCount: 2,
      status: "finalized",
      integrityAvailable: true,
    });
    expect(JSON.stringify(view)).not.toContain("owner");
  });
});
