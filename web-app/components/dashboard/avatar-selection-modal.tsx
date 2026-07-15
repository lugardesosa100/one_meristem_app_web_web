"use client";

import { useCallback, useRef, useState, type ChangeEvent, type MouseEvent } from "react";
import { Camera, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAvatars, useUpdateProfilePicture } from "@/hooks/use-user";
import { useGetSignedUrl } from "@/hooks/use-document";
import { handleApiError } from "@/lib/axios";
import { cn } from "@/lib/utils";
import type { Avatar } from "@/lib/api/user";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png"];
const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

function generateFileName(originalName: string): string {
  const ext = originalName.includes(".") ? originalName.split(".").pop() : "jpg";
  return `profile_${Date.now()}_${Math.random().toString(36).slice(2, 8)}.${ext}`;
}

interface SelectedCustomImage {
  previewUrl: string;
  fileKey: string;
  contentType: string;
}

interface AvatarSelectionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function AvatarSelectionModal({
  open,
  onOpenChange,
  onSuccess,
}: AvatarSelectionModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedAvatar, setSelectedAvatar] = useState<Avatar | null>(null);
  const [selectedCustomImage, setSelectedCustomImage] = useState<SelectedCustomImage | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const { data: avatarsResponse, isLoading: isLoadingAvatars } = useAvatars();
  const avatars = avatarsResponse?.data ?? [];

  const { mutateAsync: getSignedUrl } = useGetSignedUrl();
  const { mutate: updateProfilePicture, isPending: isSaving } = useUpdateProfilePicture();

  const handleSelectAvatar = useCallback((avatar: Avatar) => {
    setSelectedAvatar(avatar);
    setSelectedCustomImage(null);
  }, []);

  const handleFileChange = useCallback(
    async (e: ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      e.target.value = "";
      if (!file) return;

      if (!ALLOWED_TYPES.includes(file.type)) {
        toast.error("Please upload a JPG or PNG image.");
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        toast.error("Please upload an image smaller than 10MB.");
        return;
      }

      setSelectedAvatar(null);
      setIsUploading(true);

      try {
        const signedUrlResponse = await getSignedUrl({
          method: "PUT",
          fileName: generateFileName(file.name),
          type: "IMAGE",
          contentType: file.type,
        });

        const { signedUrl, fileKey, imageKey } = signedUrlResponse.data;
        const finalFileKey = fileKey || imageKey;

        if (!signedUrl || !finalFileKey) {
          toast.error("Could not prepare the upload. Please try again.");
          return;
        }

        await fetch(signedUrl, {
          method: "PUT",
          headers: { "Content-Type": file.type },
          body: file,
        });

        setSelectedCustomImage({
          previewUrl: URL.createObjectURL(file),
          fileKey: finalFileKey,
          contentType: file.type,
        });
      } catch (error) {
        const apiError = handleApiError(error);
        toast.error(apiError.message || "Failed to upload image. Please try again.");
      } finally {
        setIsUploading(false);
      }
    },
    [getSignedUrl]
  );

  const handleRemoveCustomImage = useCallback((e: MouseEvent) => {
    e.stopPropagation();
    setSelectedCustomImage(null);
  }, []);

  const handleApply = useCallback(() => {
    if (selectedCustomImage) {
      updateProfilePicture(
        {
          imageKey: selectedCustomImage.fileKey,
          imageType: "PROFILE_PICTURE",
          contentType: selectedCustomImage.contentType,
        },
        {
          onSuccess: (response) => {
            toast.success(response.message || "Profile picture updated.");
            onSuccess?.();
            onOpenChange(false);
          },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
          },
        }
      );
      return;
    }

    if (selectedAvatar) {
      updateProfilePicture(
        { imageKey: selectedAvatar.fileKey, imageType: "AVATAR" },
        {
          onSuccess: (response) => {
            toast.success(response.message || "Avatar updated.");
            onSuccess?.();
            onOpenChange(false);
          },
          onError: (error) => {
            const apiError = handleApiError(error);
            toast.error(apiError.message);
          },
        }
      );
    }
  }, [selectedCustomImage, selectedAvatar, updateProfilePicture, onSuccess, onOpenChange]);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (!next) {
        setSelectedAvatar(null);
        setSelectedCustomImage(null);
      }
      onOpenChange(next);
    },
    [onOpenChange]
  );

  const canApply = (!!selectedAvatar || !!selectedCustomImage) && !isUploading;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-lg font-medium text-meristem-grey-650 dark:text-white">
            Choose Your Avatar
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-3 gap-3 py-2 sm:grid-cols-4">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className={cn(
              "relative flex aspect-square flex-col items-center justify-center gap-1 overflow-hidden rounded-full border-2 border-dashed border-meristem-grey-300 text-meristem-grey-500 transition-colors hover:border-msbl-green-750 hover:text-msbl-green-750 disabled:cursor-not-allowed dark:border-dark-300 dark:text-dark-200",
              selectedCustomImage && "border-solid border-msbl-green-750 dark:border-msbl-green"
            )}
          >
            {isUploading ? (
              <Loader2 className="size-6 animate-spin" />
            ) : selectedCustomImage ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={selectedCustomImage.previewUrl}
                  alt="Selected photo"
                  className="size-full object-cover"
                />
                <span
                  role="button"
                  onClick={handleRemoveCustomImage}
                  className="absolute -right-1 -top-1 flex size-5 items-center justify-center rounded-full bg-error text-white"
                >
                  <X className="size-3" />
                </span>
              </>
            ) : (
              <>
                <Camera className="size-6" />
                <span className="text-[10px] font-medium">Upload</span>
              </>
            )}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/jpg,image/png"
            className="hidden"
            onChange={handleFileChange}
          />

          {isLoadingAvatars ? (
            <div className="col-span-2 flex items-center justify-center py-4 sm:col-span-3">
              <Loader2 className="size-5 animate-spin text-meristem-grey-400" />
            </div>
          ) : (
            avatars.map((avatar) => {
              const isSelected = selectedAvatar?.fileKey === avatar.fileKey;
              return (
                <button
                  key={avatar.fileKey}
                  type="button"
                  onClick={() => handleSelectAvatar(avatar)}
                  className={cn(
                    "relative aspect-square overflow-hidden rounded-full border-2 border-transparent transition-colors",
                    isSelected && "border-msbl-green-750 dark:border-msbl-green"
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={avatar.signedUrl}
                    alt="Avatar option"
                    className="size-full object-cover"
                  />
                </button>
              );
            })
          )}
        </div>

        <Button
          onClick={handleApply}
          disabled={!canApply || isSaving}
          className="w-full rounded-xl bg-dark-750 py-6 text-sm font-medium text-white hover:bg-meristem-grey-900 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700"
        >
          {isSaving ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Saving...
            </>
          ) : (
            "Apply Changes"
          )}
        </Button>
      </DialogContent>
    </Dialog>
  );
}
