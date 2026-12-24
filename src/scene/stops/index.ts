import type { Interior } from "../interior";
import type { StopArt, StopBuilding } from "./building";
import { advolve } from "./advolve";
import { allTax } from "./all-tax";
import { doctorAssistant } from "./doctor-assistant";
import { etec } from "./etec";
import { evidenceone } from "./evidenceone";
import { next } from "./next";
import { projects } from "./projects";
import { symtropy } from "./symtropy";
import { tcc } from "./tcc";
import { unicamp } from "./unicamp";

/**
 * Every stop drawn as its own building, by stop id (issue 010): a design (`defineBuilding`) and,
 * in content, its copy. The rest of the stops use their kind's family until they get one.
 */
export const STOP_BUILDINGS: Readonly<Record<string, StopBuilding>> = { etec, tcc, unicamp, symtropy, advolve, "all-tax": allTax, evidenceone, "doctor-assistant": doctorAssistant, projects, next };

const each = <T,>(pick: (building: StopBuilding) => T) => Object.fromEntries(Object.entries(STOP_BUILDINGS).map(([id, building]) => [id, pick(building)]));

/** How each stop's building is drawn on the walk. */
export const STOP_ART: Readonly<Record<string, StopArt>> = each((building) => building.outside);

/** The room inside each stop's building (spec §3.6), for those with one. */
export const STOP_INTERIORS: Readonly<Record<string, Interior | undefined>> = each((building) => building.interior);
