"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

declare global {
  interface Window {
    __lenis?: Lenis | null;
  }
}

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    gsap.registerPlugin(ScrollTrigger);
    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    window.__lenis = lenis;

    lenis.on("scroll", ScrollTrigger.update);
    const onTick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      // Hero entrance & background parallax
      const hero = document.getElementById("hero-banner-section");
      if (hero) {
        const textItems = hero.querySelectorAll("[data-hero-item]");
        if (textItems.length) {
          gsap.from(textItems, {
            opacity: 0,
            y: 26,
            duration: 0.85,
            stagger: 0.1,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
        }
        const heroCard = hero.querySelector("[data-hero-card]");
        if (heroCard) {
          gsap.from(heroCard, {
            opacity: 0,
            y: 34,
            scale: 0.96,
            duration: 0.95,
            delay: 0.18,
            ease: "power3.out",
            clearProps: "transform,opacity",
          });
        }
        const heroBg = hero.querySelector("[data-hero-parallax]");
        if (heroBg) {
          gsap.to(heroBg, {
            yPercent: 12,
            ease: "none",
            scrollTrigger: {
              trigger: hero,
              start: "top top",
              end: "bottom top",
              scrub: true,
            },
          });
        }
      }

      // Reveal sections
      document.querySelectorAll("[data-reveal]").forEach((el) => {
        gsap.from(el, {
          opacity: 0,
          y: 24,
          duration: 0.78,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: el,
            start: "top 88%",
            once: true,
          },
        });
      });

      // Staggered card grids
      document.querySelectorAll("[data-reveal-grid]").forEach((grid) => {
        if (!grid.children.length) return;
        gsap.from(grid.children, {
          opacity: 0,
          y: 26,
          duration: 0.75,
          stagger: 0.1,
          ease: "power3.out",
          clearProps: "transform,opacity",
          scrollTrigger: {
            trigger: grid,
            start: "top 86%",
            once: true,
          },
        });
      });

      // Stat counters
      document.querySelectorAll<HTMLElement>("[data-count-to]").forEach((el) => {
        const target = Number(el.dataset.countTo || 0);
        const suffix = el.dataset.countSuffix || "";
        const counter = { val: 0 };
        gsap.to(counter, {
          val: target,
          duration: 1.4,
          ease: "power2.out",
          snap: { val: 1 },
          scrollTrigger: {
            trigger: el,
            start: "top 90%",
            once: true,
          },
          onUpdate: () => {
            el.textContent = `${Math.round(counter.val)}${suffix}`;
          },
        });
      });
    }, rootRef);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      window.removeEventListener("load", onLoad);
      ctx.revert();
      gsap.ticker.remove(onTick);
      lenis.destroy();
      window.__lenis = null;
    };
  }, []);

  return <div ref={rootRef}>{children}</div>;
}

export function scrollToSection(sectionId: string) {
  const header = document.querySelector("header");
  const offset = header ? -(header.offsetHeight - 1) : 0;

  if (sectionId === "home") {
    if (window.__lenis) {
      window.__lenis.scrollTo(0, { duration: 1.1 });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    return;
  }

  const el = document.getElementById(sectionId);
  if (!el) return;
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { offset, duration: 1.1 });
  } else {
    el.scrollIntoView({ behavior: "smooth" });
  }
}
