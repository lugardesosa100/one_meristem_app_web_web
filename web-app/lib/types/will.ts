export interface PfaOption {
  id: number;
  name: string;
}

export interface PfaListResponse {
  timestamp: string;
  status: string;
  message: string;
  data: PfaOption[];
  metadata: unknown | null;
}
