import type { Interior } from "../interior";
import type { StopArt } from "./art";
import { etecInterior, etecOutside } from "./etec";

/** Stops drawn as their own building, by stop id (issue 010, per stop). The rest use their kind's family. */
export const STOP_ART: Readonly<Record<string, StopArt>> = { etec: etecOutside };

/** The inside of each stop that has a page (spec §3.6), by stop id. */
export const STOP_INTERIORS: Readonly<Record<string, Interior>> = { etec: etecInterior };
