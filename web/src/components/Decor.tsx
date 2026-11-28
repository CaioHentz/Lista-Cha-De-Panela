/** Ornamentos botânicos delicados reutilizados pelo site. */

export function Sprig({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 40"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1.1"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M60 36V8" />
      <path d="M60 14c-6-2-10-6-12-11M60 14c6-2 10-6 12-11" />
      <path d="M60 22c-7-1-12-5-15-10M60 22c7-1 12-5 15-10" />
      <path d="M60 30c-6-1-10-4-13-8M60 30c6-1 10-4 13-8" />
      <circle cx="60" cy="6" r="1.6" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function Divider({ className = '' }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-4 ${className}`} aria-hidden="true">
      <span className="h-px w-16 bg-sage/40 sm:w-24" />
      <Sprig className="h-7 w-20 text-sage" />
      <span className="h-px w-16 bg-sage/40 sm:w-24" />
    </div>
  );
}

export function LeafCorner({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 160"
      fill="none"
      className={className}
      stroke="currentColor"
      strokeWidth="1"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M12 148C12 80 60 28 148 20" />
      <path d="M40 130c2-16 10-28 24-36M64 112c-14-2-24 2-34 12" />
      <path d="M72 96c6-14 16-24 32-30M96 70c-14 0-24 6-32 18" />
      <path d="M112 54c10-10 22-16 34-18" />
    </svg>
  );
}
