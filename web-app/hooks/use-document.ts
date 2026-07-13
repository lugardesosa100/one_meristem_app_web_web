import {
  documentApi,
  GetSignedUrlPayload,
  GetSignedUrlResponse,
} from "@/lib/api/document";
import { ApiError } from "@/lib/axios";
import { useMutation } from "@tanstack/react-query";

export const useGetSignedUrl = () => {
  return useMutation<GetSignedUrlResponse, ApiError, GetSignedUrlPayload>({
    mutationFn: documentApi.getSignedUrl,
  });
};
