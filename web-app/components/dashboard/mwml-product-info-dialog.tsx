"use client";

import { CircleCheck, VideoOff } from "lucide-react";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { cn } from "@/lib/utils";
import {
  MWML_PRODUCT_REGULATORY_DISCLAIMER,
  youtubeWatchUrlToEmbed,
  type MwmlProductInfoDetail,
} from "@/data/mwml-product-info";

interface MwmlProductInfoDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  detail: MwmlProductInfoDetail;
  onStartInvesting?: (detail: MwmlProductInfoDetail) => void;
}

export function MwmlProductInfoDialog({
  open,
  onOpenChange,
  detail,
  onStartInvesting,
}: MwmlProductInfoDialogProps) {
  const rawVideoUrl = detail.videoUrl?.trim() || "";
  const hasVideo = rawVideoUrl.length > 0;
  const videoUrl = hasVideo ? rawVideoUrl : "";
  const isYouTube = hasVideo && (videoUrl.includes("youtube.com") || videoUrl.includes("youtu.be"));
  const embedSrc = isYouTube ? youtubeWatchUrlToEmbed(videoUrl) : null;

  const handleStartInvesting = () => {
    if (onStartInvesting) {
      onStartInvesting(detail);
      onOpenChange(false);
      return;
    }
    toast.info("Investment flow coming soon", {
      description: detail.title,
    });
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton
        closeButtonClassName={cn(
          "top-6 right-6 flex size-10 items-center justify-center rounded-full border-0 bg-meristem-grey-75 p-0 opacity-100 shadow-none hover:bg-meristem-grey-120 hover:opacity-100",
          "dark:bg-dark-600 dark:hover:bg-dark-500 [&_svg]:size-5 [&_svg]:text-meristem-grey-650 dark:[&_svg]:text-dark-100",
        )}
        className={cn(
          "flex! flex-col! gap-0 border-meristem-grey-150 bg-white p-0 shadow-xl sm:rounded-2xl",
          "dark:border-dark-500 dark:bg-dark-800",
          "h-fit max-h-[calc(100dvh-32px)] w-[min(558px,calc(100vw-32px))] max-w-[min(558px,calc(100vw-32px))] overflow-hidden sm:max-w-[min(558px,calc(100vw-32px))]",
          "translate-x-[-50%] translate-y-[-50%] data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95",
        )}
        aria-describedby={undefined}
      >
        <DialogTitle className="sr-only">{detail.title}</DialogTitle>
        <div
          className={cn(
            "max-h-[calc(100dvh-32px)] overflow-y-auto overscroll-contain px-8 pb-6",
            "pt-[calc(24px+40px+20px)]",
          )}
        >
          <div className="mx-auto w-full max-w-[494px]">
            <div
              className={cn(
                "relative w-full overflow-hidden rounded-xl bg-black",
                "h-[min(240px,calc((100vw-128px)*240/494))] min-h-[160px] sm:h-[240px]",
              )}
            >
              {embedSrc ? (
              <iframe
                title={`${detail.title} — Meristem Wealth Management`}
                src={embedSrc}
                className="absolute inset-0 size-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
              ) : hasVideo ? (
              <video
                src={videoUrl}
                className="absolute inset-0 size-full object-cover"
                controls
                preload="metadata"
              >
                <track kind="captions" />
              </video>
              ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-meristem-grey-75 dark:bg-dark-550">
                <VideoOff className="size-10 text-meristem-grey-350 dark:text-dark-300" strokeWidth={1.5} />
                <span className="font-sans text-sm font-light text-meristem-grey-425 dark:text-dark-200">Video not available</span>
              </div>
              )}
            </div>
          </div>

          <h2
            className={cn(
              "mt-9 text-center font-sans text-xl font-normal text-meristem-grey-650",
              "md:text-2xl md:leading-normal dark:text-dark-100",
            )}
          >
            {detail.title}
          </h2>
          <p
            className={cn(
              "mx-auto mt-3 max-w-[494px] text-center font-sans text-base font-light leading-relaxed text-meristem-grey-425",
              "dark:text-dark-200",
            )}
          >
            {detail.description}
          </p>

          <div className="mt-9 text-left">
            <h3
              className={cn(
                "font-sans text-base font-light leading-relaxed text-meristem-grey-425",
                "dark:text-dark-200",
              )}
            >
              What You Should Know:
            </h3>
            <ul className="mt-5 space-y-4">
              {detail.highlights.map((line) => (
                <li key={line} className="flex gap-3">
                  <CircleCheck
                    className="mt-0.5 size-5 shrink-0 text-meristem-grey-650 dark:text-dark-100"
                    strokeWidth={1.5}
                  />
                  <span className="font-sans text-sm font-light leading-snug text-meristem-grey-650 dark:text-dark-100">
                    {line}
                  </span>
                </li>
              ))}
            </ul>
          </div>

          <button
            type="button"
            onClick={handleStartInvesting}
            className={cn(
              "mt-10 h-[52px] w-full rounded-xl font-sans text-sm font-medium text-white transition-colors",
              "bg-dark-750 hover:bg-meristem-grey-900",
              "dark:bg-msbl-green-850 dark:hover:bg-msbl-green-700",
            )}
          >
            Start Investing
          </button>

          <p
            className={cn(
              "mx-auto mt-10 max-w-[460px] text-center font-sans text-sm font-light leading-relaxed text-meristem-grey-425",
              "dark:text-dark-200",
            )}
          >
            {MWML_PRODUCT_REGULATORY_DISCLAIMER}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
