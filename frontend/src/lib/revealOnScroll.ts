import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

type Hidden = { y: number; scale: number };

/**
 * The home page's card reveal: each card rises and fades in as it scrolls
 * into view, cards that arrive together staggered left to right.
 *
 * Per card (ScrollTrigger.batch) rather than one trigger per section, and
 * started once the card is a quarter of the way up the screen ("top 75%"),
 * so the reveal plays where the visitor is looking. The old version started
 * the whole section when its top edge crossed 80% of the screen, with the
 * photos still hidden below it, so by the time a visitor scrolled to them the
 * reveal had already finished; on phones the lower rows of a grid played
 * entirely off screen.
 *
 * A card goes back to hidden only once it is fully below the screen again
 * (scrolling back up past it), so it never vanishes while it can be seen, and
 * the reveal plays again on the next way down.
 *
 * Call from inside useGSAP, so the triggers are cleaned up with the section.
 */
export function revealOnScroll(
  cards: ArrayLike<HTMLElement>,
  hidden: Hidden = { y: 48, scale: 0.96 },
  stagger = 0.1,
  duration = 0.9,
) {
  const list = Array.from(cards);
  if (!list.length) return;

  const hide = (els: Element[]) =>
    gsap.set(els, { opacity: 0, ...hidden, overwrite: true });

  hide(list);

  ScrollTrigger.batch(list, {
    start: "top 75%",
    onEnter: (els) =>
      gsap.to(els, {
        opacity: 1,
        y: 0,
        scale: 1,
        duration,
        ease: "power3.out",
        stagger,
        overwrite: true,
      }),
  });

  ScrollTrigger.batch(list, {
    start: "top bottom",
    onLeaveBack: hide,
  });
}
