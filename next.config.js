/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: ".",
  },
  async redirects() {
    return [
      {
        source: "/harness",
        destination: "/learn/agents/day-1/what-is-agent-loop",
        permanent: true,
      },
      {
        source: "/mastra",
        destination: "/learn/fundamentals/day-1/what-is-llm",
        permanent: true,
      },
      {
        source: "/learn/fundamentals/day-1/why-streaming",
        destination: "/learn/fundamentals/day-3/why-streaming",
        permanent: true,
      },
      {
        source: "/learn/fundamentals/day-1/stream-text-api",
        destination: "/learn/fundamentals/day-3/stream-text-api",
        permanent: true,
      },
      {
        source: "/learn/fundamentals/day-2/structured-json",
        destination: "/learn/fundamentals/day-4/structured-json",
        permanent: true,
      },
      {
        source: "/learn/fundamentals/day-3/embeddings",
        destination: "/learn/fundamentals/day-5/embeddings",
        permanent: true,
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: "/learn/:track/:day/:topic.md",
        destination: "/learn/:track/:day/:topic/md",
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Link",
            value:
              '</llms.txt>; rel="describedby"; type="text/plain", </.well-known/ai-catalog.json>; rel="alternate"; type="application/json"',
          },
        ],
      },
    ];
  },
};

export default nextConfig;
