export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

type Row = Record<string, unknown>;

type Table<
  RowType extends Row,
  InsertType extends Row = RowType,
  UpdateType extends Row = Partial<InsertType>,
> = {
  Row: RowType;
  Insert: InsertType;
  Update: UpdateType;
};

export type DamageCaseStatus = "draft" | "finalized" | "archived" | "deleted";
export type SyncStatus = "local" | "pending" | "syncing" | "synced" | "error";

export type Database = {
  public: {
    Tables: {
      damage_cases: Table<
        {
          id: string;
          public_code: string;
          owner_id: string;
          property_type: string;
          state: string;
          municipality: string;
          sector: string | null;
          exact_address: string | null;
          affected_people: number;
          damage_date: string | null;
          status: DamageCaseStatus;
          sync_status: SyncStatus;
          sync_version: number;
          created_at: string;
          updated_at: string;
          finalized_at: string | null;
        },
        {
          id?: string;
          owner_id: string;
          property_type: string;
          state: string;
          municipality: string;
          sector?: string | null;
          exact_address?: string | null;
          affected_people?: number;
          damage_date?: string | null;
          status?: DamageCaseStatus;
          sync_status?: SyncStatus;
          sync_version?: number;
          finalized_at?: string | null;
        }
      >;
      damage_items: Table<Row>;
      evidence_files: Table<Row>;
      needs: Table<Row>;
      case_consents: Table<Row>;
      deletion_requests: Table<Row>;
      sync_outbox: Table<Row>;
    };
    Functions: {
      get_public_case_verification: {
        Args: { p_public_code: string };
        Returns: {
          public_code: string;
          created_at: string;
          property_type: string;
          state: string;
          municipality: string;
          evidence_count: number;
          status: string;
          integrity_available: boolean;
        }[];
      };
      anonymous_statistics: {
        Args: Record<PropertyKey, never>;
        Returns: {
          state: string;
          municipality: string;
          property_type: string;
          case_count: number;
          evidence_count: number;
          need_count: number;
        }[];
      };
    };
  };
};
