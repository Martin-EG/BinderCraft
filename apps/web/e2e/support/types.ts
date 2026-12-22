export interface ApiRequest {
  readonly body: Record<string, unknown>;
  readonly method: string;
  readonly token: string | null;
  readonly url: URL;
}

export interface ApiResponse {
  readonly body?: unknown;
  readonly status: number;
}

export interface AuthService {
  readonly getUserId: (token: string | null) => string | null;
  readonly handle: (request: ApiRequest) => Promise<ApiResponse>;
}
