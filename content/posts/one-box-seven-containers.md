+++
date = '2026-11-14T00:24:47-08:00'
draft = true
title = 'One Box, Seven Containers'
author = "Gurpreet"
tags = []
+++

Homelab notes · November 2026

# One Box, Seven Containers

An 8th-gen Intel desktop CPU and two hard drives run our family's DNS, photos, files, movies and TV ad-skipping. Here's what each service does, how we reach it from home and away, and what I'd change next.

From a read-only look at the server · uptime 82 days at time of writing

Hypervisor

Proxmox VE 9.2

CPU

i5-8400 · 6 cores

Memory

32 GB

Fast disk

250 GB SSD

Bulk disk

2 × 4 TB ZFS mirror

Guests

7 LXC · 0 VMs

Load

\~0.2 of 6.0

It's a single desktop tower. Proxmox runs on the SSD, and every service lives in its own lightweight Linux container (LXC), not a full virtual machine. Containers share the host kernel, so seven of them fit in about 10 GB of real memory, and the CPU sits at a load average of 0.2 most of the day.

Storage is split by job. The SSD holds container system disks, databases and anything that's read often. The two 4 TB drives form a ZFS mirror for the stuff we can't lose: the photo library, Nextcloud files and local backups. Each drive has a full copy, ZFS checksums every block, and a monthly scrub reads the whole pool. The last scrub took 1 h 15 min and found zero errors.

The Intel UHD 630 graphics chip is passed into two containers. Jellyfin uses it to transcode video, and Immich uses it to run its face and object recognition models. So the CPU stays quiet even when someone is streaming a film while the phone backs up a weekend of photos.

| CT | Container | What it does | CPU · RAM | Lives on | State |
| --- | --- | --- | --- | --- | --- |
| 102 | adguard | Whole-house ad blocking, private DNS resolver, Tailscale exit node and subnet router, Tor Snowflake proxy | 1c · 1 GB | SSD | running |
| 103 | nextcloud | Family files and notes | 2c · 512 MB | ZFS mirror | running |
| 106 | pirateflix | Jellyfin, Seerr, Sonarr, Radarr, Prowlarr, Decypharr, Caddy | 4c · 6 GB · iGPU | SSD | running |
| 107 | immich | Photo and video library with on-device machine learning | 4c · 8 GB · iGPU | SSD + 3 TB photo volume on ZFS | running |
| 109 | deshittify-youtube | iSponsorBlockTV for the living-room TV | 1c · 1 GB | SSD | running |
| 101 | tailscale | Old standalone subnet router; the DNS container does this job now | 1c · 128 MB | SSD | stopped |
| 105 | utils | Spare toolbox container | 2c · 2 GB | SSD | stopped |

The rack in software. Boot order is set on purpose: DNS first, then Tailscale, Nextcloud, media and finally Immich, so nothing starts before name resolution is up.

Access patterns

## Who can reach what, and from where

Away from home, every family device signs in to **Tailscale**, a WireGuard-based private network. That gives each service a stable HTTPS address with a real certificate, and the address is the same on the couch or in a hotel. The one deliberate public entry point is Immich's share links, which go out through a Cloudflare Tunnel that only allows share pages.

