import { useEffect } from "react";

const REVEAL_SELECTOR = "[data-reveal]";
const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";
const MOBILE_QUERY = "(max-width: 639px)";

const ScrollReveal = () => {
  useEffect(() => {
    const root = document.documentElement;
    const reducedMotion = window.matchMedia(REDUCED_MOTION_QUERY);
    const revealImmediately = () => {
      document.querySelectorAll(REVEAL_SELECTOR).forEach((element) => {
        element.classList.add("is-revealed");
      });
    };

    if (reducedMotion.matches || !("IntersectionObserver" in window)) {
      revealImmediately();
      return;
    }

    const isMobile = window.matchMedia(MOBILE_QUERY);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;

          entry.target.classList.add("is-revealed");
          observer.unobserve(entry.target);
        });
      },
      {
        rootMargin: "0px 0px -8% 0px",
        threshold: 0.05,
      },
    );

    const setAdaptiveDirections = (element: HTMLElement) => {
      if (element.getAttribute("data-reveal") !== "adaptive") return;

      const parent = element.parentElement;
      if (!parent) return;

      const rows: { top: number; elements: HTMLElement[] }[] = [];
      parent
        .querySelectorAll<HTMLElement>(":scope > [data-reveal='adaptive']")
        .forEach((sibling) => {
          const top = sibling.getBoundingClientRect().top;
          let row = rows.find((candidate) => Math.abs(candidate.top - top) < 2);

          if (!row) {
            row = { top, elements: [] };
            rows.push(row);
          }

          row.elements.push(sibling);
        });

      rows.forEach(({ elements }) => {
        elements.sort(
          (left, right) =>
            left.getBoundingClientRect().left -
            right.getBoundingClientRect().left,
        );

        elements.forEach((sibling, index) => {
          let x = "0px";
          let y = "24px";

          if (elements.length === 1 || index === 0) {
            x = "-30px";
            y = "0px";
          } else if (elements.length === 2 || index === elements.length - 1) {
            x = "30px";
            y = "0px";
          }

          sibling.style.setProperty("--reveal-x", x);
          sibling.style.setProperty("--reveal-y", y);
        });
      });
    };

    const prepareElement = (element: Element) => {
      if (!(element instanceof HTMLElement)) return;

      const delay = Number(element.getAttribute("data-reveal-delay")) || 0;
      const duration = Number(element.getAttribute("data-reveal-duration")) || 600;
      const maxDelay = isMobile.matches ? 180 : 300;

      element.style.setProperty(
        "--reveal-delay",
        `${Math.min(Math.max(delay, 0), maxDelay)}ms`,
      );
      element.style.setProperty(
        "--reveal-duration",
        `${Math.min(Math.max(duration, 300), 1200)}ms`,
      );
      setAdaptiveDirections(element);

      if (!element.classList.contains("is-revealed")) {
        observer.observe(element);
      }
    };

    const scan = (node: Node) => {
      if (!(node instanceof Element)) return;
      if (node.matches(REVEAL_SELECTOR)) prepareElement(node);
      node.querySelectorAll(REVEAL_SELECTOR).forEach(prepareElement);
    };

    const handleResize = () => {
      document
        .querySelectorAll<HTMLElement>(
          '[data-reveal="adaptive"]:not(.is-revealed)',
        )
        .forEach(setAdaptiveDirections);
    };

    scan(document.body);
    root.classList.add("reveal-ready");
    window.addEventListener("resize", handleResize);

    const mutations = new MutationObserver((records) => {
      records.forEach((record) => {
        if (record.type === "attributes" && record.target instanceof Element) {
          if (record.target.matches(REVEAL_SELECTOR)) {
            prepareElement(record.target);
          } else {
            observer.unobserve(record.target);
          }
          return;
        }

        record.addedNodes.forEach(scan);
      });
    });

    mutations.observe(document.body, {
      attributes: true,
      attributeFilter: ["data-reveal", "data-reveal-delay", "data-reveal-duration"],
      childList: true,
      subtree: true,
    });

    const handleMotionPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        revealImmediately();
        observer.disconnect();
        root.classList.remove("reveal-ready");
      }
    };

    reducedMotion.addEventListener("change", handleMotionPreferenceChange);

    return () => {
      mutations.disconnect();
      observer.disconnect();
      window.removeEventListener("resize", handleResize);
      reducedMotion.removeEventListener("change", handleMotionPreferenceChange);
      root.classList.remove("reveal-ready");
    };
  }, []);

  return null;
};

export default ScrollReveal;
