"use client";

import React from "react";
import { motion, HTMLMotionProps } from "framer-motion";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface ButtonProps extends HTMLMotionProps<"button"> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
  glow?: boolean;
  children?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = "primary", size = "md", glow = false, children, ...props },
    ref
  ) => {
    const variants = {
      primary:
        "bg-electric-blue text-black font-bold hover:bg-[#00d0e0] border border-transparent shadow-[0_4px_14px_0_rgba(0,240,255,0.25)] hover:shadow-[0_6px_20px_rgba(0,240,255,0.4)]",
      secondary:
        "bg-neon-purple text-white font-bold hover:bg-[#9500d0] border border-transparent shadow-[0_4px_14px_0_rgba(181,0,255,0.25)] hover:shadow-[0_6px_20px_rgba(181,0,255,0.4)]",
      outline:
        "bg-transparent border border-electric-blue text-electric-blue hover:bg-electric-blue/10",
      ghost: "bg-transparent text-gray-300 hover:text-white hover:bg-white/5",
    };

    const sizes = {
      sm: "px-3 py-1.5 text-sm",
      md: "px-5 py-2.5 text-base",
      lg: "px-8 py-4 text-lg",
    };

    return (
      <motion.button
        ref={ref}
        whileHover={{ scale: 1.03, y: -2 }}
        whileTap={{ scale: 0.95, y: 0 }}
        transition={{ type: "spring", stiffness: 400, damping: 17 }}
        className={cn(
          "inline-flex items-center justify-center rounded-lg transition-colors duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-electric-blue focus:ring-offset-2 focus:ring-offset-black relative overflow-hidden group",
          variants[variant],
          sizes[size],
          glow && "box-glow text-glow",
          className
        )}
        {...props}
      >
        <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
        {/* Shine effect */}
        <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/20 to-transparent group-hover:animate-shimmer z-0" />
      </motion.button>
    );
  }
);

Button.displayName = "Button";
