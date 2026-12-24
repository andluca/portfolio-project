import { describe, expect, it } from "vitest";
import { nextAvatar, type Avatar, type AvatarEvent } from "./avatar";

// Issue 006, step 2. Spec §2.3: the avatar is a state machine (idle / walking / arrived), and it
// faces the direction of travel (§3.2).

const idle: Avatar = { mode: "idle", facing: "right" };
const walkingRight: Avatar = { mode: "walking", facing: "right" };
const arrived: Avatar = { mode: "arrived", facing: "right" };
const walkLeft: AvatarEvent = { type: "walk", direction: "left" };
const walkRight: AvatarEvent = { type: "walk", direction: "right" };

describe("nextAvatar", () => {
  it.each([
    { from: idle, event: walkRight, to: walkingRight, why: "starts walking" },
    { from: idle, event: walkLeft, to: { mode: "walking", facing: "left" }, why: "turns to walk back" },
    { from: walkingRight, event: walkLeft, to: { mode: "walking", facing: "left" }, why: "turns around mid-walk" },
    { from: walkingRight, event: { type: "arrive" }, to: arrived, why: "arrives at a stop" },
    { from: arrived, event: walkRight, to: walkingRight, why: "walks on from a stop" },
    { from: arrived, event: { type: "rest" }, to: idle, why: "settles after arriving" },
    { from: walkingRight, event: { type: "halt" }, to: idle, why: "stops between stops" },
  ] satisfies { from: Avatar; event: AvatarEvent; to: Avatar; why: string }[])("$why", ({ from, event, to }) => {
    expect(nextAvatar(from, event)).toEqual(to);
  });

  it("changes nothing on an event that doesn't apply to its mode", () => {
    const ignored: { from: Avatar; event: AvatarEvent }[] = [
      { from: idle, event: { type: "arrive" } },
      { from: idle, event: { type: "rest" } },
      { from: walkingRight, event: { type: "rest" } },
      { from: arrived, event: { type: "arrive" } },
      { from: walkingRight, event: walkRight },
      { from: idle, event: { type: "halt" } },
      { from: arrived, event: { type: "halt" } },
    ];
    for (const { from, event } of ignored) expect(nextAvatar(from, event), `${event.type} while ${from.mode}`).toBe(from);
  });
});
