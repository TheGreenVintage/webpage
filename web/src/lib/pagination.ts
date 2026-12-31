// Returns undefined for anything that is not a page number, like "0" or "abc".
export function parsePage(param?: string | string[]): number | undefined {
  if (param === undefined) return 1;
  if (typeof param !== "string" || !/^[1-9]\d*$/.test(param)) return undefined;

  return +param;
}
