"use client";

import { useState, useCallback } from "react";
import { ArrowLeft, X, CircleCheck } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  RISK_ASSESSMENT_QUESTIONS,
  INVESTOR_PROFILES,
  type InvestorProfile,
  type RiskAssessmentQuestion,
} from "@/data/risk-assessment-data";
import {
  SideDialog,
  SideDialogContent,
} from "@/components/ui/side-dialog";
import { DialogTitle } from "@/components/ui/dialog";
import {
  riskAppetiteApi,
  type RiskAppetitePayload,
  type RiskAppetiteData,
} from "@/lib/api/risk-appetite";
import { RISK_APPETITE_KEY } from "@/hooks/use-wealth";
import { handleApiError } from "@/lib/axios";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

type Phase = "questions" | "submitting" | "result" | "profile";

interface RiskAssessmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** If the user already has a profile, show the "profile" phase directly */
  existingProfile?: InvestorProfile | null;
  onComplete?: () => void;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

/** Map question answers → API payload */
function buildPayload(
  answers: Record<number, string>,
): RiskAppetitePayload {
  const questions = RISK_ASSESSMENT_QUESTIONS;
  const payload: Record<string, string> = {};
  for (const q of questions) {
    payload[q.apiField] = answers[q.id] ?? "";
  }
  return payload as unknown as RiskAppetitePayload;
}

/** Map API response data → display-friendly InvestorProfile */
export function toInvestorProfile(data: RiskAppetiteData): InvestorProfile {
  const profileKey = data.profile?.toLowerCase().replace(/[\s-]+/g, "_") ?? "";

  // Try matching a known profile
  const known = INVESTOR_PROFILES[profileKey];
  if (known) {
    return {
      ...known,
      investments: data.conventionalProducts,
    };
  }

  // Fallback: build from API data
  const titleCase = data.profile
    ?.split(/[\s_-]+/)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ") ?? "Investor";

  return {
    type: profileKey || "unknown",
    title: titleCase,
    description: "",
    investments: data.conventionalProducts,
  };
}

/* ------------------------------------------------------------------ */
/*  Main Component                                                     */
/* ------------------------------------------------------------------ */

export function RiskAssessmentDialog({
  open,
  onOpenChange,
  existingProfile = null,
  onComplete,
}: RiskAssessmentDialogProps) {
  const [phase, setPhase] = useState<Phase>(
    existingProfile ? "profile" : "questions",
  );
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [result, setResult] = useState<InvestorProfile | null>(
    existingProfile,
  );

  const questions = RISK_ASSESSMENT_QUESTIONS;
  const totalQuestions = questions.length;
  const question = questions[currentQuestion];
  const progress = ((currentQuestion + 1) / totalQuestions) * 100;

  const queryClient = useQueryClient();

  const submitMutation = useMutation({
    mutationFn: (payload: RiskAppetitePayload) =>
      riskAppetiteApi.createOrUpdate(payload),
    onSuccess: (response) => {
      const profile = toInvestorProfile(response.data);
      setResult(profile);
      setPhase("result");
    },
    onError: (error) => {
      const apiError = handleApiError(error);
      toast.error(apiError.message || "Failed to submit assessment");
      // Go back to the last question so the user can retry
      setPhase("questions");
    },
  });

  const handleSelect = useCallback(
    (optionId: string) => {
      setAnswers((prev) => ({ ...prev, [question.id]: optionId }));
    },
    [question.id],
  );

  const handleContinue = useCallback(() => {
    if (currentQuestion < totalQuestions - 1) {
      setCurrentQuestion((prev) => prev + 1);
    } else {
      // All questions answered — submit to API
      const payload = buildPayload(answers);
      setPhase("submitting");
      submitMutation.mutate(payload);
    }
  }, [currentQuestion, totalQuestions, answers, submitMutation]);

  const handleBack = useCallback(() => {
    if (currentQuestion > 0) {
      setCurrentQuestion((prev) => prev - 1);
    } else {
      onOpenChange(false);
    }
  }, [currentQuestion, onOpenChange]);

  const handleRetake = useCallback(() => {
    setCurrentQuestion(0);
    setAnswers({});
    setResult(null);
    setPhase("questions");
  }, []);

  const handleClose = useCallback(() => {
    onOpenChange(false);
    onComplete?.();
    // Refresh risk appetite data if the user just completed a new assessment
    if (phase === "result") {
      queryClient.invalidateQueries({ queryKey: [...RISK_APPETITE_KEY] });
    }
    // Reset state after close animation
    setTimeout(() => {
      if (!existingProfile) {
        setPhase("questions");
        setCurrentQuestion(0);
        setAnswers({});
      }
    }, 300);
  }, [onOpenChange, onComplete, existingProfile, phase, queryClient]);

  return (
    <SideDialog open={open} onOpenChange={handleClose}>
      <SideDialogContent className="flex flex-col sm:max-w-lg">
        <DialogTitle className="sr-only">Risk Assessment</DialogTitle>
        {(phase === "questions" || phase === "submitting") && (
          <QuestionPhase
            question={question}
            currentIndex={currentQuestion}
            totalQuestions={totalQuestions}
            progress={progress}
            selectedOption={answers[question.id] ?? null}
            isSubmitting={phase === "submitting"}
            onSelect={handleSelect}
            onContinue={handleContinue}
            onBack={handleBack}
          />
        )}

        {phase === "result" && result && (
          <ResultPhase
            profile={result}
            onStartInvesting={handleClose}
            onClose={handleClose}
          />
        )}

        {phase === "profile" && result && (
          <ProfilePhase
            profile={result}
            onRetake={handleRetake}
            onBack={handleClose}
          />
        )}
      </SideDialogContent>
    </SideDialog>
  );
}

