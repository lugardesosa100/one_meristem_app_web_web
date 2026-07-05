import { axiosInstance } from "../axios";

export interface GetSignedUrlPayload {
  method: string;
  fileName: string;
  type: "IMAGE" | "DOCUMENT";
  contentType: string;
}

export interface GetSignedUrlData {
  signedUrl: string;
  /** Backend has returned this field as either fileKey or imageKey — read both defensively. */
  fileKey?: string;
  imageKey?: string;
  contentType?: string;
}

export interface GetSignedUrlResponse {
  timestamp: string;
  status: string;
  message: string;
  data: GetSignedUrlData;
}

export const documentApi = {
  async getSignedUrl(payload: GetSignedUrlPayload): Promise<GetSignedUrlResponse> {
    const response = await axiosInstance.post<GetSignedUrlResponse>(
      "users/document/generate-signed-url",
      payload
    );
    return response.data;
  },
};
