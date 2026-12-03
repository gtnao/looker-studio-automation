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

// The browser stops drawing a tab that is not on screen, and the editor then
// neither lays out its canvas nor redraws its charts: a step would act on a
// page that is not there. So the steps hold until the tab is shown again.
export async function onScreen(): Promise<void> {
  if (document.visibilityState === "visible") {
    return;
  }
  console.warn("Waiting for the editor's tab to be shown again");
  await new Promise<void>((resolve) => {
    const shown = () => {
      if (document.visibilityState === "visible") {
        document.removeEventListener("visibilitychange", shown);
        resolve();
      }
    };
    document.addEventListener("visibilitychange", shown);
  });
}
