export type Facing = "left" | "right";
export type AvatarMode = "idle" | "walking" | "arrived";
export type Avatar = { mode: AvatarMode; facing: Facing };

export type AvatarEvent =
  /** Starts or keeps walking, facing the way it goes. */
  | { type: "walk"; direction: Facing }
  /** Reached a stop. */
  | { type: "arrive" }
  /** Stopped walking somewhere between stops. */
  | { type: "halt" }
  /** Settles after arriving. */
  | { type: "rest" };

/**
 * The avatar's state machine (spec §2.3). An event that doesn't apply in the current mode returns
 * the same object, so callers can tell nothing changed.
 */
export function nextAvatar(avatar: Avatar, event: AvatarEvent): Avatar {
  switch (event.type) {
    case "walk":
      return avatar.mode === "walking" && avatar.facing === event.direction ? avatar : { mode: "walking", facing: event.direction };
    case "arrive":
      return avatar.mode === "walking" ? { ...avatar, mode: "arrived" } : avatar;
    case "halt":
      return avatar.mode === "walking" ? { ...avatar, mode: "idle" } : avatar;
    case "rest":
      return avatar.mode === "arrived" ? { ...avatar, mode: "idle" } : avatar;
  }
}
