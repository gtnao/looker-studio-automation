// A usecase with no failure to hand back names none, and its result is then
// only the ok case, which the caller reads without a check.
export type UsecaseResult<
  Failure extends UsecaseFailure = never,
  Value extends object = object,
> = [Failure] extends [never]
  ? { ok: true } & Value
  : ({ ok: true } & Value) | { ok: false; failure: Failure };

type UsecaseFailure = { kind: string };
