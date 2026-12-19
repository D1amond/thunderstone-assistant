import type { NextConfig } from "next";

// GitHub Pages can serve the site at the domain root (empty path) or under a repository.
const basePath = process.env.PAGES_BASE_PATH;
const nextConfig: NextConfig = {
    reactCompiler: true,
    ...(basePath === undefined
        ? { cacheComponents: true, partialPrefetching: true }
        : {
            output: "export",
            basePath,
            trailingSlash: true,
            images: { unoptimized: true },
        }),
};

export default nextConfig;
