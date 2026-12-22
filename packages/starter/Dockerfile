FROM oven/bun:1.5.0 AS builder
WORKDIR /app
COPY . .
RUN bun install --frozen-lockfile && bun run build && bun build dev.ts --target=bun --outfile dist/preview.js

FROM oven/bun:1.5.0
WORKDIR /app
COPY --from=builder /app/dist ./dist
ENV HOST=0.0.0.0 PORT=3000
USER bun
EXPOSE 3000
CMD ["bun", "dist/preview.js", "--preview"]
