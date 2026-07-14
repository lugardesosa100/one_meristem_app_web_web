import { axiosInstance } from "../axios";
import type { PfaListResponse } from "../types/will";

const TRUSTEES_API_BASE_URL = process.env.NEXT_PUBLIC_TRUSTEES_API_BASE_URL;

export const willApi = {
  async getPfaList(): Promise<PfaListResponse> {
    const response = await axiosInstance.get<PfaListResponse>("will/pfa", {
      baseURL: TRUSTEES_API_BASE_URL,
    });
    return response.data;
  },
};
