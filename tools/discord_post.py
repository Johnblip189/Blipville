#!/usr/bin/env python3
"""Posts new Update-log lines to the Blipville Discord through a webhook.
Usage: discord_post.py OLD_SHA NEW_SHA        (posts the lines added to RELEASE_NOTES.md between the two commits)
       discord_post.py --text "message"       (posts a hand-written message)
The webhook address is a SECRET: it comes from the DISCORD_WEBHOOK_URL environment variable (a GitHub repo secret), never from a file.
Set DRY_RUN=1 to print the message instead of sending it. Lines that mention Frontiers are never posted (it stays unlinked until May 17, 2027)."""
import json, os, re, subprocess, sys, urllib.request
SITE = "https://johnblip189.github.io/Blipville/updates/"
HIDE = re.compile(r"frontiers|steel (wolf|hammerhead|alligator)|floating island", re.I)
def new_lines(old, new):
    if not old or set(old) == {"0"}: return []
    d = subprocess.run(["git", "diff", "-U0", old, new, "--", "RELEASE_NOTES.md"], capture_output=True, text=True).stdout
    out = []
    for ln in d.splitlines():
        if ln.startswith("+> **") and not HIDE.search(ln): out.append(ln[3:].strip())
    return out
def build(lines):
    body = "\n\n".join(lines)
    if len(body) > 1700: body = body[:1700].rsplit("\n", 1)[0] + "\n…"
    return f"📜 **Blipville update**\n\n{body}\n\nFull update log: {SITE}"
def main():
    a = sys.argv[1:]
    if a[:1] == ["--text"]:
        text = a[1] if len(a) > 1 else ""
        if HIDE.search(text): sys.exit("refusing to post: mentions something that is still hidden")
        msg = text[:1900]
    else:
        lines = new_lines(*a[:2]) if len(a) >= 2 else []
        if not lines: print("no new update-log lines, nothing to post"); return
        msg = build(lines)
    if os.environ.get("DRY_RUN"): print(msg); return
    url = os.environ.get("DISCORD_WEBHOOK_URL", "")
    if not url.startswith("https://discord.com/api/webhooks/") and not url.startswith("https://discordapp.com/api/webhooks/"):
        print("DISCORD_WEBHOOK_URL is not set (or is not a Discord webhook): skipping"); return
    req = urllib.request.Request(url, data=json.dumps({"content": msg, "username": "Blipville", "allowed_mentions": {"parse": []}}).encode(),
                                 headers={"Content-Type": "application/json", "User-Agent": "blipville-updates"})
    print("posted:", urllib.request.urlopen(req, timeout=20).status)
main()
