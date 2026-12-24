import { updateJourney } from "../lib/journey";
import { allowSound } from "../lib/sound";

/** Her choice is kept for every screen that plays a tone. */
export function SoundButton({ sound }: { sound: boolean }) {
  return (
    <button
      type="button"
      className="quiet"
      onClick={() => {
        allowSound();
        updateJourney({ sound: !sound });
      }}
    >
      Sound {sound ? "on" : "off"}
    </button>
  );
}
