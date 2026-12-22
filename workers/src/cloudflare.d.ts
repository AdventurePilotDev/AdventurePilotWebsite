// The Workers runtime extends the standard CacheStorage with a
// `default` cache slot; lib.dom.d.ts doesn't declare it. This
// augmentation keeps tsc happy without pulling in
// @cloudflare/workers-types, which would conflict with the DOM lib
// (duplicate Request/Response/etc. identifiers) under this tsconfig.
interface CacheStorage {
  readonly default: Cache;
}
