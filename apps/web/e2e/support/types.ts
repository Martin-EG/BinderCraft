export interface ApiRequest {
  readonly body: Record<string, unknown>;
  readonly headers: Readonly<Record<string, string>>;
  readonly method: string;
  readonly token: string | null;
  readonly url: URL;
}

export interface ApiResponse {
  readonly body?: unknown;
  readonly headers?: Readonly<Record<string, string>>;
  readonly status: number;
}

export interface AuthService {
  readonly getUserId: (token: string | null) => string | null;
  readonly handle: (request: ApiRequest) => Promise<ApiResponse>;
}

export interface StorageRequest extends Omit<ApiRequest, 'body'> {
  readonly bytes: Buffer;
  readonly contentType: string;
}

export interface StorageResponse {
  readonly bytes: Buffer;
  readonly contentType: string;
  readonly status: number;
}
