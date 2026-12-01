export function sleep(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// The editor redraws and saves on its own schedule, so a step waits for the
// state it needs instead of for a fixed time. Throws when the state never comes.
export async function waitFor<Value>(
  what: string,
  probe: () => Value | null | undefined | false,
  timeoutMilliseconds = 8000,
): Promise<Value> {
  const deadline = Date.now() + timeoutMilliseconds;
  for (;;) {
    const value = probe();
    if (value != null && value !== false) {
      return value;
    }
    if (Date.now() > deadline) {
      throw new Error(`Timed out waiting for ${what}`);
    }
    await sleep(100);
  }
}
