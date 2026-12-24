import { updateJourney } from "../lib/journey";
import { allowSound } from "../lib/sound";
import { Icon } from "./icons";

/** Her choice is kept for every screen that plays a tone. */
export function SoundButton({ sound }: { sound: boolean }) {
  return (
    <button
      type="button"
      className="round-button"
      aria-label={sound ? "Sound on" : "Sound off"}
      onClick={() => {
        allowSound();
        updateJourney({ sound: !sound });
      }}
    >
      <Icon name={sound ? "soundOn" : "soundOff"} />
    </button>
  );
}
