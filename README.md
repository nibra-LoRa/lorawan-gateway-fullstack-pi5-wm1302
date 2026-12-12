# LoRaWAN Full-Stack Gateway (Raspberry Pi 5 + Seeed WM1302)

> **Work in Progress (December 2026):** This repository is maintained as a lightweight technical companion to the main project website. Configuration files, gallery photos, and reference notes are being organized and updated progressively.

**Italian Content & Main Website:** All full articles, Italian guides, and additional LoRa/LoRaWAN resources are already published on the main website — visit the Italian home / main site here: **https://sites.google.com/view/lora-lorawan/lora-lorawan_1** (Main site: **https://sites.google.com/view/lora-lorawan/home-page**). Instead of duplicating full guides inside this repository, the sections below link directly to the corresponding website pages.

---

## Project Overview

This project implements a self-hosted **LoRaWAN Full-Stack Gateway** and IoT telemetry stack on a **Raspberry Pi 5 (8 GB)** with a **250 GB M.2 NVMe SSD** (over PCIe) and a **Seeed Studio WM1302 (SPI, EU868)** concentrator module.

Rather than acting solely as a thin packet forwarder to a third-party cloud, the Raspberry Pi 5 runs the core LoRaWAN network server, time-series storage, telemetry ingestion, visualization, and remote access components locally using **Docker & Docker Compose**, alongside native/system services (`systemd`), **Tailscale** for secure remote reachability, **LWN-Simulator** for virtual load/pipeline testing, and a real hardware end node (**TTGO T3 v1.6 + BMP280**) for end-to-end validation.

### Data & Control Pipeline

```text
End Node (LoRa Radio, EU868: Real Node / LWN-Simulator)
   │
   ▼
Seeed WM1302 Concentrator + Semtech Packet Forwarder (systemd)
   │  (Semtech UDP :1700)
   ▼
ChirpStack Gateway Bridge ──► Mosquitto MQTT (:1883) ──► ChirpStack v4 Network Server
                                      │
                                      ▼
                                   Telegraf
                                      │
                                      ▼
                                 InfluxDB v2 (:8086)
                                      │
                                      ▼
                                  Grafana (:3000)

[Tailscale Mesh / Remote Access] ──► Secure SSH, Web UIs & Management Access
```

---

## Stack Components & Roles

- **Compute & Storage:** Raspberry Pi 5 (8 GB RAM, Raspberry Pi OS 64-bit) with NVMe SSD via bottom PCIe HAT, official 27W USB-C PD power supply, and Raspberry Pi Active Cooler.
- **LoRaWAN Concentrator & RF:** Seeed Studio WM1302 (SX1302 baseband + dual SX1250 front-end, SPI, EU868) mounted on SenseCAP M1 V1.1 HAT (with RP-SMA female connector), paired with a 6-element wire collinear antenna with phasing coils for the 868 MHz ISM band (v2.1).
- **Packet Forwarding (`systemd`):** Native packet forwarder (`lora_pkt_fwd`) with reset pin handling and `systemd` unit management.
- **Container Runtime (`Docker & Docker Compose`):** Orchestrates the core backend and telemetry stack cleanly and reproducibly.
- **LoRaWAN & Messaging (`ChirpStack v4` + `Mosquitto`):** ChirpStack Gateway Bridge, ChirpStack v4 Network/Application Server, PostgreSQL, Redis, and Eclipse Mosquitto MQTT broker.
- **Telemetry & Visualization (`Telegraf` + `InfluxDB v2` + `Grafana`):** Telegraf subscribes to ChirpStack MQTT topics, writes time-series metrics to InfluxDB v2, and feeds Grafana dashboards.
- **Remote Networking (`Tailscale`):** Enables secure remote access to the gateway over an encrypted mesh network without exposing management ports directly to the public internet.
- **Simulation & Hardware Testing (`LWN-Simulator` + Real Node):** Isolated ARM64 Dockerized **LWN-Simulator** (`UniCT-ARSLab/LWN-Simulator`) for synthetic/virtual node traffic and pipeline stress testing, plus a real **TTGO T3 v1.6 + BMP280** sensor node for over-the-air end-to-end verification.

---

## Website Guide Links (Parts 1, 2 & 3 — Phases 0 to 10)

Full step-by-step documentation is hosted on the website rather than duplicated here. Use the links below to jump directly to each part and phase:

