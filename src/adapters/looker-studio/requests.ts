import { pause, waiting } from "./wait";

// The editor saves every change, and asks for a chart's data again, with a
// request of its own, and shows nothing while one is on its way. So the
// requests themselves are watched: a step waits for them to finish, and a
// request the server refused is a step that failed, whatever the panel shows.
export type RequestWatch = {
  // Resolves once no request has been on its way for a moment.
  idle(): Promise<void>;
  // The requests that failed since this was last asked, each as its name and
  // status ("updatePage 400").
  takeFailures(): string[];
};

export function watchRequests(): RequestWatch {
  let pending = 0;
  let lastChange = Date.now();
  let failures: string[] = [];
  const { open, send } = XMLHttpRequest.prototype;

  XMLHttpRequest.prototype.open = function (
    this: XMLHttpRequest,
    method: string,
    url: string | URL,
    ...rest: unknown[]
  ) {
    // Only what the editor sends counts as its work: what it fetches (icons,
    // scripts) can be dropped by the browser without anything being wrong.
    if (method.toUpperCase() !== "GET") {
      names.set(this, nameOf(String(url)));
    }
    return (open as (...args: unknown[]) => void).call(
      this,
      method,
      url,
      ...rest,
    );
  };
  XMLHttpRequest.prototype.send = function (
    this: XMLHttpRequest,
    ...args: unknown[]
  ) {
    pending++;
    lastChange = Date.now();
    // The editor drops a save of its own when a newer change replaces it:
    // nothing is lost, the newer save carries both.
    let dropped = false;
    this.addEventListener("abort", () => {
      dropped = true;
    });
    this.addEventListener("loadend", () => {
      pending--;
      lastChange = Date.now();
      const name = names.get(this);
      if (
        name != null &&
        !dropped &&
        (this.status === 0 || this.status >= 400)
      ) {
        failures.push(`${name} ${this.status}`);
      }
    });
    return (send as (...args: unknown[]) => void).apply(this, args);
  };

  return {
    idle: async () => {
      const busy = () => pending > 0 || Date.now() - lastChange < quietTime;
      if (!busy()) {
        return;
      }
      await waiting("the editor's requests to end", async () => {
        const deadline = Date.now() + idleLimit;
        while (Date.now() < deadline && busy()) {
          await pause(50);
        }
      });
    },
    takeFailures: () => {
      const taken = failures;
      failures = [];
      return taken;
    },
  };
}

// The last part of the path names the request: ".../updatePage?..." is
// "updatePage".
function nameOf(url: string): string {
  return (
    url
      .replace(/[?#].*$/, "")
      .split("/")
      .at(-1) ?? url
  );
}

const names = new WeakMap<XMLHttpRequest, string>();

// A request the editor makes in answer to a change starts within this long of
// it, or of the request before it.
const quietTime = 100;

// A chart's data can take long to come. Past this the step goes on, and what
// it reads back tells whether the change took.
const idleLimit = 15000;
