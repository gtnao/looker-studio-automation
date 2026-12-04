// A pause of a fixed length, counted as a wait of its own.
export function sleep(milliseconds: number): Promise<void> {
  return waiting("a fixed pause", () => pause(milliseconds));
}

// The pause inside a wait that is already counted.
export function pause(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

// Who is told what a step waits for, and for how long it did: the script
// shows it while it runs, so a step that waits is told from one that hangs.
export type WaitObserver = {
  began(what: string): void;
  ended(what: string, milliseconds: number): void;
};

let observer: WaitObserver | null = null;

export function observeWaits(next: WaitObserver | null): void {
  observer = next;
}

export async function waiting<Value>(
  what: string,
  wait: () => Promise<Value>,
): Promise<Value> {
  const started = performance.now();
  observer?.began(what);
  try {
    return await wait();
  } finally {
    observer?.ended(what, performance.now() - started);
  }
}

// The editor redraws and saves on its own schedule, so a step waits for the
// state it needs instead of for a fixed time. Throws when the state never comes.
export async function waitFor<Value>(
  what: string,
  probe: () => Value | null | undefined | false,
  timeoutMilliseconds = 8000,
): Promise<Value> {
  const first = probe();
  if (first != null && first !== false) {
    return first;
  }
  return waiting(what, async () => {
    const deadline = Date.now() + timeoutMilliseconds;
    for (;;) {
      await pause(100);
      const value = probe();
      if (value != null && value !== false) {
        return value;
      }
      if (Date.now() > deadline) {
        throw new Error(`Timed out waiting for ${what}`);
      }
    }
  });
}

// The browser stops drawing a tab that is not on screen, and the editor then
// neither lays out its canvas nor redraws its charts: a step would act on a
// page that is not there. So the steps hold until the tab is shown again.
export async function onScreen(): Promise<void> {
  if (document.visibilityState === "visible") {
    return;
  }
  console.warn("Waiting for the editor's tab to be shown again");
  await waiting("the editor's tab to be shown again", () => shownAgain());
}

function shownAgain(): Promise<void> {
  return new Promise<void>((resolve) => {
    const shown = () => {
      if (document.visibilityState === "visible") {
        document.removeEventListener("visibilitychange", shown);
        resolve();
      }
    };
    document.addEventListener("visibilitychange", shown);
  });
}
