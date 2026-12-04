#!/usr/bin/env python3
"""Builds updates/index.html (the website's Update log) from RELEASE_NOTES.md. Run: python tools/build_updates.py"""
import html, os, re
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(os.path.join(ROOT, "RELEASE_NOTES.md"), encoding="utf-8").read().split("\n")
def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+)\)", r'<a href="\2">\1</a>', t)
    t = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", t)
    t = re.sub(r"(?<![\w*])\*([^*\n]+?)\*(?![\w*])", r"<i>\1</i>", t)
    return re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
sections = []                                       # [title, [lines]]
for ln in src:
    if ln.startswith("## "): sections.append([ln[3:].strip(), []])
    elif sections: sections[-1][1].append(ln)
def render(lines):
    out, i, n = [], 0, len(lines)
    def flush_list(items):
        return "<ul>" + "".join(f"<li>{inline(x)}</li>" for x in items) + "</ul>" if items else ""
    quote, para, items = [], [], []
    def end_quote():
        nonlocal quote
        if not quote: return
        head, subs = None, []
        for q in quote:
            m = re.match(r"\*\*([^*]+?):\*\*\s*(.*)", q)
            if m and head is None: head = (m.group(1), m.group(2))
            elif m: out.append(entry(head, subs)); head, subs = (m.group(1), m.group(2)), []
            elif q.startswith("- "): subs.append(q[2:])
            elif q.strip(): subs.append(q.strip()) if not head else (subs.__setitem__(-1, subs[-1] + " " + q.strip()) if subs else None)
        if head: out.append(entry(head, subs))
        quote = []
    def entry(head, subs):
        return (f'<div class="entry"><div class="ver">{inline(head[0])}</div><div class="what"><p>{inline(head[1])}</p>'
                + (flush_list(subs)) + "</div></div>")
    def end_para():
        nonlocal para
        if para: out.append(f"<p>{inline(' '.join(para))}</p>"); para = []
    def end_items():
        nonlocal items
        if items: out.append(flush_list(items)); items = []
    for ln in lines:
        if ln.startswith(">"):
            end_para(); end_items(); body = ln[1:].lstrip(" ")
            if body.strip(): quote.append(body)
            continue
        end_quote()
        if ln.startswith("- "): end_para(); items.append(ln[2:])
        elif ln.startswith("  ") and items: items[-1] += " " + ln.strip()
        elif ln.strip() == "": end_para(); end_items()
        else: end_items(); para.append(ln.strip())
    end_quote(); end_para(); end_items()
    return "\n".join(out)
cards = []
for k, (title, lines) in enumerate(sections):
    cards.append(f'<details class="rel"{" open" if k == 0 else ""}><summary>{inline(title)}</summary><div class="body">{render(lines)}</div></details>')
PAGE = open(os.path.join(ROOT, "tools", "updates_template.html"), encoding="utf-8").read()
os.makedirs(os.path.join(ROOT, "updates"), exist_ok=True)
open(os.path.join(ROOT, "updates", "index.html"), "w", encoding="utf-8").write(PAGE.replace("{{CARDS}}", "\n".join(cards)))
print("wrote updates/index.html,", len(sections), "sections")
