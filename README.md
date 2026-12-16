# Orbit downloads

**[Download page](https://shapeshop3d.github.io/orbit-releases/)** · **[Releases](../../releases/latest)**

Orbit is a remote desktop client for Linux, Windows and macOS: RDP (Windows PCs and servers) and VNC.
This repository holds its installers and the download page; the application's source code is attached to
each release as `Orbit-<version>-source.tar.gz`.

| System | File | Notes |
|---|---|---|
| Linux (any distribution) | `Orbit-<version>-x86_64.AppImage` | `chmod +x`, then open it |
| Linux (Flatpak) | `orbit-<version>.flatpak` | `flatpak install orbit-<version>.flatpak` |
| Fedora and other RPM distributions | `orbit-<version>-1.fc45.x86_64.rpm` | `sudo dnf install ./orbit-*.rpm` |
| Windows 10 and 11 (64-bit) | `Orbit-<version>-windows-x64-setup.exe` | per-user installer, no administrator prompt; SmartScreen: **More info → Run anyway** |
| Windows, portable | `Orbit-<version>-windows-x64.zip` | unzip anywhere, run `Orbit.exe` |
| macOS, Apple silicon | `Orbit-<version>-macos-arm64.dmg` | **System Settings → Privacy & Security → Open Anyway** once per version |
| macOS, Intel | `Orbit-<version>-macos-x86_64.dmg` | as above |

The Windows and macOS packages are unsigned, and none of the packages includes Cisco's OpenH264 codec
(the user guide in each release says how to add it). Orbit checks this repository's latest release at
start-up and offers the download when a newer version is out; the check can be turned off in Settings.

Orbit is free software under the GPL-3.0-or-later. © 2026 ShapeShop3D and contributors.
