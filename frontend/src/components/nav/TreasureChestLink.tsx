import { AMIPI_TREASURE_CHEST } from "@/lib/amipi";
import styles from "./TreasureChestLink.module.css";

/**
 * The Treasure Chest button: a plain link to the Amipi library
 * (library.amipi.com) in a new tab, so it works with the keyboard and with
 * middle-click, with a NEW tag that shimmers to draw the eye.
 *
 * An outline in the brand red rather than a filled red pill: Login, a few
 * icons to its right, is already a filled red pill, and two of them side by
 * side read as two equal calls to action. The outline keeps Login the
 * strongest thing in the bar and this the next.
 *
 * `bar` is the header's version. From 1280px it carries the full label; from
 * 1024 to 1279px, where the bar has no room for it, it is a chest icon with
 * the same tag, named for screen readers and in its tooltip. `menu` is the
 * first item of the mobile menu, on its dark ground.
 */
export function TreasureChestLink({ place }: { place: "bar" | "menu" }) {
  const label = "Treasure Chest";
  if (place === "menu") {
    return (
      <a
        href={AMIPI_TREASURE_CHEST}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`${label}, new (opens in a new tab)`}
        className={`${styles.link} inline-flex h-10 items-center gap-2 rounded-full border border-crimson-500 px-5 text-[12px] font-bold tracking-[0.06em] whitespace-nowrap text-white hover:bg-crimson-500/15`}
      >
        <ChestIcon className="h-4 w-4 text-crimson-500" />
        {label}
        <span aria-hidden className={`${styles.tag} ${styles.tagOnDark} uppercase`}>
          New
        </span>
      </a>
    );
  }
  return (
    <a
      href={AMIPI_TREASURE_CHEST}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`${label}, new (opens in a new tab)`}
      title={label}
      className={`${styles.link} inline-flex h-9 shrink-0 items-center justify-center rounded-full border-[1.5px] border-crimson-500 text-crimson-500 hover:bg-crimson-500/8 w-10 xl:w-auto xl:px-4`}
    >
      <ChestIcon className="h-[18px] w-[18px] xl:hidden" />
      <span className="hidden text-[12px] font-bold tracking-[0.04em] whitespace-nowrap xl:inline">
        {label}
      </span>
      <span aria-hidden className={`${styles.tag} uppercase`}>
        New
      </span>
    </a>
  );
}

/** A small treasure chest in the same 24px, 2px-stroke style as the lucide
 *  icons beside it (lucide has no chest). */
function ChestIcon({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M4 11V9a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2" />
      <rect x="3" y="11" width="18" height="9" rx="2" />
      <path d="M10.5 11v3.5h3V11" />
    </svg>
  );
}
