"use client";
import { useEffect } from "react";

interface LoadingModalProps {
  open: boolean;
  message?: string;
}

export default function LoadingModal({ open, message }: LoadingModalProps) {
  // Prevent scrolling while modal is open
  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-99999 flex items-center justify-center bg-black/40">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 flex flex-col items-center w-80">
        {/* Spinner */}
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 150">
          <path fill="none" stroke="#FF156D" strokeWidth="3" strokeLinecap="round" strokeDasharray="300 385" strokeDashoffset="0" d="M275 75c0 31-27 50-50 50-58 0-92-100-150-100-28 0-50 22-50 50s23 50 50 50c58 0 92-100 150-100 24 0 50 19 50 50Z">
            <animate attributeName="stroke-dashoffset" calcMode="spline" dur="2" values="685;-685" keySplines="0 0 1 1" repeatCount="indefinite"></animate>
          </path>
        </svg>

        {/* Message */}
        <p className="text-center text-gray-700 dark:text-gray-200">
          {message || "Loading, please wait..."}
        </p>
      </div>
    </div>
  );
}
