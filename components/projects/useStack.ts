import { useEffect, useRef } from "react";

export const PEEK = 14; // px each card shows above the one covering it

// Cards are sticky, so later ones slide over earlier ones. This shrinks and
// dims a card as it gets covered. Pass anything that changes the cards as `key`.
const useStack = (key: unknown) => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const list = ref.current;
    const scroller = list?.closest("[data-scroller]");
    if (!list || !scroller) return;
    const slots = [...list.children] as HTMLElement[];
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;

    const update = () => {
      frame = 0;
      const boxes = slots.map((slot) => slot.getBoundingClientRect());
      let depth = 0;
      for (let i = slots.length - 1; i >= 0; i--) {
        const next = boxes[i + 1];
        const covered = next
          ? 1 - (next.top - boxes[i].top - PEEK) / (boxes[i].height - PEEK)
          : 0;
        depth = Math.min(Math.max(covered, 0), 1) * (1 + depth);
        const card = slots[i].firstElementChild as HTMLElement;
        card.style.scale = depth ? `${1 - depth * 0.035}` : "";
        card.style.filter = depth
          ? `brightness(${Math.max(1 - depth * 0.2, 0.4)})`
          : "";
      }
    };
    const onScroll = () => {
      frame ||= requestAnimationFrame(update);
    };

    // Tabbing to a covered card scrolls back to it
    const onFocus = (e: FocusEvent) => {
      const target = e.target as HTMLElement;
      const index = slots.findIndex((slot) => slot.contains(target));
      const next = slots[index + 1];
      if (!next || !target.matches(":focus-visible")) return;
      const slot = slots[index];
      const box = slot.getBoundingClientRect();
      if (next.getBoundingClientRect().top >= box.bottom) return;
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0;
      const above = slots
        .slice(0, index)
        .reduce((sum, s) => sum + s.offsetHeight + gap, 0);
      const top = parseFloat(getComputedStyle(slot).top) || 0;
      scroller.scrollBy({
        top: list.getBoundingClientRect().top + above - top,
        behavior: "instant",
      });
    };

    if (!still) {
      scroller.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
      onScroll();
    }
    list.addEventListener("focusin", onFocus);
    return () => {
      cancelAnimationFrame(frame);
      scroller.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      list.removeEventListener("focusin", onFocus);
    };
  }, [key]);

  return ref;
};

export default useStack;
