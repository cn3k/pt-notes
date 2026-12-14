# Enumeration

Always start by understanding where you are before running automated tools.

## Manual basics

```console
$ id
$ hostname
$ uname -a
$ cat /etc/os-release
$ sudo -l
$ env
$ ps aux
$ ss -tulpn
```

Look at users that have a shell:

```bash
grep -v -E "nologin|false" /etc/passwd
```

## Files worth finding

```bash title="SUID and SGID binaries"
find / -perm -4000 -type f 2>/dev/null
find / -perm -2000 -type f 2>/dev/null
```

```bash title="World writable files and folders"
find / -writable -type f 2>/dev/null | grep -v -E "^/(proc|sys|dev|run)"
find / -writable -type d 2>/dev/null
```

```bash title="Capabilities"
getcap -r / 2>/dev/null
```

## Cron jobs

```console
$ cat /etc/crontab
$ ls -la /etc/cron.*
$ crontab -l
```

> [!TIP]
> If you cannot read the crontab of other users, watch processes live with [pspy](https://github.com/DominicBreuker/pspy). It needs no root.

## Automated scripts

| Tool | Use it for |
| --- | --- |
| LinPEAS | Broad, noisy, colour coded output. Good first pass |
| LinEnum | Older but readable and fast |
| LSE | Levels (0 to 2) let you control how much it prints |
| pspy | Spotting cron jobs and processes without root |

> [!IMPORTANT]
> Automated output tells you where to look, not what is exploitable. Always verify findings by hand.

Next: [[SUID binaries and sudo rights]].
