---
description: Turning a low privilege shell on a linux host into root.
---

# Linux privilege escalation

Privilege escalation is the process of abusing misconfigurations, known vulnerabilities and unintended behaviour to gain higher privileges on a target host. The end goal is the highest level of access on the machine.

## External resources

- [HackTricks - Linux privilege escalation](https://book.hacktricks.wiki/en/linux-hardening/privilege-escalation/index.html)
- [GTFOBins](https://gtfobins.github.io/) - unix binaries that can be abused to escape, read or write files, or spawn shells

## Techniques covered

- [Enumeration](01-enumeration.md) - system recon to find attack vectors
- [SUID binaries and sudo rights](02-suid-and-sudo.md) - abusing misconfigured privileged execution

## Quick checklist

- [ ] Who am I, what groups am I in (`id`)
- [ ] `sudo -l` without a password prompt
- [ ] SUID / SGID binaries
- [ ] Capabilities on binaries
- [ ] Writable files run by root (cron jobs, services, scripts)
- [ ] Credentials in config files, history, environment
- [ ] Kernel and package versions against known exploits
- [ ] Interesting groups: `docker`, `lxd`, `disk`, `adm`

> [!WARNING]
> Kernel exploits can crash the box. Treat them as the last resort and only run them when the rules of engagement allow it.
