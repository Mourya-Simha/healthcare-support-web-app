"use client";

import React, { useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { motion, AnimatePresence } from "framer-motion";
import { AlertCircle, CheckCircle2 } from "lucide-react";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  isValid?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, label, error, isValid, ...props }, ref) => {
    const [isFocused, setIsFocused] = useState(false);
    const hasValue = props.value !== "" && props.value !== undefined;

    return (
      <div className="flex flex-col w-full relative pt-5">
        {label && (
          <motion.label
            initial={false}
            animate={{
              y: isFocused || hasValue ? -22 : 6,
              x: isFocused || hasValue ? 0 : 16,
              scale: isFocused || hasValue ? 0.85 : 1,
              color: error ? "#ef4444" : isFocused ? "#00f0ff" : "#9ca3af",
            }}
            transition={{ type: "spring", stiffness: 300, damping: 25 }}
            className="absolute left-0 top-5 pointer-events-none origin-left font-medium"
          >
            {label}
          </motion.label>
        )}
        <div className="relative">
          <motion.input
            animate={error ? { x: [0, -5, 5, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.4 }}
            onFocus={(e) => {
              setIsFocused(true);
              props.onFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              props.onBlur?.(e);
            }}
            className={cn(
              "flex h-12 w-full rounded-lg bg-white/5 border border-white/10 px-4 py-2 text-sm text-white placeholder:text-transparent",
              "focus:outline-none focus:ring-2 focus:border-transparent focus:bg-white/10",
              "transition-all duration-300 ease-in-out backdrop-blur-sm",
              error 
                ? "border-red-500 focus:ring-red-500 bg-red-500/5" 
                : isFocused 
                  ? "border-electric-blue focus:ring-electric-blue"
                  : isValid
                    ? "border-soft-green/50 bg-soft-green/5"
                    : "",
              className
            )}
            ref={ref}
            type={type}
            {...(props as any)}
          />
          
          <AnimatePresence>
            {error && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-red-500"
              >
                <AlertCircle className="w-5 h-5" />
              </motion.div>
            )}
            {!error && isValid && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-soft-green"
              >
                <CheckCircle2 className="w-5 h-5" />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <AnimatePresence>
          {error && (
            <motion.p
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="text-xs text-red-400 ml-1 mt-1.5 font-medium"
            >
              {error}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    );
  }
);

Input.displayName = "Input";
