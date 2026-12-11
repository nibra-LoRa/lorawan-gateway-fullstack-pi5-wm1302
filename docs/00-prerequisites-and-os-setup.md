# PHASE 0: Hardware Analysis and Selection ("Full-Stack") — Pi 5 and WM1302 Spec Sheets

- **SBC (Single-Board Computer):** Raspberry Pi 5 with 8GB RAM (an ideal, balanced choice to run the OS, databases, and servers in containers safely without waste).
- **Storage:** 250GB Netac M.2 NVMe SSD mounted on a bottom PCIe HAT (leaving the GPIO pins free for the LoRa module), avoiding the SD card due to continuous database writes.
- **Radio Module:** Seeed Studio SenseCAP M1 V1.1 HAT with WM1302 (SPI Version).
- **Power Supply:** Official Raspberry Pi 27W USB-C PD power supply (essential to handle power peaks on the Pi 5 with SSD and active radio).
- **Cooling:** Raspberry Pi Active Cooler.

The pairing of Raspberry Pi 5 and Seeed Studio WM1302 is very capable. The WM1302 is based on the Semtech SX1302 chip (better thermal performance and packet handling compared to older SX1301/SX1308 chips), while the Raspberry Pi 5 provides the ideal power to run the entire server stack locally.

## 1. RAM: 8GB vs 16GB

- **Analysis:** ChirpStack (especially v4, written in Rust) is very efficient. The full stack (Network Server, Application Server, Gateway Bridge, PostgreSQL, Redis, and Mosquitto MQTT) in Docker containers will use around 1.5–2.5 GB of RAM at idle.
- **Why not 4GB:** It would be cutting it close as database caching grows, the network expands, and Grafana/InfluxDB run on the same Pi.
- **Why not 16GB:** It would be wasted, unless you need to run local AI models or video processing.
- **Verdict (8GB):** For a Full-Stack LoRaWAN gateway, 8GB gives a huge safety margin for the next 5–7 years.

## 2. Mass Storage: SD vs SSD (Critical Point)

- **The SD card issue:** In a Full-Stack setup, databases (PostgreSQL) and MQTT brokers continuously write logs and states to disk. A standard SD card would wear out or corrupt within 6–12 months.
- **The RPi 5 solution:** Use the dedicated PCIe port with an M.2 NVMe HAT mounted underneath the Raspberry Pi. This leaves the GPIO pins free on top for the LoRa HAT, creating a compact "sandwich."
- **Capacity:** 128GB or 250GB. 128GB / 250GB SSDs cost little more than 64GB and offer a higher lifespan (TBW — Terabytes Written) thanks to better wear-leveling.
- **Verdict:** A PCIe NVMe SSD is mandatory for reliability. This removes one of the weak points of many Raspberry Pi 5 builds.

## 3. Power and Cooling

- **Power supply:** Using the official 27W USB-C PD power supply is mandatory. A standard 5V/3A power supply would cause brownouts (instability) during radio transmission peaks or disk writes.
- **Active Cooler:** The Pi 5 runs quite hot. The active cooler prevents thermal throttling, avoiding database slowdowns and LoRa packet loss.

## Final Hardware Checklist

- **SBC (Single-Board Computer):** Raspberry Pi 5 with 8GB RAM (ideal, balanced choice to run the OS, databases, and servers in containers without waste).
- **Radio Module:** Seeed Studio SenseCAP M1 V1.1 HAT with WM1302 (SPI Version with Pi HAT).
- **Disk adapter:** PCIe 2230 NVMe base board (leaving GPIO accessible for the LoRa HAT).
- **SSD Disk:** 250GB Netac M.2 NVMe mounted on bottom PCIe HAT (leaves GPIO pins free for the LoRa module); the SD card will not be used due to continuous database writes.
- **Power Supply:** Official Raspberry Pi 27W USB-C PD power supply (essential to handle power peaks on the Pi 5 with SSD and active radio).
- **Cooling:** Active cooler for Raspberry Pi 5.

---

## Datasheet: Seeed Studio WM1302 LoRaWAN Concentrator

### 1. Introduction and Overview

The Seeed Studio WM1302 module is an industrial-grade LoRaWAN concentrator in Mini-PCIe form factor. It is designed for integration into IoT gateways and edge routers, enabling bidirectional communication with hundreds or thousands of sensor nodes over wide geographic distances.

Compared to older modules based on the Semtech SX1301 chip, the new SX1302 architecture offers nearly half the power consumption, better thermal management, and significantly higher radio signal processing capability.

