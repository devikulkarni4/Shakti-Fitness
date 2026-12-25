const PATHS = {
  close: "M6 6l12 12M18 6L6 18",
  back: "M14.500 5.500L8 12l6.500 6.500",
  soundOn: "M5 10v4h3l4 3.500v-11L8 10zM15.500 9.500a4 4 0 0 1 0 5M18 7a7.500 7.500 0 0 1 0 10",
  soundOff: "M5 10v4h3l4 3.500v-11L8 10zM16 10l4 4M20 10l-4 4",
  pause: "M8.500 6v12M15.500 6v12",
  lock: "M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z",
  home: "M4 11.500L12 4.500l8 7V20h-5.500v-5.500h-5V20H4z",
  explore: "M3 10v4M6.500 7v10M17.500 7v10M21 10v4M6.500 12h11",
  plan: "M5 6h14v14H5zM5 10.500h14M9 3.500V7M15 3.500V7",
  progress: "M4 19.500h16M5 15l4.500-5 4 3L19 6",
  profile: "M12 11.500a3.700 3.700 0 1 0 0-7.400 3.700 3.700 0 0 0 0 7.400M4.500 20c.8-3.700 3.700-5.500 7.500-5.500s6.700 1.800 7.500 5.500",
  download: "M12 4v11M7.500 11l4.500 4.500 4.500-4.500M5 19.500h14",
  play: "M8 5.500v13l10.500-6.500z",
};

/** Decoration only. The button around it carries the words. */
export function Icon({ name }: { name: keyof typeof PATHS }) {
  return (
    <svg
      width={24}
      height={24}
      viewBox="0 0 24 24"
      fill={name === "play" ? "currentColor" : "none"}
      stroke="currentColor"
      strokeWidth={name === "pause" ? 4 : 2.2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  );
}
