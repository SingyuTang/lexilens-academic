import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number;
  indicatorColor?: string;
  className?: string;
}

export function Progress({ className, value, indicatorColor, ...props }: ProgressProps) {
  return (
    <div
      className={twMerge(
        "relative h-2 w-full overflow-hidden rounded-full bg-academic-100",
        className
      )}
      {...props}
    >
      <div
        className={clsx("h-full w-full flex-1 transition-all duration-500 ease-in-out", indicatorColor || "bg-academic-900")}
        style={{ transform: `translateX(-${100 - (value || 0)}%)` }}
      />
    </div>
  );
}