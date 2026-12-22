import { HorizonCanvas } from "./HorizonCanvas";
import { walkBuildings } from "./walk-buildings";

/**
 * The walk's section (spec §3.2): the horizon world at walk height. Issue 007 pins it and makes it
 * walk; 008 adds the dialog, the HUD and the HTML stop list.
 */
export function Horizon() {
  return (
    <section id="horizon" className="relative h-svh bg-ink">
      <div className="absolute inset-0">
        <HorizonCanvas buildings={walkBuildings} />
      </div>
    </section>
  );
}
