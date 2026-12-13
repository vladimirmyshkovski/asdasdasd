export type ChannelUsername = { username: string };

/** Admined channels this app has not added yet (compared by username). */
export function notAddedYet<T extends ChannelUsername>(
  admined: readonly T[],
  added: readonly ChannelUsername[],
): T[] {
  const addedUsernames = new Set(added.map((channel) => channel.username));
  return admined.filter((channel) => !addedUsernames.has(channel.username));
}

/** Values behind `prefix` keys; unchecked boxes are simply absent from FormData. */
export function picked(formData: FormData, prefix: string): string[] {
  return [...formData.entries()]
    .filter(([key, value]) => key.startsWith(prefix) && Boolean(value))
    .map(([key]) => key.slice(prefix.length));
}