### 2. Hardware Architecture and Chipset

- **Baseband Processor:** Semtech SX1302 (handles multi-channel digital demodulation and LoRa logic).
- **RF Front-End:** 2x Semtech SX1250 chips (radio transceivers for analog/digital signal conversion).
- **Crypto-Processor:** Integrated ATECC608A for secure storage of LoRaWAN cryptographic keys.
- **Host Interface:** Available in SPI version (ideal for Single Board Computers like Raspberry Pi) or USB.

### 3. Key Technical Specifications

| Parameter | Value / Description |
| :--- | :--- |
| Form Factor | Standard Mini-PCIe (52-pin) |
| Operating Frequencies | EU868 (863–870 MHz) / US915 (902–928 MHz) |
| RX Architecture | 8 Physical channels + 16 Parallel digital demodulators (Multi-SF) |
| TX Architecture | 1 Active transmission at a time (Half-Duplex asymmetry) |
| Max TX Power | Up to +26 dBm (EU868 regulatory limit lower depending on band/channel) |
| Max RX Sensitivity | Up to -139 dBm @ SF12 (125 kHz) |
| Power Consumption | TX: ~415 mA \| RX (listening): ~40 mA |
| RF Connector | U.FL / IPEX |

### 4. Technical Deep Dive: How Reception (RX) Works

The real strength of the WM1302 module lies in its advanced simultaneous listening capability:

#### The 3 Pillars of Reception

1. **8 Simultaneous frequency channels:** The module can tune to and monitor 8 different radio frequencies at the same time (e.g., from 868.1 MHz to 868.5 MHz in 125 kHz steps).
2. **Spreading Factor orthogonality:**
   - Spreading Factor (SF) values (from SF7 to SF12) determine signal speed and interference resistance.
   - Two or more sensors transmitting on the exact same frequency but with different SFs do not interfere with each other: to the physics of the LoRa radio signal, they are completely independent ("orthogonal").
3. **16 Parallel digital demodulators (dynamic pool):**
   - The SX1302 does not enforce a rigid channel/SF grid. Inside it has 16 physical modems that act as a dynamic resource pool:
     - 8 standard LoRa demodulators
     - 8 multi-SF/LoRa/FSK demodulators
   - When a radio packet arrives over the air on any of the 8 channels with any SF (from SF7 to SF12), one of the 16 demodulators locks onto the signal on the fly and decodes it.
   - **Result:** The module can decode up to 16 streams/packets in parallel across compatible channels and spreading factors in total within the same millisecond.

### 5. Technical Deep Dive: How Transmission (TX) Works and the Role of the Two SX1250s

While reception is multi-channel and parallel, transmission works with an asymmetric, targeted logic:

#### Why Are There 2 SX1250 Chips?

- **Receive bandwidth:** The two RF chips work in parallel in RX mode to split and cover the entire 8-channel frequency band with no blind spots.
- **TX flexibility:** One of the two SX1250s is used when the gateway needs to transmit a reply packet (downlink).

#### Traffic Asymmetry and Single Transmission (TX)

- **Only one transmission at a time:** In TX, the gateway sends a single packet at a time on a single frequency and with a single SF.
- **Half-Duplex operation:** While sending a TX packet, the listening chain pauses to avoid self-interference (the strong transmitted signal would blind weak incoming signals from distant sensors).
- **Why this choice?** In the LoRaWAN protocol, 95% of traffic is upstream (Uplink: from sensors to gateway). Transmission from gateway to sensor (Downlink) is minimal and synchronized in precise, stable time windows (RX1 / RX2).

### 6. Integrated Architectural Diagram

![Integrated Architectural Diagram](assets/Architectural%20Diagram.jpg)

### 7. WM1302 LoRaWAN Concentrator & SenseCAP M1 V1.1 HAT

- Seeed Studio WM1302 LoRaWAN Concentrator

![Seeed Studio WM1302 LoRaWAN Concentrator](assets/WM1302%20Concentratore%20LoRaWAN.jpg)

- Seeed Studio SenseCAP M1 V1.1 HAT with WM1302 (SPI)

![Seeed Studio SenseCAP M1 V1.1 HAT with WM1302 (SPI)](assets/SenseCAP%20M1%20V1.1$20HAT.jpg)

### 8. Warning: Antenna Connector on the HAT Is RP-SMA Female