### Part 1: Phases 0–2 — Hardware Selection, OS/SPI Setup & ChirpStack v4 Stack
- **Page Link:** **https://sites.google.com/view/lora-lorawan/lora-lorawan/lorawan-gateway-part-1**
- **Phase 0 — Hardware Analysis & Selection:** Raspberry Pi 5 (8 GB) vs. RAM/storage/power/cooling choices, NVMe SSD vs. microSD reliability, Seeed WM1302 (SX1302 + dual SX1250, EU868) datasheet notes, and RP-SMA female connector awareness.
- **Phase 1 — Hardware Assembly & Packet Forwarder:** Physical assembly, SPI interface enablement, reset pin script, and packet forwarder (`lora_pkt_fwd`) setup and verification.
- **Phase 2 — ChirpStack v4 Docker Stack:** Deploying ChirpStack v4, Gateway Bridge, Mosquitto, PostgreSQL, and Redis via Docker Compose, plus gateway provisioning and initial checks.

### Part 2: Phases 3–7 — Telemetry Pipeline, Resilience, Tailscale & LWN-Simulator
- **Page Link:** **https://sites.google.com/view/lora-lorawan/lora-lorawan/lorawan-gateway-part-2**
- **Phase 3 — InfluxDB v2, Telegraf & Grafana:** Adding time-series storage, MQTT-to-InfluxDB ingestion with Telegraf, payload decoding, and Grafana dashboards.
- **Phase 4 — Boot Resilience & Service Management:** Configuring Docker restart policies (`unless-stopped`) and `systemd` units so services recover automatically after power loss or reboots.
- **Phase 5 — Remote Access with Tailscale:** Setting up Tailscale for secure remote connectivity, diagnostics, and management.
- **Phase 6 — Virtual Testing with LWN-Simulator:** Building and running LWN-Simulator in an isolated ARM64 Docker setup to simulate end-node traffic, test decoders/dashboards, and manage standby/cleanup.
- **Phase 7 — Backup & Maintenance Workflows:** Backing up configurations, volumes, and project files (e.g., SFTP / archive routines).

### Part 3: Phases 8–10 — End-to-End Real Node Validation, Tuning & Field Scaling
- **Page Link:** **https://sites.google.com/view/lora-lorawan/lora-lorawan/lorawan-gateway-part-3**
- **Phase 8 — End-to-End Real Hardware Test:** Over-the-air validation using a real **TTGO T3 v1.6 + BMP280** node, inspecting radio/packet logs, MQTT JSON payloads, and live Grafana telemetry.
- **Phase 9 — RF & Antenna Pairing (6-Element Collinear v2.1):** Pairing the gateway with the 6-element wire collinear antenna with phasing coils for the 868 MHz ISM band (v2.1) on a tripod, connectors/adapters, and placement considerations.
- **Phase 10 — Operational Hardening, Monitoring & Next Steps:** Ongoing health checks, log/metric monitoring, security hygiene (replacing lab defaults), and future expansion ideas.

---

## Repository Structure

```text
lorawan-gateway-fullstack-pi5/
├── README.md
├── LICENSE
├── .gitignore
├── assets/
│   ├── gateway-01.jpg
│   ├── gateway-02.jpg
│   ├── gateway-collinear-01.jpg
│   └── gateway-collinear-02.jpg
└── configs/
    ├── chirpstack-stack/
    │   ├── docker-compose.example.yml
    │   └── telegraf/
    │       └── telegraf.example.conf
    ├── codecs/
    │   └── sim-env-sensor-decoder.js
    ├── lwn-simulator/
    │   ├── Dockerfile
    │   └── docker-compose.yml
    ├── packet-forwarder/
    │   └── global_conf.json
    ├── scripts/
    │   └── reset_lgw.sh
    └── systemd/
        └── lora-pkt-fwd.service
```

- **`.gitignore`:** Root Git ignore file preventing OS/editor artifacts, local logs/temporary files, and local secret/environment overrides from being committed.

---

## Configuration Files (`configs/`) & Live Pi 5 Paths

The files in `configs/` serve as sanitized repository templates corresponding to the live configuration paths on the Raspberry Pi 5:

