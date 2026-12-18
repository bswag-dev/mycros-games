# Mycros Games

A streaming-style home screen for browsing and playing my games: ones I made and ones I found online.

## How it's organized

| Path | What it is |
|---|---|
| `index.html` | The whole app |
| `games.json` | The shared game library (titles, links, covers, genres) |
| `games/` | My own games, one folder each with an `index.html` |
| `tools/build_games.py` | Adds new `games/` folders to `games.json` |
| `serve.py`, `start.bat` | Run it on my own computer |

## Adding a game

- **A game I made:** upload its folder into `games/`. The folder needs an `index.html`. Optional: `cover.png` and a `game.json` like:
  ```json
  {"title": "Dodge Storm", "description": "Dodge the blocks.", "genres": ["Arcade"], "source": "mine"}
  ```
  A GitHub Action adds it to `games.json` automatically.
- **A game online:** add an entry to `games.json`:
  ```json
  {"id": "space-hop", "title": "Space Hop", "url": "https://example.com/space-hop", "source": "online", "genres": ["Arcade"]}
  ```

Fields: `id` (unique), `title`, `url`, `cover` (image link or path), `description`, `genres` (list), `collections` (list, e.g. `["Mycroverse"]` puts it in the Mycroverse row), `source` (`mine` or `online`), `openMode` (`embed` to play inside the app, `tab` to open a new tab; default is inside for mine, new tab for online).

Play history, favorites and games added with **+ Add game** are saved in the browser only. Use **Download games.json** in the menu to get a copy to commit.

## Running it

- **Website:** GitHub Pages, from the `main` branch root. A private repo needs a paid GitHub plan for Pages.
- **On my computer:** double-click `start.bat` (needs Python). It opens http://localhost:8000. My laptop copy is at `C:\GAMES\mycros-games`, with a "Mycros Games" shortcut on the desktop. Other PCs: ⋯ menu > **Run on my computer** downloads a ZIP.
