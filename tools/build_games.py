"""Keep games.json in step with the games/ folder.

games.json is the shared library. Entries you add by hand (online links, notes) are kept.
Each folder in games/ with an .html file gets an entry with id "local:<folder>".
Optional per folder: cover.png/jpg/webp and game.json {"title","description","genres","source","openMode"}.
Folders that were removed lose their entry.

Run:  python tools/build_games.py
"""
import json, os, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
GAMES = os.path.join(ROOT, "games")
LIB = os.path.join(ROOT, "games.json")
COVERS = ("cover.png", "cover.jpg", "cover.jpeg", "cover.webp", "cover.gif", "thumbnail.png", "thumbnail.jpg")


def scan():
    out = []
    if not os.path.isdir(GAMES):
        return out
    for name in sorted(os.listdir(GAMES)):
        folder = os.path.join(GAMES, name)
        if not os.path.isdir(folder):
            continue
        files = os.listdir(folder)
        entry = "index.html" if "index.html" in files else next(
            (f for f in sorted(files) if f.lower().endswith((".html", ".htm"))), None)
        if not entry:
            continue
        meta = {}
        meta_path = os.path.join(folder, "game.json")
        if os.path.isfile(meta_path):
            try:
                with open(meta_path, encoding="utf-8") as fh:
                    meta = json.load(fh)
            except Exception:
                meta = {}
        cover = next((c for c in COVERS if c in files), None)
        q = urllib.parse.quote
        item = {
            "id": "local:" + name,
            "title": meta.get("title") or name.replace("-", " ").replace("_", " ").title(),
            "url": f"games/{q(name)}/{q(entry)}",
            "source": meta.get("source", "mine"),
        }
        if cover or meta.get("cover"):
            item["cover"] = f"games/{q(name)}/{q(cover)}" if cover else meta["cover"]
        for k in ("description", "genres", "openMode"):
            if meta.get(k):
                item[k] = meta[k]
        out.append(item)
    return out


def build():
    try:
        with open(LIB, encoding="utf-8") as fh:
            lib = json.load(fh)
    except (FileNotFoundError, ValueError):
        lib = []
    scanned = {g["id"]: g for g in scan()}
    result, seen = [], set()
    for g in lib:
        gid = g.get("id", "")
        if gid.startswith("local:"):
            if gid not in scanned:
                continue  # folder was removed
            merged = dict(scanned[gid])
            merged.update({k: v for k, v in g.items() if k not in ("url",)})  # hand edits in games.json win
            merged["url"] = scanned[gid]["url"]
            result.append(merged)
            seen.add(gid)
        else:
            result.append(g)
    for gid, g in scanned.items():
        if gid not in seen:
            result.append(g)
    return result


def main():
    result = build()
    text = json.dumps(result, indent=2, ensure_ascii=False) + "\n"
    old = open(LIB, encoding="utf-8").read() if os.path.exists(LIB) else ""
    if text != old:
        with open(LIB, "w", encoding="utf-8") as fh:
            fh.write(text)
        print(f"games.json updated ({len(result)} games)")
    else:
        print(f"games.json already up to date ({len(result)} games)")


if __name__ == "__main__":
    main()