| Service | At homehouse Wi-Fi | AwayTailscale | Public internetno account |
| --- | --- | --- | --- |
| Ad blocking & DNS | automatic Every device that uses the house resolver gets filtered DNS. | automatic The AdGuard container is the resolver for the whole tailnet, so phones on mobile data are filtered too. | Not exposed |
| Exit node | Not needed | opt-in Send all traffic home over WireGuard when on café or hotel Wi-Fi. | Not exposed |
| Home network & admin | LAN Proxmox, AdGuard and Glances dashboards on the local network. | subnet route The DNS container advertises the home subnet, so the Proxmox host is reachable without running Tailscale itself. | Not exposed |
| Immich photos | Tailscale HTTPS Same address as away. The server port is bound to localhost, so there's no plain LAN path. | Tailscale HTTPS Mobile app backs up over the tailnet through `tailscale serve`. | share links only A Cloudflare Tunnel with a path allowlist: share pages and the assets they load. Everything else returns 404. |
| Nextcloud | Tailscale HTTPS One address everywhere. | Tailscale HTTPS Tailnet only, via `tailscale serve`. | Not exposed |
| Jellyfin, requests, books | LAN or Tailscale TV apps can stream directly on the LAN. | Caddy on tailnet One hostname: `/` is the player, `/request` is Seerr, `/books` is an OPDS feed for e-reader apps. | Not exposed |
| TV ad skipping | automatic Paired with the living-room TV's YouTube app. Nobody touches it. | Not applicable | Outbound only |

The services

## What each container does

### DNS that works for us

CT 102 · AdGuard Home + Unbound

Every lookup in the house, and on every tailnet device, goes through AdGuard Home first. It runs 17 filter lists, including the HaGeZi and AdGuard sets, so ads, trackers and telemetry die at the DNS layer. That covers the smart TV, game consoles and tablets, where you can't install a browser blocker.

What gets through goes to Unbound, which resolves names itself from the root servers down instead of forwarding to Google or Cloudflare. No single DNS company sees our browsing history. Unbound validates DNSSEC, sends each server only the part of the name it needs (QNAME minimisation), prefetches popular records, and serves slightly stale answers if an upstream server is slow.

Per device

Stricter profiles for some devices (Safe Search on, whole categories of apps blocked) and relaxed allowlists for work laptops.

Also here

Tailscale exit node and home subnet router. A Tor Snowflake proxy donates spare bandwidth so people in censored countries can reach Tor.

Why one box

DNS, the exit node and the subnet route all live together, so "away from home" means one dependency, not three.

### Photos that stay home

CT 107 · Immich v3.1

Immich replaces Google Photos. Phones upload over Tailscale in the background. Face recognition, "search for beach at sunset" and duplicate detection run on the server's own iGPU through Intel's OpenVINO build of the ML container. Photos don't leave the house to be labelled.

The library sits on a 3 TB volume carved from the ZFS mirror, about 419 GB so far. Postgres with vector search and Valkey (a Redis fork) run next to it on the SSD. Immich Power Tools adds bulk clean-up for things the main app doesn't do well, like merging people and fixing dates.

Sharing

The best detail in the setup. Cloudflared exposes a narrow allowlist of URL patterns: share pages, the asset and album endpoints they call, and static files. Relatives open a link in any browser. The login page, the admin UI and the rest of the API answer 404 from the public side.

Ports

Immich and Power Tools listen on localhost only. The only ways in are the tailnet and the tunnel.

### Movies, shows and books

CT 106 · "Pirateflix"

Jellyfin is the family's streaming app on the TV, phones and laptops. Anyone can ask for a title in Seerr. Sonarr (shows), Radarr (films) and Prowlarr (indexers) find it. Decypharr mounts a debrid provider's cloud library over FUSE, so titles stream from that cache instead of filling local disks, which is why this container gets by on 60 GB.

Jellyfin transcodes with VAAPI on the UHD 630 when a device can't play the original. The Bookshelf and OPDS plugins turn it into an e-book library that reader apps subscribe to, and Open Subtitles fills in missing subtitles.

Front door

Caddy holds the tailnet hostname, gets its certificate from Tailscale, and routes by path to the player, the request page and the book feed.

Self-healing

A watchdog service remounts the FUSE library if it drops, so a hiccup at the provider doesn't need someone to SSH in.

### Files and notes

CT 103 · Nextcloud 33

A small Nextcloud for the family's documents and shared notes, on Apache with MariaDB and Redis bound to localhost. User data is a ZFS dataset with a 200 GB quota, so it gets the same 15-minute snapshots as everything else on the mirror. Background jobs run from cron every five minutes, and access is tailnet-only through `tailscale serve`.

