import { useEffect, useRef } from "react";
import { useSlider } from "@/store/useSlider";

// Lets you grab the page and throw it aside to open the menu, or back to close
// it. With a mouse, only empty space can be grabbed, so text stays selectable.
const usePageThrow = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const slab = ref.current;
    if (!slab || matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let frame = 0;
    let at = 0; // 0 closed, 1 open
    let speed = 0; // of the spring, in `at` a ms
    let dragged = false;
    let drag: {
      id: number;
      x: number;
      y: number;
      from: number;
      moved: boolean;
      lastX: number;
      lastTime: number;
      speed: number; // px a ms
    } | null = null;

    const reach = () => Math.min(300, innerWidth * 0.6); // as in Content.module.scss

    const show = (progress: number) => {
      at = progress;
      const side = useSlider.getState().openedBy === "navigation" ? 1 : -1;
      slab.style.transition = "none";
      slab.style.borderRadius = `${32 * Math.min(Math.max(at, 0), 1)}px`;
      slab.style.transform = `translate3d(${-at * reach()}px, ${at * 5 * side}dvh, 0) scale(${1 - at * 0.1})`;
    };

    // Hands the slab back to the stylesheet, which rests in the same place
    const rest = () => {
      frame = 0;
      slab.style.transition = "none";
      slab.style.transform = slab.style.borderRadius = "";
      void slab.offsetWidth;
      slab.style.transition = "";
    };

    const spring = (target: number, velocity: number) => {
      cancelAnimationFrame(frame);
      speed = velocity;
      let last = performance.now();
      const tick = (now: number) => {
        const steps = Math.min(Math.round((now - last) / 4), 12);
        last = now;
        for (let i = 0; i < steps; i++) {
          velocity += ((target - at) * 0.00016 - velocity * 0.021) * 4;
          at += velocity * 4;
        }
        if (target === 0) at = Math.max(at, 0); // the page never leaves a gap
        speed = velocity;
        show(at);
        if (Math.abs(target - at) < 0.001 && Math.abs(velocity) < 0.0001)
          rest();
        else frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    const onDown = (e: PointerEvent) => {
      dragged = false;
      const target = e.target as Element;
      if (e.button !== 0 || !e.isPrimary) return;
      const open = useSlider.getState().slider !== null;
      const taken =
        e.pointerType === "mouse"
          ? "a, button, input, textarea, label, p, h1, h2, h3, li, dl, article, [data-nodrag]"
          : "input, textarea, [data-nodrag]";
      if (!open && target.closest(taken)) return;
      // On the scrollbar
      const scroller = slab.querySelector("[data-scroller]");
      if (!open && scroller && e.clientX > scroller.clientWidth) return;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        y: e.clientY,
        from: 0,
        moved: false,
        lastX: e.clientX,
        lastTime: e.timeStamp,
        speed: 0,
      };
    };

    const onMove = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.moved) {
        const dy = e.clientY - drag.y;
        if (Math.hypot(dx, dy) < 10) return;
        const { slider, setSlider, setOpenedBy } = useSlider.getState();
        // Closed pages go left, open ones come back right
        if (Math.abs(dx) < Math.abs(dy) * 1.3 || (slider === null && dx > 0)) {
          drag = null;
          return;
        }
        cancelAnimationFrame(frame);
        frame = 0;
        const now = new DOMMatrix(getComputedStyle(slab).transform).m41;
        drag.from = -now / reach();
        drag.x = e.clientX;
        drag.moved = dragged = true;
        slab.setPointerCapture(e.pointerId);
        getSelection()?.removeAllRanges();
        slab.style.userSelect = "none";
        slab.style.cursor = "grabbing";
        if (slider === null) {
          setOpenedBy("navigation");
          setSlider("navigation");
        }
        show(drag.from);
        return;
      }

      const time = Math.max(e.timeStamp - drag.lastTime, 1);
      drag.speed += ((e.clientX - drag.lastX) / time - drag.speed) * 0.5;
      drag.lastX = e.clientX;
      drag.lastTime = e.timeStamp;
      const to = drag.from - dx / reach();
      show(to > 1 ? 1 + (to - 1) * 0.25 : Math.max(to, 0));
    };

    const onEnd = (e: PointerEvent) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { moved, speed, lastTime } = drag;
      drag = null;
      if (!moved) return;
      slab.style.userSelect = slab.style.cursor = "";
      // Capped, or a very fast flick throws the page right off screen
      const flick =
        e.timeStamp - lastTime < 80 ? Math.min(Math.max(speed, -3), 3) : 0;
      const open = Math.abs(flick) > 0.35 ? flick < 0 : at > 0.5;
      if (!open) useSlider.getState().setSlider(null);
      spring(open ? 1 : 0, -flick / reach());
    };

    // The click that ends a drag isn't meant for the page
    const onClick = (e: MouseEvent) => {
      if (!dragged || !e.detail) return;
      dragged = false;
      e.preventDefault();
      e.stopPropagation();
    };

    // Closed or opened some other way while still moving: turn around from here
    const unsubscribe = useSlider.subscribe(({ slider }, before) => {
      if (frame && !slider !== !before.slider) spring(slider ? 1 : 0, speed);
    });

    slab.addEventListener("pointerdown", onDown);
    slab.addEventListener("pointermove", onMove);
    slab.addEventListener("pointerup", onEnd);
    slab.addEventListener("pointercancel", onEnd);
    slab.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      slab.removeEventListener("pointerdown", onDown);
      slab.removeEventListener("pointermove", onMove);
      slab.removeEventListener("pointerup", onEnd);
      slab.removeEventListener("pointercancel", onEnd);
      slab.removeEventListener("click", onClick, true);
    };
  }, []);

  return ref;
};

export default usePageThrow;