- **`configs/chirpstack-stack/docker-compose.example.yml`** *(Pi 5: `/chirpstack-docker/docker-compose.yml`)* — Docker Compose template for the ChirpStack v4, Gateway Bridge, Mosquitto, PostgreSQL, Redis, InfluxDB v2, Telegraf, and Grafana stack.
- **`configs/chirpstack-stack/telegraf/telegraf.example.conf`** *(Pi 5: `/chirpstack-docker/configuration/telegraf/telegraf.conf`)* — Telegraf configuration subscribing to ChirpStack MQTT application events and writing metrics to InfluxDB v2.
- **`configs/packet-forwarder/global_conf.json`** *(Pi 5: `/sx1302_hal/packet_forwarder/global_conf.json`)* — Semtech UDP packet forwarder configuration for EU868 with Seeed WM1302 (SPI, SX1302 + dual SX1250) pointing to the local ChirpStack Gateway Bridge (`127.0.0.1:1700`).
- **`configs/scripts/reset_lgw.sh`** *(Pi 5: `/sx1302_hal/packet_forwarder/reset_lgw.sh`)* — GPIO reset and enable helper script (`libgpiod`) for the Seeed WM1302 concentrator on Raspberry Pi 5 (`start` / `stop` / `status`).
- **`configs/systemd/lora-pkt-fwd.service`** *(Pi 5: `/etc/systemd/system/lora-pkt-fwd.service`)* — `systemd` service unit for running and supervising `lora_pkt_fwd` in `/sx1302_hal/packet_forwarder` with pre-start and post-stop GPIO reset hooks.
- **`configs/lwn-simulator/Dockerfile` & `configs/lwn-simulator/docker-compose.yml`** — Isolated ARM64 container build and compose setup for LWN-Simulator connected to the ChirpStack Docker network.
- **`configs/codecs/sim-env-sensor-decoder.js`** — ChirpStack v4 JavaScript uplink payload decoder for LWN-Simulator environmental telemetry (`temperature` and `pressure`).

> **Security & Lab Defaults Notice:** Sample IP addresses, passwords, API tokens, and keys in `.example` files are local lab placeholders. Always replace default credentials, tokens, and network settings with strong secrets before production or exposed use.

---

## Photo Gallery

### Gateway LoRaWAN Full-Stack (Raspberry Pi 5 + Seeed WM1302)

- **Gateway Setup — View 1:**

![Gateway LoRaWAN Full-Stack View 1](assets/gateway-01.jpg)

- **Gateway Setup — View 2:**

![Gateway LoRaWAN Full-Stack View 2](assets/gateway-02.jpg)

### Gateway with 6-Element Wire Collinear Antenna (ISM 868 MHz v2.1) on Tripod

- **Gateway + 6-Element Collinear Antenna (v2.1) on Tripod — View 1:**

![Gateway with 6-Element Collinear Antenna v2.1 on Tripod View 1](assets/gateway-collinear-01.jpg)

- **Gateway + 6-Element Collinear Antenna (v2.1) on Tripod — View 2:**
- 
![Gateway with 6-Element Collinear Antenna v2.1 on Tripod View 2](assets/gateway-collinear-02.jpg)

---

## Antenna Pairing: 6-Element Wire Collinear Antenna with Phasing Coils (ISM 868 MHz v2.1)

For field and test deployments in the **EU / ISM 868 MHz** band, the gateway is paired with a **6-element wire collinear antenna with phasing coils for the 868 MHz ISM band (v2.1)** mounted on a tripod:

- **Design & Band:** Multi-element (6-element) wire collinear geometry with phasing coils tuned for the **868 MHz ISM** band, tested/mounted on a tripod for practical setup and evaluation.
- **RF & Connection Notes:** Keep feedline/adapters properly matched to the **RP-SMA female** connector on the SenseCAP M1 V1.1 HAT, minimize cable loss, and position the tripod/antenna clear of immediate obstructions where possible.
- **Antenna Article & Build Details:** Read the dedicated antenna article and build notes on the website: **https://sites.google.com/view/lora-lorawan/lora-lorawan/coil-phased-collinear-antenna-for-the-868-mhz-band**

---

## Credits & License

- **LoRaWAN Simulator:** [UniCT-ARSLab/LWN-Simulator](https://github.com/UniCT-ARSLab/LWN-Simulator) by ARSLab, University of Catania.
- **License:** Released under the [MIT License](LICENSE).
