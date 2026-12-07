import type { RouteEntry } from "../data/routes";

// A route is indexable unless explicitly marked otherwise. Admin route
// overrides (stored in SQLite) are applied on top of this at render time.
export function isIndexable(route: RouteEntry): boolean {
  return route.indexable !== false;
}