On the WM1302 board, the RF connector on the module is a U.FL (micro-coaxial), while the panel-mount connector coming out of the HAT is an **RP-SMA female** (with external threads + solid center pin) and will not accept a standard SMA male whip antenna (internal threads and solid center pin) without an adapter.

To connect a standard 868 MHz whip antenna with an SMA male connector to this RP-SMA female connector, we will need an adapter:
- **RP-SMA male → SMA female** (or a short panel-mount RP-SMA male → SMA female coaxial pigtail cable, so as not to put mechanical stress on the PCB connector).

*Connector comparison diagram:

![Connector comparison diagram](assets/rp-SMA%20connectors.jpg)

---

## Datasheet: Raspberry Pi 5

This setup turns the Raspberry Pi 5 (8 GB) from a simple development board into a true compact, quiet, high-performance desktop Mini PC, removing the classic microSD card bottleneck.

### Configuration Technical Specifications

| Component | Key Specifications | Role in the System |
| :--- | :--- | :--- |
| Raspberry Pi 5 (8 GB) | Quad-core ARM Cortex-A76 CPU @ 2.4 GHz, VideoCore VII GPU, 8 GB LPDDR4X-4267, RP1 I/O chip | Compute core; handles processing, dual 4K video output, and high-speed ports. |
| NVMe Board (M.2 HAT) | PCIe 2.0 x1 interface (upgradable to Gen 3.0 via config), M.2 2230/2242/2280 form factor | Unlocks direct connection between SSD and CPU without going through the USB ports. |
| 250 GB NVMe SSD | NAND flash memory, NVMe interface over PCIe bus | Primary storage for the operating system, applications, and data. |
| Active Cooler | Aluminum heatsink with thermally controlled PWM blower fan | Keeps the CPU below the thermal throttling threshold even under sustained load. |
| Official 27W Power Supply | USB-C Power Delivery (5.1V / 5A), multiple PD profile support | Ensures electrical stability under load peaks and simultaneously powers the board, SSD, and USB ports (up to 1.6A total). |

### Strengths

- **Elimination of the I/O bottleneck:** Booting the operating system from an NVMe SSD instead of a microSD cuts boot times down to a few seconds and makes opening programs, databases, and Docker containers instantaneous.
- **Guaranteed power stability:** The 27W power supply is essential in this build. Older 15W power supplies limited current to the USB ports; with the 27W unit, the system handles both peak NVMe SSD draw and external peripherals without voltage drops.
- **Smart, quiet cooling:** The Active Cooler turns on only when specific thermal thresholds are exceeded (typically above 50 °C), staying completely off and silent at idle or under light loads.
- **Long-term reliability:** NVMe SSDs offer a vastly higher lifespan (TBW) than microSD cards, making the system suitable for continuous log writing or 24/7 database operations.

### Real-World Performance

- **Raw compute:** Moving to the Cortex-A76 architecture delivers 2x–3x higher performance than the Raspberry Pi 4, making multi-tab web browsing, light editing, and code compilation smooth.
- **Disk transfer speeds:**
  - Standard microSD: ~40–90 MB/s sequential read.
  - NVMe over PCIe 2.0 (default): ~400–450 MB/s.
  - NVMe over PCIe 3.0 (enableable via configuration file): ~800–900 MB/s, nearly 10 times faster than an SD card.
- **Multitasking and virtualization:** The 8 GB of high-frequency LPDDR4X RAM allows running dozens of Docker containers, lightweight virtual machines, or small local AI models (e.g., Whisper or quantized LLMs) simultaneously.

### Ideal Use Cases

- **Home Server & Homelab:** Smooth execution of Home Assistant, Pi-hole, media servers (Plex/Jellyfin with light software transcoding), and self-hosted services.
- **Compact Linux Workstation:** Everyday use with Raspberry Pi OS or Ubuntu Desktop on dual 4K@60Hz monitors.
- **Edge computing & development:** Ideal environment for testing CI/CD pipelines, local databases (PostgreSQL, InfluxDB), or computer vision applications without read/write latency.
- **Full-Stack Gateway:** Paired with a LoRaWAN concentrator, the Raspberry Pi 5 does not merely forward packets to an external server (such as The Things Network), but internally handles the entire data acquisition, decoding, historical storage, and visualization chain.

### Connectors, Pinout

- Raspberry Pi 5 connectors:

![Raspberry Pi 5 connectors](assets/PI5%20Connectors.jpg)

- Raspberry Pi 5 Pinout:

![Raspberry Pi 5 Pinout](assets/PI5%20pinout.jpg)
