"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

/**
 * Reusable Confirmation Modal
 * Props:
 *  - isOpen: boolean (show/hide)
 *  - title: optional title text
 *  - message: main message / short sentence
 *  - description: optional longer description
 *  - confirmLabel / cancelLabel: button texts
 *  - onConfirm: can return a Promise (async actions supported)
 *  - onClose: closes the modal
 *  - variant: 'danger' | 'primary' | 'default' (affects confirm button color)
 *  - disableBackdropClose: prevent closing when clicking outside
 *  - showIcon: whether to show warning/info icon
 */

interface ConfirmationProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  /**
   * If true, confirmation action (Confirm/Delete) will be disabled.
   * Useful when caller needs to prevent action (eg. has dependent resources).
   */
  confirmDisabled?: boolean;
  /** Optional message to show when confirm is disabled (eg. reason) */
  disabledMessage?: string;
  title?: string;
  message?: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "danger" | "primary" | "default";
  disableBackdropClose?: boolean;
  showIcon?: boolean;
}

const ConfirmationModel: React.FC<ConfirmationProps> = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Are you sure?",
  message = "This action cannot be undone.",
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  variant = "danger",
  disableBackdropClose = false,
  showIcon = true,
  confirmDisabled = false,
  disabledMessage,
}) => {
  const [loading, setLoading] = useState(false);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const confirmBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
      // Enter should trigger confirm only when modal is open, not loading and not disabled
      if (e.key === "Enter" && isOpen && !loading && !confirmDisabled) {
        handleConfirm();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", onKey);
      // focus the confirm button for keyboard users
      setTimeout(() => confirmBtnRef.current?.focus(), 10);
    }

    return () => {
      document.removeEventListener("keydown", onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, loading, /*confirmDisabled intentionally not in deps to avoid re-focusing*/]);

  const handleConfirm = async () => {
    try {
      setLoading(true);
      await onConfirm();
    } catch (err) {
      // swallow; caller can handle errors and keep modal open if needed
      // console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const onBackdropClick = (e: React.MouseEvent) => {
    if (disableBackdropClose) return;
    if (e.target === modalRef.current) {
      onClose();
    }
  };

  if (!isOpen) return null;
  if (typeof document === "undefined") return null;

  const confirmClasses =
    variant === "danger"
      ? "bg-red-500 hover:bg-red-600 text-white"
      : variant === "primary"
      ? "bg-green-600 hover:bg-green-700 text-white"
      : "bg-blue-600 hover:bg-blue-700 text-white";

  return createPortal(
    <div
      ref={modalRef}
      onMouseDown={onBackdropClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 bg-opacity-10"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmation-modal-title"
        aria-describedby="confirmation-modal-desc"
        className="bg-white rounded-lg shadow-lg w-full max-w-md p-6 mx-4 animate-fadeIn"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-4">
          {showIcon && (
            <div
              className={`flex-shrink-0 p-2 rounded-full ${
                variant === "danger" ? "bg-red-100" : "bg-blue-100"
              }`}
            >
              {/* Icon */}
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className={`h-6 w-6 ${
                  variant === "danger" ? "text-red-500" : "text-blue-600"
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                {variant === "danger" ? (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 9v2m0 4h.01M4.017 16.946c-.594.914.011 2.054 1.065 2.054h13.856c1.054 0 1.659-1.14 1.065-2.054L13.065 4.946a1.25 1.25 0 00-2.13 0L4.017 16.946z"
                  />
                ) : (
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 16h-1v-4h-1m1-4h.01M12 2a10 10 0 100 20 10 10 0 000-20z"
                  />
                )}
              </svg>
            </div>
          )}

          <div className="flex-1">
            <div className="flex justify-between items-start">
              <div>
                <h3 id="confirmation-modal-title" className="text-lg font-semibold text-gray-900">
                  {title}
                </h3>
                {message && (
                  <p id="confirmation-modal-desc" className="text-sm text-gray-600 mt-1">
                    {message}
                  </p>
                )}
              </div>
              <button
                aria-label="Close dialog"
                onClick={onClose}
                disabled={loading}
                className="ml-4 hover:border px-1.5 text-gray-400 text-3xl hover:text-gray-600"
              >
                ×
              </button>
            </div>

            {description && <p className="mt-3 text-sm text-gray-500">{description}</p>}

            <div className="flex flex-col gap-2 mt-6">
              {confirmDisabled && disabledMessage && (
                <div className="text-sm text-red-600">{disabledMessage}</div>
              )}
              <div className="flex justify-end gap-3">
                <button
                  onClick={onClose}
                  disabled={loading}
                  className="px-4 py-2 rounded-md border border-gray-300 text-gray-700 hover:bg-gray-100"
                >
                  {cancelLabel}
                </button>
                <button
                  ref={confirmBtnRef}
                  onClick={handleConfirm}
                  disabled={loading || confirmDisabled}
                  aria-disabled={loading || confirmDisabled}
                  className={`px-4 py-2 rounded-md ${confirmClasses} focus:outline-none disabled:opacity-60`}
                  title={confirmDisabled ? disabledMessage : undefined}
                >
                  {loading ? "Processing..." : confirmLabel}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};

export default ConfirmationModel;
