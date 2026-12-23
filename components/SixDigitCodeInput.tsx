"use client";

import { useCallback, useEffect, useRef } from "react";

const LENGTH = 6;

type Props = {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  id?: string;
};

export default function SixDigitCodeInput({
  value,
  onChange,
  disabled = false,
  id = "studio-access-code",
}: Props) {
  const refs = useRef<(HTMLInputElement | null)[]>([]);
  const safeValue = value.replace(/\D/g, "").slice(0, LENGTH);

  const setDigits = useCallback(
    (next: string) => {
      onChange(next.replace(/\D/g, "").slice(0, LENGTH));
    },
    [onChange],
  );

  useEffect(() => {
    if (safeValue.length === LENGTH) {
      refs.current[LENGTH - 1]?.blur();
    }
  }, [safeValue]);

  const focusIndex = (index: number) => {
    const el = refs.current[Math.min(Math.max(index, 0), LENGTH - 1)];
    el?.focus();
    el?.select();
  };

  return (
    <div
      className="flex justify-center gap-2 sm:gap-3"
      role="group"
      aria-label="Studio access code, 6 digits"
    >
      {Array.from({ length: LENGTH }, (_, i) => {
        const char = safeValue[i] ?? "";
        return (
          <input
            key={i}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={i === 0 ? id : undefined}
            type="text"
            inputMode="numeric"
            autoComplete={i === 0 ? "one-time-code" : "off"}
            maxLength={1}
            disabled={disabled}
            value={char}
            aria-label={`Digit ${i + 1} of 6`}
            onFocus={(e) => e.target.select()}
            onChange={(e) => {
              const raw = e.target.value.replace(/\D/g, "");
              if (!raw) {
                const arr = safeValue.split("");
                arr.splice(i, 1);
                setDigits(arr.join(""));
                return;
              }
              const arr = safeValue.split("");
              arr[i] = raw.slice(-1);
              setDigits(arr.join("").slice(0, LENGTH));
              if (i < LENGTH - 1) focusIndex(i + 1);
            }}
            onKeyDown={(e) => {
              if (e.key === "Backspace") {
                e.preventDefault();
                if (char) {
                  const arr = safeValue.split("");
                  arr.splice(i, 1);
                  setDigits(arr.join(""));
                } else if (i > 0) {
                  const arr = safeValue.split("");
                  arr.splice(i - 1, 1);
                  setDigits(arr.join(""));
                  focusIndex(i - 1);
                }
              } else if (e.key === "ArrowLeft" && i > 0) {
                focusIndex(i - 1);
              } else if (e.key === "ArrowRight" && i < LENGTH - 1) {
                focusIndex(i + 1);
              }
            }}
            onPaste={(e) => {
              e.preventDefault();
              const pasted = e.clipboardData
                .getData("text")
                .replace(/\D/g, "")
                .slice(0, LENGTH);
              if (!pasted) return;
              setDigits(pasted);
              focusIndex(Math.min(pasted.length, LENGTH) - 1);
            }}
            className={`h-12 w-10 rounded-xl border bg-black/40 text-center text-xl font-medium text-[var(--studio-cream)] outline-none transition sm:h-14 sm:w-12 sm:text-2xl ${
              char
                ? "border-[var(--studio-gold)]/60"
                : "border-[var(--studio-border)]"
            } focus:border-[var(--studio-gold)] disabled:opacity-50`}
          />
        );
      })}
    </div>
  );
}