/* ------------------------------------------------------------------ */
/*  Question Phase                                                     */
/* ------------------------------------------------------------------ */

interface QuestionPhaseProps {
  question: RiskAssessmentQuestion;
  currentIndex: number;
  totalQuestions: number;
  progress: number;
  selectedOption: string | null;
  isSubmitting: boolean;
  onSelect: (optionId: string) => void;
  onContinue: () => void;
  onBack: () => void;
}

function QuestionPhase({
  question,
  currentIndex,
  totalQuestions,
  progress,
  selectedOption,
  isSubmitting,
  onSelect,
  onContinue,
  onBack,
}: QuestionPhaseProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex flex-col gap-3 px-5 pt-8 pb-3 sm:px-8 sm:pt-14 sm:pb-4">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="rounded-full p-1.5 text-meristem-grey-600 transition-colors bg-meristem-grey-75 dark:text-dark-100 dark:hover:bg-dark-500"
          >
            <ArrowLeft strokeWidth={1.5} className="h-5 w-5" />
          </button>
          <h2 className="text-base font-medium text-meristem-grey-650 sm:text-lg dark:text-white">
            Risk Assessment
          </h2>
        </div>

        {/* Progress bar */}
        <div className="mt-1 h-1 w-full overflow-hidden rounded-full bg-meristem-grey-100 dark:bg-dark-500">
          <div
            className="h-full rounded-full bg-msbl-green transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Body */}
      <div className="flex-1 overflow-y-auto px-5 py-3 sm:px-8 sm:py-4">
        {/* Counter */}
        <p className="text-sm font-medium text-msbl-green">
          {currentIndex + 1}/{totalQuestions}
        </p>

        {/* Question */}
        <h3 className="mt-2 text-lg font-medium text-meristem-grey-900 dark:text-white sm:text-xl">
          {question.question} {question.emoji && <span>{question.emoji}</span>}
        </h3>

        {/* Options */}
        <div className="mt-6 flex flex-col gap-3">
          {question.options.map((option) => {
            const isSelected = selectedOption === option.id;
            return (
              <button
                key={option.id}
                onClick={() => onSelect(option.id)}
                className={cn(
                  "flex items-center gap-3 rounded-xl border px-4 py-4 text-left text-sm transition-all",
                  isSelected
                    ? "border-msbl-green-200 bg-msbl-green-25 dark:border-msbl-green/30 dark:bg-msbl-green/10"
                    : "border-meristem-grey-150 bg-white hover:border-meristem-grey-200 dark:border-dark-500 dark:bg-dark-800 dark:hover:border-dark-400",
                )}
              >
                {/* Radio indicator */}
                <div
                  className={cn(
                    "flex size-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    isSelected
                      ? "border-msbl-green bg-msbl-green"
                      : "border-meristem-grey-200 dark:border-dark-400",
                  )}
                >
                  {isSelected && (
                    <div className="size-2 rounded-full bg-white" />
                  )}
                </div>
                <span
                  className={cn(
                    "text-sm",
                    isSelected
                      ? "text-meristem-grey-900 dark:text-white"
                      : "text-meristem-grey-500 dark:text-meristem-grey-300",
                  )}
                >
                  {option.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 pb-6 sm:px-8 sm:py-4 sm:pb-10">
        <Button
          onClick={onContinue}
          disabled={!selectedOption || isSubmitting}
          className="w-full rounded-xl bg-meristem-grey-900 py-6 text-sm font-medium text-white hover:bg-meristem-grey-900/90 disabled:opacity-40 dark:bg-white dark:text-meristem-grey-900 dark:hover:bg-white/90"
        >
          {isSubmitting ? "Submitting..." : "Continue"}
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Result Phase (first-time result)                                   */
/* ------------------------------------------------------------------ */

interface ResultPhaseProps {
  profile: InvestorProfile;
  onStartInvesting: () => void;
  onClose: () => void;
}

function ResultPhase({ profile, onStartInvesting, onClose }: ResultPhaseProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Close button */}
      <div className="flex justify-end px-5 pt-8 sm:px-8 sm:pt-14">
        <button
          onClick={onClose}
          className={cn(
            "flex size-9 items-center justify-center rounded-full",
            "bg-meristem-grey-75 text-meristem-grey-650 hover:bg-meristem-grey-120",
            "dark:bg-dark-600 dark:text-dark-100 dark:hover:bg-dark-500",
            "transition-colors",
          )}
        >
          <X className="size-4" />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col items-center justify-center px-5 sm:px-8">
        {/* Rocket in concentric circles */}
        <div className="flex items-center justify-center">
          <div className="flex size-[200px] items-center justify-center rounded-full bg-[#F8F8F8] dark:bg-[#1C1C1E]">
            <div className="flex size-[152px] items-center justify-center rounded-full bg-[#ECECED] dark:bg-[#2C2C2E]">
              <div className="flex size-[108px] items-center justify-center rounded-full bg-[#E3E3E5] dark:bg-[#3A3A3C]">
                <span className="text-5xl">🚀</span>
              </div>
            </div>
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-6 text-center text-xl font-medium text-meristem-grey-900 dark:text-white">
          {profile.title}
        </h3>

        {/* Description */}
        <p className="mt-2 max-w-sm text-center text-sm font-light text-meristem-grey-500 dark:text-meristem-grey-300">
          {profile.description}
        </p>

        {/* Investment tags */}
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
          {profile.investments.map((investment) => (
            <div
              key={investment}
              className="flex items-center gap-2 rounded-full bg-[#E7F5EC] px-4 py-2.5 dark:bg-[#12823B]/15"
            >
              <CircleCheck className="size-5 text-[#12823B]" strokeWidth={1.5} />
              <span className="text-sm font-medium text-[#12823B]">
                {investment}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 pb-6 sm:px-8 sm:py-4 sm:pb-10">
        <Button
          onClick={onStartInvesting}
          className="w-full rounded-xl bg-meristem-grey-900 py-6 text-sm font-medium text-white hover:bg-meristem-grey-900/90 dark:bg-white dark:text-meristem-grey-900 dark:hover:bg-white/90"
        >
          Start Investing
        </Button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Profile Phase (returning user / retake)                            */
/* ------------------------------------------------------------------ */

interface ProfilePhaseProps {
  profile: InvestorProfile;
  onRetake: () => void;
  onBack: () => void;
}

function ProfilePhase({ profile, onRetake, onBack }: ProfilePhaseProps) {
  return (
    <div className="flex h-full flex-col">
      {/* Back button */}
      <div className="flex items-center px-5 pt-8 sm:px-8 sm:pt-14">
        <button
          onClick={onBack}
          className="rounded-full p-1.5 text-meristem-grey-600 transition-colors bg-meristem-grey-75 dark:text-dark-100 dark:hover:bg-dark-500"
        >
          <ArrowLeft strokeWidth={1.5} className="h-5 w-5" />
        </button>
      </div>

      {/* Body */}
      <div className="flex flex-1 flex-col items-center px-5 pt-6 sm:px-8">
        {/* Rocket in concentric circles */}
        <div className="flex items-center justify-center">
          <div className="flex size-[200px] items-center justify-center rounded-full bg-[#15803D08] dark:bg-[#15803D1A]">
            <div className="flex size-[152px] items-center justify-center rounded-full bg-[#15803D0F] dark:bg-[#15803D26]">
              <div className="flex size-[108px] items-center justify-center rounded-full bg-[#15803D1F] dark:bg-[#15803D33]">
                <span className="text-5xl">🚀</span>
              </div>
            </div>
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-6 text-center text-xl font-medium text-meristem-grey-900 dark:text-white">
          You Are a {profile.title}
        </h3>

        {/* Description */}
        <p className="mt-2 max-w-sm text-center text-sm font-light text-meristem-grey-500 dark:text-meristem-grey-300">
          {profile.description}
        </p>

        {/* Investments that suit your profile */}
        <div className="mt-6 w-full">
          <div className="border-t border-meristem-grey-150 dark:border-dark-500" />
          {/* <p className="mt-4 text-sm font-normal text-meristem-grey-600 dark:text-meristem-grey-300">
            Investments that suit your profile:
          </p> */}
          <div className="mt-3 flex flex-wrap justify-center gap-2">
            {profile.investments.map((investment) => (
              <div
                key={investment}
                className="flex items-center gap-2 rounded-full bg-[#E7F5EC] px-4 py-2.5 dark:bg-[#12823B]/15"
              >
                <CircleCheck className="size-5 text-[#12823B]" strokeWidth={1.5} />
                <span className="text-sm font-medium text-[#12823B]">
                  {investment}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-5 py-3 pb-6 sm:px-8 sm:py-4 sm:pb-10">
        <Button
          onClick={onRetake}
          className="w-full rounded-xl bg-meristem-grey-900 py-6 text-sm font-medium text-white hover:bg-meristem-grey-900/90 dark:bg-white dark:text-meristem-grey-900 dark:hover:bg-white/90"
        >
          Retake Assessment
        </Button>
      </div>
    </div>
  );
}
