---
title: Nmap cheatsheet
description: Scan profiles I actually use.
---

## Host discovery

```console
$ nmap -sn 10.10.10.0/24
```

## Full port scan, then detail scan

```console
$ nmap -p- --min-rate 2000 -oN scans/all-ports.txt 10.10.10.10
$ nmap -p 22,80,443 -sC -sV -oA scans/detail 10.10.10.10
```

## Useful flags

| Flag | Meaning |
| --- | --- |
| `-sC` | default NSE scripts |
| `-sV` | service and version detection |
| `-Pn` | skip host discovery (host blocks ping) |
| `-sU --top-ports 20` | quick UDP check |
| `-oA name` | save in all formats |
| `--script vuln` | run vulnerability scripts, expect noise |

> [!TIP]
> Save every scan with `-oA`. Future you will want the raw output for the report.
