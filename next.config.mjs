import withPWAInit from "@ducanh2912/next-pwa";
import bundleAnalyzer from "@next/bundle-analyzer";

const withPWA = withPWAInit({
  disable: process.env.NODE_ENV === "development",
  dest: "public",
  register: true,
  skipWaiting: true,
  maximumFileSizeToCacheInBytes: 5000000, // Increased to 5MB for vendor chunk
  buildExcludes: [/middleware-manifest.json$/, /\.map$/],
  cacheOnFrontEndNav: true,
  workboxOptions: {
    skipWaiting: true,
    clientsClaim: true,
    runtimeCaching: [
      {
        urlPattern: /^https:\/\/hermes\.pyth\.network/,
        handler: "NetworkFirst",
        options: {
          cacheName: "pyth-api",
          networkTimeoutSeconds: 5,
          expiration: {
            maxEntries: 20,
            maxAgeSeconds: 300,
          },
          cacheableResponse: {
            statuses: [0, 200],
          },
        },
      },
      {
        urlPattern: /^https:\/\/.*\.aptoslabs\.com/,
        handler: "NetworkFirst",
        options: {
          cacheName: "aptos-api",
          networkTimeoutSeconds: 5,
          expiration: {
            maxEntries: 30,
            maxAgeSeconds: 120,
          },
          cacheableResponse: {
            statuses: [0, 200],
          },
        },
      },
      {
        urlPattern: /\.(png|jpg|jpeg|webp|svg|gif|ico|avif)$/,
        handler: "CacheFirst",
        options: {
          cacheName: "images",
          expiration: {
            maxEntries: 60,
            maxAgeSeconds: 2592000,
          },
        },
      },
    ],
  },
});

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: "export",

  compiler: {
    removeConsole:
      process.env.NODE_ENV === "production"
        ? {
            exclude: ["error", "warn"],
          }
        : false,
  },

  productionBrowserSourceMaps: false,
  compress: true,
  poweredByHeader: false,

  images: {
    unoptimized: true,
    deviceSizes: [640, 750, 828, 1080, 1200],
    formats: ["image/avif", "image/webp"],
  },

  experimental: {
    optimizePackageImports: [
      "lucide-react",
      "@radix-ui/react-dialog",
      "@radix-ui/react-dropdown-menu",
      "@radix-ui/react-select",
      "@radix-ui/react-tabs",
      "@aptos-labs/wallet-adapter-react",
    ],
    webpackBuildWorker: true,
  },

  // Reduce bundle size with modularizeImports
  modularizeImports: {
    "lucide-react": {
      transform: "lucide-react/dist/esm/icons/{{kebabCase member}}",
    },
  },

  env: {
    NEXT_PUBLIC_BASE_PATH: process.env.NEXT_PUBLIC_BASE_PATH || "",
    NEXT_PUBLIC_APTOS_NETWORK:
      process.env.NEXT_PUBLIC_APTOS_NETWORK || "testnet",
    NEXT_PUBLIC_PYTH_ENDPOINT:
      process.env.NEXT_PUBLIC_PYTH_ENDPOINT || "https://hermes.pyth.network",
  },

  webpack: (config, { isServer, dev }) => {
    // Aggressive tree shaking
    config.optimization = {
      ...config.optimization,
      usedExports: true,
      sideEffects: true,
      minimize: !dev,
    };

    if (!dev && !isServer) {
      // Advanced chunk splitting strategy
      config.optimization.splitChunks = {
        chunks: "all",
        cacheGroups: {
          default: false,
          vendors: false,

          // Framework chunk (React, React-DOM)
          framework: {
            name: "framework",
            test: /[\\/]node_modules[\\/](react|react-dom|scheduler)[\\/]/,
            priority: 40,
            enforce: true,
            reuseExistingChunk: true,
          },

          // Aptos SDK (usually large)
          aptos: {
            name: "aptos",
            test: /[\\/]node_modules[\\/](@aptos-labs|aptos)[\\/]/,
            priority: 35,
            enforce: true,
            reuseExistingChunk: true,
          },

          // Wallet adapters (load separately)
          wallet: {
            name: "wallet",
            test: /[\\/]node_modules[\\/].*wallet.*[\\/]/i,
            priority: 30,
            enforce: true,
            reuseExistingChunk: true,
          },

          // UI libraries
          ui: {
            name: "ui",
            test: /[\\/]node_modules[\\/](@radix-ui|lucide-react)[\\/]/,
            priority: 25,
            enforce: true,
            reuseExistingChunk: true,
          },

          // Commons chunk for shared code
          commons: {
            name: "commons",
            minChunks: 2,
            priority: 20,
            reuseExistingChunk: true,
          },

          // Remaining vendor code
          lib: {
            name: "lib",
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
            reuseExistingChunk: true,
          },
        },
      };

      // Additional optimizations
      config.resolve.alias = {
        ...config.resolve.alias,
        // Use smaller lodash-es if you're using lodash
        lodash: "lodash-es",
      };
    }

    return config;
  },
};

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === "true",
});

export default withBundleAnalyzer(withPWA(nextConfig));
