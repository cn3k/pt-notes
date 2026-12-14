---
title: SUID binaries and sudo rights
---

## sudo

`sudo -l` shows what the current user may run as another user. Check every entry on [GTFOBins](https://gtfobins.github.io/).

```console
$ sudo -l
User kali may run the following commands on target:
    (root) NOPASSWD: /usr/bin/find
$ sudo find . -exec /bin/sh \; -quit
# id
uid=0(root) gid=0(root) groups=0(root)
```

> [!NOTE] Things to check in the output
> `env_keep` with `LD_PRELOAD`, wildcards in allowed commands, and scripts you can edit that are run through sudo.

## SUID

A SUID binary runs with the privileges of its **owner**. If the owner is root and the binary can read files, write files or spawn a shell, that is a path to root.

```bash
find / -perm -4000 -user root -type f 2>/dev/null
```

Standard binaries (`passwd`, `mount`, `su`, `sudo`) are expected. Look for anything unusual, custom, or on GTFOBins.

- [ ] List all SUID files
- [ ] Remove the expected ones
- [ ] Check what is left on GTFOBins
- [ ] For custom binaries: `strings`, `ltrace`, `strace` for relative paths and unsafe calls

> [!DANGER]
> Never leave a SUID shell copy (`chmod +s /bin/bash`) behind on a client system. Note it in your report and clean it up.
