/** Every page of the site and its path in the default locale. */
export const PAGE_PATHS = { home: "/", quick: "/quick" } as const;
export type PageId = keyof typeof PAGE_PATHS;
