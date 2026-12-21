import html
import math
import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path


CHROMES = [
    "google-chrome", "chromium", "chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
]


def corners(e):
    if e["type"] == "arrow":
        return [(e["x"] + px, e["y"] + py) for px, py in e["points"]]
    cx, cy = e["x"] + e["width"] / 2, e["y"] + e["height"] / 2
    cos, sin = math.cos(e["angle"]), math.sin(e["angle"])
    halves = [(sx * e["width"] / 2, sy * e["height"] / 2) for sx in (-1, 1) for sy in (-1, 1)]
    return [(cx + dx * cos - dy * sin, cy + dx * sin + dy * cos) for dx, dy in halves]


def bounds(elements):
    points = [p for e in elements for p in corners(e)]
    xs, ys = [p[0] for p in points], [p[1] for p in points]
    return min(xs) - 40, min(ys) - 60, max(xs) + 40, max(ys) + 40


def rotated(e, svg):
    if not e["angle"]:
        return svg
    cx, cy = e["x"] + e["width"] / 2, e["y"] + e["height"] / 2
    return f'<g transform="rotate({math.degrees(e["angle"])} {cx} {cy})">{svg}</g>'


def text_svg(e, on_arrow):
    anchor = {"left": "start", "center": "middle", "right": "end"}[e["textAlign"]]
    x = e["x"] + {"left": 0, "center": e["width"] / 2, "right": e["width"]}[e["textAlign"]]
    size, step = e["fontSize"], e["fontSize"] * e["lineHeight"]
    out = []
    if on_arrow:
        out.append(f'<rect x="{e["x"]}" y="{e["y"]}" width="{e["width"]}" height="{e["height"]}" fill="#fff"/>')
    for i, line in enumerate(e["text"].split("\n")):
        out.append(
            f'<text x="{x}" y="{e["y"] + size + i * step}" font-size="{size}" text-anchor="{anchor}" '
            f'fill="{e["strokeColor"]}" font-family="Excalifont, Comic Neue, Comic Sans MS, cursive">{html.escape(line)}</text>'
        )
    return "".join(out)


def element_svg(e, files, arrow_ids):
    kind, x, y, w, h = e["type"], e["x"], e["y"], e["width"], e["height"]
    fill = "none" if e["backgroundColor"] == "transparent" else e["backgroundColor"]
    pen = f'stroke="{e["strokeColor"]}" stroke-width="{e["strokeWidth"]}"'
    if kind == "rectangle":
        radius = min(32, min(w, h) * 0.25)
        return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{radius}" fill="{fill}" {pen}/>'
    if kind == "frame":
        return (
            f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="8" fill="none" stroke="#bbb" stroke-width="2"/>'
            f'<text x="{x}" y="{y - 10}" font-size="24" fill="#999">{html.escape(e["name"] or "")}</text>'
        )
    if kind == "image" and e["fileId"] in files:
        return f'<image x="{x}" y="{y}" width="{w}" height="{h}" href="{files[e["fileId"]]["dataURL"]}"/>'
    if kind == "text":
        return text_svg(e, e.get("containerId") in arrow_ids)
    if kind == "arrow":
        points = " ".join(f"{x + px},{y + py}" for px, py in e["points"])
        start = 'marker-start="url(#head)"' if e.get("startArrowhead") else ""
        return f'<polyline points="{points}" fill="none" {pen} color="{e["strokeColor"]}" marker-end="url(#head)" {start}/>'
    return ""


def main():
    if len(sys.argv) < 3:
        sys.exit("usage: preview.py DIAGRAM.excalidraw OUTPUT.png [WIDTH] [X0,Y0,X1,Y1]")
    chrome = next(filter(None, map(shutil.which, CHROMES)), None)
    if not chrome:
        sys.exit("error: Chrome or Chromium not found; open the file in Excalidraw instead")
    source, target = Path(sys.argv[1]), Path(sys.argv[2]).resolve()
    width = int(sys.argv[3]) if len(sys.argv) > 3 else 1600
    scene = json.loads(source.read_text())
    elements = [e for e in scene["elements"] if not e["isDeleted"]]
    arrow_ids = {e["id"] for e in elements if e["type"] == "arrow"}
    if len(sys.argv) > 4:
        x0, y0, x1, y1 = map(float, sys.argv[4].split(","))
    else:
        x0, y0, x1, y1 = bounds(elements)
    height = round(width * (y1 - y0) / (x1 - x0))
    body = "".join(rotated(e, element_svg(e, scene["files"], arrow_ids)) for e in elements)
    marker = (
        '<defs><marker id="head" viewBox="0 0 12 12" refX="11" refY="6" markerWidth="8" markerHeight="8" '
        'orient="auto-start-reverse"><path d="M1 1L11 6L1 11" fill="none" stroke="context-stroke" stroke-width="1.5"/></marker></defs>'
    )
    page = (
        f'<body style="margin:0;background:#fff"><svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" '
        f'viewBox="{x0} {y0} {x1 - x0} {y1 - y0}">{marker}{body}</svg></body>'
    )
    with tempfile.TemporaryDirectory() as folder:
        page_path = Path(folder) / "page.html"
        page_path.write_text(page)
        subprocess.run(
            [chrome, "--headless=new", "--disable-gpu", f"--window-size={width},{height}",
             f"--screenshot={target}", page_path.as_uri()],
            check=True, capture_output=True, timeout=120,
        )
    print(target)


main()
