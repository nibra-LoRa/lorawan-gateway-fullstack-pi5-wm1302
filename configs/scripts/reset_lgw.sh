#!/bin/bash
# ============================================================================
# Project:     LoRaWAN Full-Stack Gateway (Raspberry Pi 5 + Seeed WM1302)
# File:        configs/scripts/reset_lgw.sh
# Description: GPIO reset and enable helper script (libgpiod) for the Seeed
#              WM1302 concentrator on Raspberry Pi 5 (start/stop/status)
# Author:      nibra-lora
# Website:     https://sites.google.com/view/lora-lorawan/home-page
# Release:     v1.0 (December 2026)
# License:     MIT
# ============================================================================

CHIP="gpiochip0"
RESET_LINE=17
ENABLE_LINE=18
#ENABLE_LINE=5

case "$1" in
  start)
    echo "Resetting concentrator with 10ms pulse on RESET and ENABLE..."
    # Pulse basso su RESET
    gpioset -c $CHIP -t 10,0 $RESET_LINE=0
    # Pulse alto su RESET
    gpioset -c $CHIP -t 10,0 $RESET_LINE=1
    # Porta ENABLE alto
    gpioset -c $CHIP -t 10,0 $ENABLE_LINE=1
    echo "GPIO $RESET_LINE (RESET) and $ENABLE_LINE (ENABLE) set high."
    ;;
  stop)
    echo "GPIOs released (no daemon process left running)."
    ;;
  status)
    echo "RESET line state:"
    gpioget -c $CHIP $RESET_LINE
    echo "ENABLE line state:"
    gpioget -c $CHIP $ENABLE_LINE
    ;;
  *)
    echo "Usage: $0 {start|stop|status}"
    exit 1
    ;;
esac
