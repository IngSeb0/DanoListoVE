export type PublicCaseVerification = {
  public_code: string;
  created_at: string;
  property_type: string;
  state: string;
  municipality: string;
  evidence_count: number;
  status: string;
  integrity_available: boolean;
};

export function toPublicVerificationView(value: PublicCaseVerification | null) {
  if (!value) return null;

  return {
    publicCode: value.public_code,
    createdAt: value.created_at,
    propertyType: value.property_type,
    state: value.state,
    municipality: value.municipality,
    evidenceCount: value.evidence_count,
    status: value.status,
    integrityAvailable: value.integrity_available,
  };
}
