"use client";

import {
  forwardRef,
  useCallback,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { translations, type AppLang } from "./lib/translations";

export type SuggestionsDialogHandle = {
  open: () => void;
};

type SuggestionsDialogProps = {
  currentLang: AppLang;
  onOpen?: () => void;
  onCancel?: () => void;
  onSend?: () => void;
};

type SubmitState = "idle" | "submitting" | "success" | "error";

const SuggestionsDialog = forwardRef<
  SuggestionsDialogHandle,
  SuggestionsDialogProps
>(function SuggestionsDialog({ currentLang, onOpen, onCancel, onSend }, ref) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [submitState, setSubmitState] = useState<SubmitState>("idle");
  const [validationError, setValidationError] = useState("");

  const t = translations[currentLang];

  const resetForm = useCallback(() => {
    setTitle("");
    setBody("");
    setSubmitState("idle");
    setValidationError("");
  }, []);

  const closeDialog = useCallback(() => {
    const dialog = dialogRef.current;
    if (!dialog?.open) {
      return;
    }
    dialog.close();
    resetForm();
  }, [resetForm]);

  useImperativeHandle(ref, () => ({
    open: () => {
      resetForm();
      onOpen?.();
      dialogRef.current?.showModal();
    },
  }));

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    const handleClose = () => {
      resetForm();
    };

    dialog.addEventListener("close", handleClose);
    return () => {
      dialog.removeEventListener("close", handleClose);
    };
  }, [resetForm]);

  useEffect(() => {
    if (submitState !== "success") {
      return;
    }

    const timeoutId = window.setTimeout(() => {
      closeDialog();
    }, 1500);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [submitState, closeDialog]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    const trimmedBody = body.trim();
    if (!trimmedBody) {
      setValidationError(t.suggestionsBodyRequired);
      return;
    }

    setValidationError("");
    setSubmitState("submitting");
    onSend?.();

    try {
      const response = await fetch("/api/suggestions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: title.trim() || undefined,
          body: trimmedBody,
        }),
      });

      if (!response.ok) {
        throw new Error("Request failed");
      }

      setSubmitState("success");
    } catch {
      setSubmitState("error");
    }
  };

  const isSubmitting = submitState === "submitting";
  const canSend = body.trim().length > 0 && !isSubmitting;

  return (
    <dialog
      ref={dialogRef}
      className="suggestions-dialog m-auto w-[calc(100%-2rem)] max-w-md rounded-xl border border-white/10 bg-gray-900/95 p-0 text-gray-200 shadow-xl shadow-black/40 backdrop-blur-md open:flex open:flex-col"
      onCancel={(event) => {
        event.preventDefault();
        closeDialog();
      }}
      onClick={(event) => {
        if (event.target === dialogRef.current) {
          closeDialog();
        }
      }}
    >
      <form
        onSubmit={handleSubmit}
        className="flex flex-col gap-4 p-5 sm:p-6"
        onClick={(event) => {
          event.stopPropagation();
        }}
      >
        <h2 className="text-lg font-semibold text-white">
          {t.suggestionsDialogTitle}
        </h2>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="suggestion-title"
            className="text-sm font-medium text-gray-300"
          >
            {t.suggestionsTitleLabel}
          </label>
          <input
            id="suggestion-title"
            type="text"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder={t.suggestionsTitlePlaceholder}
            maxLength={256}
            disabled={isSubmitting}
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-gray-500 transition-colors focus:border-blue-400/40 focus:outline-none focus:ring-2 focus:ring-blue-400/30 disabled:opacity-60"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="suggestion-body"
            className="text-sm font-medium text-gray-300"
          >
            {t.suggestionsBodyLabel}
          </label>
          <textarea
            id="suggestion-body"
            value={body}
            onChange={(event) => {
              setBody(event.target.value);
              if (validationError) {
                setValidationError("");
              }
            }}
            placeholder={t.suggestionsBodyPlaceholder}
            maxLength={4000}
            rows={5}
            required
            disabled={isSubmitting}
            className="w-full resize-y rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder:text-gray-500 transition-colors focus:border-blue-400/40 focus:outline-none focus:ring-2 focus:ring-blue-400/30 disabled:opacity-60"
          />
        </div>

        {validationError && (
          <p className="text-sm text-red-400" role="alert">
            {validationError}
          </p>
        )}

        {submitState === "error" && (
          <p className="text-sm text-red-400" role="alert">
            {t.suggestionsError}
          </p>
        )}

        {submitState === "success" && (
          <p className="text-sm text-emerald-400" role="status">
            {t.suggestionsSuccess}
          </p>
        )}

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              onCancel?.();
              closeDialog();
            }}
            disabled={isSubmitting}
            className="rounded-lg border border-white/10 bg-white/5 px-4 py-2 text-sm font-semibold text-gray-300 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-60"
          >
            {t.suggestionsCancel}
          </button>
          <button
            type="submit"
            disabled={!canSend}
            className="rounded-lg border border-emerald-500/30 bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {t.suggestionsSend}
          </button>
        </div>
      </form>
    </dialog>
  );
});

export default SuggestionsDialog;
