"use client";
import React from "react";

type ButtonVariant = "primary" | "success" | "danger" | "outline";

interface ButtonProps {
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  children: React.ReactNode;
  fullWidth?: boolean;
  disabled?: boolean;
  variant?: ButtonVariant; // default = primary
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: "bg-brand-500 hover:bg-brand-600 text-white",
  success: "bg-green-500 hover:bg-green-600 text-white",
  danger: "bg-red-500 hover:bg-red-600 text-white",
  outline:
    "border border-gray-300 text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700",
};

export default function Button({
  onClick,
  type = "button",
  children,
  fullWidth = false,
  disabled = false,
  variant = "primary",
}: ButtonProps) {
  return (
    <button
      onClick={onClick}
      type={type}
      disabled={disabled}
      className={`flex justify-center rounded-lg px-4 py-2.5 text-sm font-medium
        ${fullWidth ? "w-full" : "sm:w-auto"}
        ${
          disabled
            ? "bg-gray-400 cursor-not-allowed text-white"
            : variantClasses[variant]
        }
      `}
    >
      {children}
    </button>
  );
}
