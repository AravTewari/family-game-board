import { useLayoutEffect, useRef } from "react";

// Find the largest type that fits the space allocated to a question, answer, or team name.
export default function FittedText({ text, className = "", id }: { text: string; className?: string; id?: string }) {
  const box = useRef<HTMLSpanElement>(null);
  const label = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const frame = box.current;
    const content = label.current;
    if (!frame || !content) return;
    let active = true;

    function fit() {
      if (!active || !frame || !content || !frame.clientWidth || !frame.clientHeight) return;
      content.style.fontSize = "";
      let high = Math.ceil(parseFloat(getComputedStyle(content).fontSize));
      let low = 1;
      while (low < high) {
        const size = Math.ceil((low + high) / 2);
        content.style.fontSize = size + "px";
        if (content.scrollWidth <= frame.clientWidth && content.offsetHeight <= frame.clientHeight) low = size;
        else high = size - 1;
      }
      content.style.fontSize = low + "px";
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(frame);
    void document.fonts.ready.then(fit);
    return () => { active = false; observer.disconnect(); };
  }, [text]);

  return <span className={`aud-fit ${className}`} ref={box}><span id={id} ref={label}>{text}</span></span>;
}
