import { pause, waiting } from "./wait";

// The editor saves every change, and asks for a chart's data again, with a
// request of its own, and shows nothing while one is on its way. So the
// requests themselves are watched: a step waits for them to finish, and a
// request the server refused is a step that failed, whatever the panel shows.
export type RequestWatch = {
  // Resolves once no request has been on its way for a moment.
  // A limit is given by whoever knows the requests to be many and slow.
  idle(limit?: number): Promise<void>;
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
    urls.set(this, `${method} ${String(url).replace(/[?#].*$/, "")}`);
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
    // The list of connectors is asked for when data is added and can take
    // minutes to come: nothing on the report waits for it.
    if (unrelated.some((name) => urls.get(this)?.endsWith(name))) {
      return (send as (...args: unknown[]) => void).apply(this, args);
    }
    pending++;
    lastChange = Date.now();
    const sent = lastChange;
    inFlight.add(this);
    // The editor drops a save of its own when a newer change replaces it:
    // nothing is lost, the newer save carries both.
    let dropped = false;
    this.addEventListener("abort", () => {
      dropped = true;
    });
    this.addEventListener("loadend", () => {
      pending--;
      lastChange = Date.now();
      inFlight.delete(this);
      const name = names.get(this);
      if (
        name != null &&
        !dropped &&
        (this.status === 0 || this.status >= 400)
      ) {
        failures.push(`${name} ${this.status}`);
        // What the server said of it, for whoever reads the console.
        let said = "";
        try {
          said = String(this.responseText).slice(0, saidLength);
        } catch {
          // The answer is not text.
        }
        console.warn(
          `${name} ${this.status}, ${Date.now() - sent} ms after it was sent: ${said}`,
        );
      }
    });
    return (send as (...args: unknown[]) => void).apply(this, args);
  };

  return {
    idle: async (limit = idleLimit) => {
      const busy = () => pending > 0 || Date.now() - lastChange < quietTime;
      if (!busy()) {
        return;
      }
      await waiting("the editor's requests to end", async () => {
        const deadline = Date.now() + limit;
        while (Date.now() < deadline && busy()) {
          await pause(50);
        }
      });
      if (busy()) {
        // What the step went on without, so that a slow build can be traced
        // to the request that held it.
        const held = [...inFlight].map((request) => urls.get(request) ?? "?");
        const what = `requests it went on without: ${held.join(", ")}`;
        console.warn(`The step went on without the editor's ${what}`);
        await waiting(what, () => Promise.resolve());
      }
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

const urls = new WeakMap<XMLHttpRequest, string>();

// Requests that are no part of a change to the report.
const unrelated = ["getAppsScriptAddonGallery"];

// The requests on their way.
const inFlight = new Set<XMLHttpRequest>();

// A request the editor makes in answer to a change starts within this long of
// it, or of the request before it.
const quietTime = 100;

// A chart's data can take long to come. Past this the step goes on, and what
// it reads back tells whether the change took.
const idleLimit = 15000;
const saidLength = 400;