### YouTube on the TV, minus the reads

CT 109 · iSponsorBlockTV

iSponsorBlockTV pairs with the TV's YouTube app the way a phone remote does. It watches what's playing and, using the crowd-sourced SponsorBlock database, skips sponsor reads, self-promotion, off-topic music and "like and subscribe" segments. It also mutes and skips ads, with autoplay left on. It needs one CPU core and almost no memory.

Operations

## Keeping it boring

Most homelabs fail quietly. This one is set up to fail loudly, then recover from a snapshot.

| When | What | Kept |
| --- | --- | --- |
| every 15 min | ZFS snapshots of every dataset on the mirror (frequent, hourly, daily, weekly, monthly tiers, about 675 snapshots in total) | rolling |
| daily 00:00 | Container backups of Nextcloud and Immich (the photo volume itself is excluded) | 2 daily, 1 weekly |
| daily 00:30 | Container backups of the DNS and Tailscale containers | 7 daily, 4 weekly, 3 monthly |
| Sun 05:00 | Media container, stopped first, because snapshot mode deadlocks on the FUSE mount | 1 |
| Sun 23:00 | Proxmox host config archive to a cloud drive, with a monitoring heartbeat on success or failure | 14 days |
| monthly | ZFS scrub and TRIM | n/a |

Monitoring lives on a different machine, so it can still report if this one dies. Uptime Kuma takes push heartbeats every minute: CPU package temperature (alarm at 80 °C), SSD and drive temperatures, SMART health for every disk, ZFS pool state and memory. One drive carries a known count of 90 remapped sectors; the check records that as a baseline and alarms only if it grows. Glances gives a live view when something looks off, and the Proxmox firewall is on.

Why bother

## What it changes at home

### Fewer ads everywhere

The smart TV, tablets and phones get the same blocking as a laptop with an extension, at home and on mobile data.

### Photos without the subscription

Phones back up on their own. Search finds "dog in snow" or a person's face, and nothing is scanned by an ad company to do it.

### Sharing with family who don't do tech

Relatives get a link that opens in any browser. No account, no app, and the rest of the server stays invisible.

### One place to watch and read

Ask for a show in Seerr and it shows up in Jellyfin on every screen. E-books come from the same server.

### YouTube without the sponsor reads

The living-room TV skips sponsor segments and ads by itself. Nobody grabs the remote.

### Same addresses, home or away

Tailscale means every app uses one URL. Nobody has to remember whether they're on the home Wi-Fi.

Backlog

## What I'd change next

Put together from the same look at the box. The housekeeping items come first because two of them are about not losing data. The privacy and power items after them are where the setup can still improve.

### Housekeeping first

Small fixes that protect what's already here.

### Get the photos off-site

The photo volume and Nextcloud data live only on the mirror, and the local backups sit on that same pool. Snapshots undo mistakes but can't survive a fire, theft or a power surge that kills both drives. Add a copy that's encrypted before it leaves the house: restic or Kopia to an S3-compatible bucket, or to a relative's machine over Tailscale.

data safetyan evening

### Encrypt the weekly config archive

The host config tarball goes to the cloud drive as plain files, and it includes system credentials. Put an rclone `crypt` remote in front of the existing Drive remote and change one line in the backup script. The provider then only ever stores ciphertext.

```
rclone config   # new remote "gcrypt", type crypt, remote = gdrive:ProxmoxBackups
REMOTE="gcrypt:Configs"
```

privacy20 min

### Pick one snapshot tool

Sanoid is installed, but its config targets a pool named `tank`. The pool is called `primary`, so Sanoid has never taken a snapshot, and zfs-auto-snapshot does all the work. Remove Sanoid, or fix the name and drop zfs-auto-snapshot. Either way, one tool owns retention.

10 min

### Keep a spare drive on the shelf

