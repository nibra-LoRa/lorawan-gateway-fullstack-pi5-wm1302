# ============================================================================
# Project:     LoRaWAN Full-Stack Gateway (Raspberry Pi 5 + Seeed WM1302)
# File:        configs/lwn-simulator/Dockerfile
# Description: Multi-stage ARM64 Dockerfile building LWN-Simulator (Go binary
#              with statik assets) on Debian Bookworm slim for Raspberry Pi 5
# Author:      nibra-lora
# Website:     https://sites.google.com/view/lora-lorawan/home-page
# Release:     v1.0 (December 2026)
# License:     MIT
# ============================================================================

FROM golang:1.22-bookworm AS builder

WORKDIR /src
COPY repo/go.mod repo/go.sum ./
RUN go mod download

COPY repo/ .
RUN GOBIN=/usr/local/bin go install github.com/rakyll/statik@latest && \
    cd webserver && statik -f -src=public && \
    cd /src && \
    CGO_ENABLED=0 GOOS=linux GOARCH=arm64 go build -o /out/lwnsimulator cmd/main.go

FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends ca-certificates && rm -rf /var/lib/apt/lists/*

WORKDIR /app
COPY --from=builder /out/lwnsimulator /usr/local/bin/lwnsimulator
COPY repo/config.json /app/config.json
RUN mkdir -p /data/lwnsimulator

EXPOSE 8000 8001
CMD ["lwnsimulator"]
