# LoRaWAN Full-Stack Gateway (Raspberry Pi 5 + Seeed WM1302)

> **Work in Progress (December 2026):** This repository is actively being organized, translated, and refined. Some configuration examples and step-by-step guides in `docs/` are still being uploaded and reviewed.

A complete, self-hosted LoRaWAN gateway and IoT telemetry stack running on **Raspberry Pi 5** with a **Seeed WM1302** concentrator module. The project covers everything from low-level SPI radio packet forwarding to network management, time-series data storage, real-time dashboards, boot resilience, and virtual/hardware end-to-end validation.

## Architecture & Data Pipeline

The architecture combines native hardware packet forwarding with a containerized data processing pipeline:

```text
End Node (LoRa Radio, EU868)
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
```

- **ChirpStack v4:** Handles LoRaWAN MAC layer, OTAA/ABP device activation, and payload decoding.
- **Mosquitto:** Acts as the central MQTT message broker.
- **Telegraf:** Subscribes to ChirpStack application event topics (`application/+/device/+/event/+`) and writes parsed JSON metrics to InfluxDB.
- **InfluxDB v2:** Time-series database storing historical radio metrics and sensor telemetry.
- **Grafana:** Real-time visualization dashboards queried via Flux.

---

## Hardware & Software Stack

- **SBC:** Raspberry Pi 5 (Raspberry Pi OS 64-bit / Bookworm)
- **LoRaWAN Concentrator:** Seeed WM1302 (SPI version, EU868)
- **Radio HAL & Forwarder:** `sx1302_hal` (`lora_pkt_fwd`) managed via `systemd`
- **Container Engine:** Docker & Docker Compose
- **Core Services:** ChirpStack v4, PostgreSQL, Redis, Eclipse Mosquitto, InfluxDB v2, Telegraf, Grafana
- **Testing & Simulation:** [UniCT-ARSLab/LWN-Simulator](https://github.com/UniCT-ARSLab/LWN-Simulator) (isolated ARM64 Docker build) & real hardware node (TTGO T3 v1.6 + BMP280)

---

## Repository Structure

```text
lorawan-gateway-fullstack-pi5/
├── README.md
├── README.it.md
├── LICENSE
├── .gitignore
├── configs/
│   ├── chirpstack-stack/
│   │   ├── docker-compose.example.yml
│   │   └── telegraf/
│   │       └── telegraf.example.conf
│   ├── lwn-simulator/
│   │   ├── Dockerfile
│   │   └── docker-compose.yml
│   ├── systemd/
│   │   └── lora-pkt-fwd.service
│   └── codecs/
│       └── sim-env-sensor-decoder.js
└── docs/
    ├── 00-prerequisites-and-os-setup.md
    ├── 01-hardware-and-packet-forwarder.md
    ├── 02-chirpstack-docker-setup.md
    ├── 03-influxdb-telegraf-grafana.md
    ├── 04-systemd-resilience.md
    ├── 05-lwn-simulator-testing.md
    ├── 06-end-to-end-real-node-test.md
    └── 07-backup-sftp.md
```

---

## Deployment Roadmap

Follow the step-by-step guides inside the `docs/` directory:

0. **Prerequisites & OS Setup** (`docs/00-prerequisites-and-os-setup.md`)
   System updates, SSH/network setup, SPI interface activation, and base dependencies on Raspberry Pi 5.
1. **Hardware Setup & Packet Forwarder** (`docs/01-hardware-and-packet-forwarder.md`)
   `libgpiod` / `sx1302_hal` compilation, reset pin script, and Semtech UDP forwarder setup.
2. **ChirpStack v4 Docker Stack** (`docs/02-chirpstack-docker-setup.md`)
   Deploying ChirpStack, Gateway Bridge, Mosquitto, PostgreSQL, and Redis via Docker Compose, plus registering the physical gateway.
3. **Historical Storage & Visualization** (`docs/03-influxdb-telegraf-grafana.md`)
   Integrating InfluxDB v2, Telegraf, and Grafana into the Docker stack, configuring Flux queries, and verifying the MQTT-to-Grafana pipeline.
4. **Boot Resilience** (`docs/04-systemd-resilience.md`)
   Configuring Docker restart policies (`unless-stopped`) and `systemd` services so the gateway recovers automatically after power loss or reboots.
5. **Virtual Load & Pipeline Testing with LWN-Simulator** (`docs/05-lwn-simulator-testing.md`)
   Building an isolated ARM64 Docker image for LWN-Simulator, simulating OTAA end nodes with live payload updates, inspecting Grafana time-series graphs, and standby/uninstall procedures.
6. **End-to-End Validation with Real Hardware** (`docs/06-end-to-end-real-node-test.md`)
   Testing the full physical radio chain using a TTGO T3 v1.6 + BMP280 end node, monitoring `journald` radio logs, and filtering MQTT JSON streams with `jq`.
7. **Local SFTP Backup** (`docs/07-backup-sftp.md`)
   Backing up project directories and configurations to a local PC using FileZilla over SFTP.

---

## Security & Lab Defaults Notice

The IP addresses (e.g., `192.168.50.46`), default passwords (e.g., `admin123`), and API tokens (e.g., `lorawan-influx-admin-token-2026`) shown across the guides and `.example` configuration files are **local lab placeholders**. Replace all credentials, tokens, and network bindings with strong secrets before deploying in a production or internet-exposed environment.

## Related Projects & Credits

- **Real End Node Companion Project:** LoRaWAN End Node based on LilyGO TTGO T3 v1.6 + BMP280 (Cayenne LPP / LMIC).
- **LoRaWAN Simulator:** [LWN-Simulator](https://github.com/UniCT-ARSLab/LWN-Simulator) developed by ARSLab, University of Catania.

## License

This project is released under the [MIT License](LICENSE).

```