One mirror drive has 90 remapped sectors. Monitoring will flag growth, but a mirror has no slack once a drive fails. A spare 4 TB drive turns a failure into a same-day resilver instead of a week running on one disk.

data safetyone purchase

### Give DNS a second home

Every tailnet device uses this one container for DNS. If the server reboots, phones away from home lose name resolution. Run a second AdGuard + Unbound on the monitoring machine, keep it in step with adguardhome-sync, and list both as tailnet resolvers.

an evening

### Trim the overlapping blocklists, lock Glances

HaGeZi Ultimate already contains Pro++, Pro and Normal, so keeping only Ultimate blocks the same domains with less memory and faster updates. Glances serves its web UI on every interface with no password; bind it to localhost or add `--password`.

10 min

### More privacy

Close the remaining leaks and bring a few more cloud services home.

### Close the DNS bypass

Some TVs, streaming sticks and apps ignore the house resolver and use hard-coded DNS or DNS-over-HTTPS. On the router, redirect outbound port 53 to AdGuard and block port 853. In AdGuard, add HaGeZi's encrypted-DNS-servers list for client devices so browsers fall back to the house resolver.

privacy30 min

### Vaultwarden

A Bitwarden-compatible password server for the whole family, tailnet-only like Nextcloud. A shared organization holds the household logins everyone needs, such as streaming and utilities. It needs about 50 MB of RAM in its own container.

new servicean evening

### Paperless-ngx

Scan or photograph tax forms, medical letters and school paperwork into a Nextcloud folder. Paperless OCRs, tags and files them, and the archive becomes searchable without a cloud drive reading it.

new servicea weekend

### Home Assistant

Local control for plugs, lights and the thermostat. Once a device works locally, block it from the internet at the router. It's also the natural home for the energy plug in the power section.

new servicea weekend

### SearXNG

A private metasearch engine on the tailnet, set as the default search in the family's browsers. Queries get spread over several engines and aren't tied to an account.

new servicean hour

### Less power

The CPU is told never to rest. Fixing that is the cheapest win.

### Measure first

Without a baseline, none of the changes below can be judged. Put the server on a smart plug with local energy metering, read it in Home Assistant or push the watts to Uptime Kuma, and note idle draw before touching anything.

one purchase

### Let the CPU idle

The frequency governor and the energy hint are both pinned to `performance`. On this CPU, `powersave` still jumps to full speed under load but drops at idle. Persist it with a small systemd unit.

```
echo powersave | tee /sys/devices/system/cpu/cpu*/cpufreq/scaling_governor
echo balance_power | tee /sys/devices/system/cpu/cpu*/cpufreq/energy_performance_preference
```

biggest idle win10 min

### Turn on PCIe and SATA power saving

The PCIe link power policy (ASPM) is on `default`. Add `pcie_aspm.policy=powersupersave` to the kernel command line, and set SATA links to `med_power_with_dipm` with a udev rule. Then the chipset can reach deeper idle states. Check the Intel network card still behaves, and run `powertop` to see how much time the CPU spends in its deepest idle states.

power30 min + reboot

### Switch off what nobody uses

The NFS server exports two nearly empty datasets left over from an older layout, and no client is connected. The memory-deduplication tuner (`ksmtuned`) only matters for VMs, and there are none. Disabling them means fewer wakeups and fewer listening ports.

```
systemctl disable --now nfs-server rpcbind.socket rpcbind ksmtuned
```

power + security10 min

### Let the drives sleep (maybe)

The two hard drives never spin down. Nextcloud's system disk, with its database and logs, lives on the mirror, and snapshots write to it every 15 minutes. Move that disk to the SSD and drop the 15-minute tier on quiet datasets, then the drives can sleep overnight. The cost is a few seconds of spin-up when someone scrolls old photos, plus extra start-stop wear. Only do it if the plug says it's worth it.

poweran evening

Written from a read-only survey of the server on 14 November 2026. Hostnames, addresses, domains, ports, device names and credentials are left out on purpose.