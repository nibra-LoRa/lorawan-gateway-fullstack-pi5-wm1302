/**
 * ============================================================================
 * Project:     LoRaWAN Full-Stack Gateway (Raspberry Pi 5 + Seeed WM1302)
 * File:        configs/codecs/sim-env-sensor-decoder.js
 * Description: ChirpStack v4 Uplink Payload Codec for LWN-Simulator
 *              environmental telemetry (8 ASCII hex chars: temp & pressure)
 * Author:      nibra-lora
 * Website:     https://sites.google.com/view/lora-lorawan/home-page
 * Release:     v1.0 (December 2026)
 * License:     MIT
 * ============================================================================
 *
 * Expected payload: 8 ASCII hexadecimal characters (e.g., "08662794"):
 * - Characters 0..3 (4 hex chars): signed temperature * 100 (°C, int16 two's complement)
 * - Characters 4..7 (4 hex chars): pressure * 10 (hPa, uint16)
 *
 * @param {object} input - ChirpStack codec input object containing `bytes`.
 * @returns {object} Decoded `data` (`temperature`, `pressure`) or `errors`.
 */
function decodeUplink(input) {
  const bytes = input.bytes;

  if (!bytes || bytes.length < 8) {
    return {
      errors: ["Payload too short: expected 8 ASCII hexadecimal characters"]
    };
  }

  const text = String.fromCharCode(...bytes).trim();
  const tempHex = text.substring(0, 4);
  const pressHex = text.substring(4, 8);

  let rawTemp = parseInt(tempHex, 16);
  const rawPress = parseInt(pressHex, 16);

  if (Number.isNaN(rawTemp) || Number.isNaN(rawPress)) {
    return {
      errors: ["Invalid hexadecimal format in payload: " + text]
    };
  }

  // Convert unsigned 16-bit value to signed int16 for negative temperatures (°C)
  if (rawTemp > 0x7fff) {
    rawTemp -= 0x10000;
  }

  return {
    data: {
      temperature: Number((rawTemp / 100).toFixed(2)),
      pressure: Number((rawPress / 10).toFixed(1))
    }
  };
}
