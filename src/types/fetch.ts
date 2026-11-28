import type { apiResponse } from "./type";

export interface FetchOptions extends RequestInit {
  responseType?: "json" | "text" | "blob";
}

export interface FetchService {
  get(url: string, headers: HeadersInit | undefined, responseType: "blob"): Promise<Blob>;
  get(url: string, headers: HeadersInit | undefined, responseType: "text"): Promise<string>;
  get<T = any>(url: string, headers?: HeadersInit, responseType?: "json"): Promise<apiResponse<T>>;
  post<T = any>(
    url: string,
    data?: any,
    headers?: HeadersInit,
    signal?: AbortSignal,
  ): Promise<apiResponse<T>>;
  put<T = any>(url: string, data?: any, headers?: HeadersInit): Promise<apiResponse<T>>;
  delete<T = any>(url: string, headers?: HeadersInit): Promise<apiResponse<T>>;
  patch<T = any>(url: string, data?: any, headers?: HeadersInit): Promise<apiResponse<T>>;
  stream(
    url: string,
    data: any,
    headers: HeadersInit | undefined,
    onChunk: (data: string) => void,
    signal?: AbortSignal,
  ): Promise<any>;
}
