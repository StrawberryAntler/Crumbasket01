import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";

type TypewriterProps = {
  text: string;
  speed?: number;
  startDelay?: number;
  className?: string;
  caretClassName?: string;
  onDone?: () => void;
};

export function Typewriter({
  text,
  speed = 38,
  startDelay = 150,
  className,
  caretClassName,
  onDone,
}: TypewriterProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [shown, setShown] = useState("");
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!inView) return;
    let i = 0;
    let timeoutId: ReturnType<typeof setTimeout>;
    let intervalId: ReturnType<typeof setInterval>;

    timeoutId = setTimeout(() => {
      intervalId = setInterval(() => {
        i += 1;
        setShown(text.slice(0, i));
        if (i >= text.length) {
          clearInterval(intervalId);
          setDone(true);
          onDone?.();
        }
      }, speed);
    }, startDelay);

    return () => {
      clearTimeout(timeoutId);
      clearInterval(intervalId);
    };
  }, [inView, text, speed, startDelay, onDone]);

  return (
    <span ref={ref} className={className}>
      {shown}
      <span
        className={
          caretClassName ??
          "inline-block w-[2px] h-[0.9em] align-[-0.05em] ml-0.5 bg-current animate-pulse"
        }
        style={{ opacity: done ? 0 : 1, transition: "opacity 0.4s ease 0.6s" }}
        aria-hidden="true"
      />
    </span>
  );
}
