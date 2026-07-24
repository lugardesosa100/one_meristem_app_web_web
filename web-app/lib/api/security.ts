import { axiosInstance } from "../axios";
import type {
  StartSecurityProcessPayload,
  StartSecurityProcessResponse,
  InitiateSecurityPayload,
  SecurityActionResponse,
  VerifySecurityPayload,
} from "../types/security";

export const securityApi = {
  async startProcess(payload: StartSecurityProcessPayload): Promise<StartSecurityProcessResponse> {
    const response = await axiosInstance.post<StartSecurityProcessResponse>(
      "users/security/start-process",
      payload
    );
    return response.data;
  },

  async initiate(payload: InitiateSecurityPayload): Promise<SecurityActionResponse> {
    const response = await axiosInstance.put<SecurityActionResponse>("users/security/initiate", payload);
    return response.data;
  },

  async verify(payload: VerifySecurityPayload): Promise<SecurityActionResponse> {
    const response = await axiosInstance.put<SecurityActionResponse>("users/security/verify", payload);
    return response.data;
  },
};
