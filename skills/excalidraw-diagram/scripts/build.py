import argparse
import base64
import hashlib
import json
import random
import sys
from pathlib import Path

ICONS = Path(__file__).resolve().parent.parent / "assets" / "icons"
MIME = {".png": "image/png", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".jpeg": "image/jpeg"}
INK, RED, GREEN, ORANGE = "#1e1e1e", "#e03131", "#2f9e44", "#f38020"
ENV_COLOR = {"prod": RED, "dev": GREEN, "shared": INK}
ENV_WORD = {"prod": "Production", "dev": "Development"}
COLUMN, ROW = 520, 302
SIZES = {"service": (259, 223), "client": (284, 226), "actor": (134, 134)}
GATEWAY_LENGTH, GATEWAY_DEPTH = 1092, 287
ARROW_GAP = 6
CHARACTER_WIDTH = 0.66
SIDES = {"left": (-1, 0), "right": (1, 0), "top": (0, -1), "bottom": (0, 1)}
OPPOSITE = {"left": "right", "right": "left", "top": "bottom", "bottom": "top"}
NODE_KEYS = {"id", "kind", "title", "env", "icon", "icons", "at", "badges", "url", "overlay", "axis", "length"}
EDGE_KEYS = {"from", "to", "label", "env", "exit", "enter", "both", "thick", "bend"}


class SpecError(Exception):
    pass


class Scene:
    def __init__(self, name):
        self.name = name
        self.elements = []
        self.files = {}
        self.random = random.Random(name)
        self.frame_id = self.new_id()

    def new_id(self):
        return "".join(self.random.choices("abcdefghijklmnopqrstuvwxyz0123456789", k=20))

    def add(self, kind, box, stroke, group, **extra):
        x, y, w, h = box
        element = {
            "id": self.new_id(), "type": kind, "x": x, "y": y, "width": w, "height": h, "angle": 0,
            "strokeColor": stroke, "backgroundColor": "transparent", "fillStyle": "solid",
            "strokeWidth": 2, "strokeStyle": "solid", "roughness": 1, "opacity": 100,
            "groupIds": group, "frameId": self.frame_id, "roundness": None,
            "seed": self.random.randrange(1, 2**31), "version": 1,
            "versionNonce": self.random.randrange(1, 2**31), "isDeleted": False,
            "boundElements": [], "updated": 1, "link": None, "locked": False,
        }
        element.update(extra)
        self.elements.append(element)
        return element

    def rectangle(self, box, stroke, group, **extra):
        return self.add("rectangle", box, stroke, group, roundness={"type": 3}, **extra)

    def text(self, x, y, content, size, color, group, width=None, **extra):
        lines = content.split("\n")
        w = width or max(map(len, lines)) * size * CHARACTER_WIDTH
        return self.add(
            "text", (x, y, w, len(lines) * size * 1.25), color, group,
            **{
                "text": content, "originalText": content, "fontSize": size, "fontFamily": 5,
                "textAlign": "left", "verticalAlign": "top", "containerId": None,
                "autoResize": True, "lineHeight": 1.25, **extra,
            },
        )

    def image(self, box, icon, group):
        path = icon_path(icon)
        data = path.read_bytes()
        file_id = hashlib.sha1(data).hexdigest()
        mime = MIME[path.suffix.lower()]
        self.files[file_id] = {
            "mimeType": mime, "id": file_id, "created": 1,
            "dataURL": f"data:{mime};base64,{base64.b64encode(data).decode()}",
        }
        return self.add("image", box, "transparent", group, fileId=file_id, status="saved", scale=[1, 1], crop=None)

    def document(self):
        return {
            "type": "excalidraw", "version": 2, "source": "https://excalidraw.com",
            "elements": self.elements,
            "appState": {"gridSize": 20, "gridStep": 5, "gridModeEnabled": False, "viewBackgroundColor": "#ffffff"},
            "files": self.files,
        }


def icon_path(icon):
    bundled = [p for p in sorted(ICONS.iterdir()) if p.stem == icon]
    for path in [*bundled, Path(icon).expanduser()]:
        if path.is_file() and path.suffix.lower() in MIME:
            return path
    known = ", ".join(sorted(p.stem for p in ICONS.iterdir()))
    raise SpecError(f"icon '{icon}' is neither a bundled icon nor a PNG, SVG or JPG path. Bundled: {known}")


def draw_badge(scene, x, y, badge, outer):
    group = [scene.new_id(), *outer]
    stroke = ORANGE if badge == "cloudflare" else INK
    scene.rectangle((x, y, 81, 36), stroke, group)
    if badge in ("auto", "manual"):
        scene.rectangle((x + 4, y + 4, 27, 27), INK, group, backgroundColor=INK, strokeWidth=1, roughness=0)
        scene.image((x + 8.3, y + 8.4, 18.4, 18.4), "github-actions", group)
        word, color = ("Auto", INK) if badge == "auto" else ("Manually", RED)
        scene.text(x + 37, y + 6.4, f"{word}\nDeployed", 8.85, color, group)
    elif badge == "cloudflare":
        scene.rectangle((x + 5, y + 5.5, 25, 25), ORANGE, group, backgroundColor=INK, strokeWidth=1, roughness=0)
        scene.image((x + 9, y + 9.5, 17, 17), "cloudflare", group)
        scene.text(x + 33, y + 6.8, "Uses\nCloudflare", 8.85, ORANGE, group)
    elif badge == "infisical":
        scene.image((x + 3.8, y + 3.8, 28.2, 28.2), "infisical", group)
        scene.text(x + 37, y + 6.4, "Uses\nInfisical", 8.85, INK, group)
    elif isinstance(badge, dict) and set(badge) == {"host", "on"} and badge["on"] in ("aws", "server"):
        lines = badge["host"].split("-")
        if len(lines) > 3:
            raise SpecError(f"host '{badge['host']}' has more than three dash-separated parts")
        size = 26 if badge["on"] == "aws" else 23
        scene.image((x + 19.5 - size / 2, y + 18 - size / 2, size, size), badge["on"], group)
        scene.text(x + 48, y + 18 - len(lines) * 4.92, "\n".join(lines), 7.87, INK, group)
    else:
        raise SpecError(f'badge {badge!r} is not auto, manual, cloudflare, infisical or {{"host": "a-b-c", "on": "aws|server"}}')


def card_title(node):
    title, env = node["title"], node.get("env", "shared")
    for other, word in ENV_WORD.items():
        if env != other and word in title:
            raise SpecError(f"{node['id']}: title says {word} but env is {env}")
    if "\n" in title or env == "shared":
        return title
    return f"{ENV_WORD[env]}\n{title}"


def node_box(node):
    column, row = node["at"]
    if node.get("kind") == "gateway":
        length = node.get("length", GATEWAY_LENGTH)
        w, h = (GATEWAY_DEPTH, length) if node.get("axis", "vertical") == "vertical" else (length, GATEWAY_DEPTH)
    else:
        w, h = SIZES[node.get("kind", "service")]
    return column * COLUMN - w / 2, row * ROW - h / 2, w, h


def draw_node(scene, node):
    kind = node.get("kind", "service")
    x, y, w, h = box = node_box(node)
    group = [scene.new_id()]
    badges = node.get("badges", [])
    if kind == "actor":
        return scene.image(box, node.get("icon", "users"), group)
    if kind == "gateway":
        body = scene.rectangle(box, GREEN, group, strokeWidth=4, roughness=0)
        scene.image((x + w / 2 - 100, y + h / 2 - 100, 200, 200), node.get("icon", "nginx"), group)
        for i, badge in enumerate(reversed(badges)):
            draw_badge(scene, x + w - 101 - i * 97, y + 25, badge, group)
        return body
    if len(badges) > 3:
        raise SpecError(f"{node['id']}: a card holds at most 3 badges")
    client = kind == "client"
    color = ENV_COLOR[node.get("env", "shared")]
    body = scene.rectangle(box, color, group, strokeWidth=4 if client else 2, roughness=0 if client else 1)
    icons = node.get("icons") or [node["icon"]]
    top = 22 if node.get("url") else 14
    if node.get("url"):
        scene.text(x + 28, y + 3, node["url"], 16, INK, group)
    if len(icons) == 1:
        size = 105 if client else 113
        scene.image((x + 24, y + top, size, size), icons[0], group)
        if node.get("overlay"):
            scene.image((x + 24 + size - 32, y + top + size - 34, 38, 38), node["overlay"], group)
    elif len(icons) == 2:
        for i, icon in enumerate(icons):
            scene.image((x + 24 + i * 74, y + 40, 62, 62), icon, group)
    else:
        raise SpecError(f"{node['id']}: a card holds one or two icons")
    scene.text(x + 28, y + 146, card_title(node), 20, color, group)
    for i, badge in enumerate(badges):
        draw_badge(scene, x + w - 95, y + 13 + i * 48, badge, group)
    return body


def default_sides(start, end):
    dx = end[0] + end[2] / 2 - start[0] - start[2] / 2
    dy = end[1] + end[3] / 2 - start[1] - start[3] / 2
    gap_x = abs(dx) - (start[2] + end[2]) / 2
    gap_y = abs(dy) - (start[3] + end[3]) / 2
    side = ("right" if dx > 0 else "left") if gap_x >= gap_y else ("bottom" if dy > 0 else "top")
    return side, OPPOSITE[side]


def assign_ports(edges, nodes, boxes):
    sides = {}
    for i, edge in enumerate(edges):
        for end, side, other in (("from", edge["exit"], "to"), ("to", edge["enter"], "from")):
            node = nodes[edge[end]]
            separate = node.get("kind") == "gateway" and end == "from"
            key = i if separate else edge["color"]
            sides.setdefault((edge[end], side), {}).setdefault(key, []).append((i, end, edge[other]))
    ports = {}
    for (node_id, side), groups in sides.items():
        axis = 1 if side in ("left", "right") else 0
        step = 0.08 if nodes[node_id].get("kind") == "gateway" else 0.22

        def position(members):
            return sum(boxes[m[2]][axis] + boxes[m[2]][axis + 2] / 2 for m in members) / len(members)

        ordered = sorted(groups.values(), key=position)
        for rank, members in enumerate(ordered):
            for i, end, _ in members:
                ports[i, end] = 0.5 + (rank - (len(ordered) - 1) / 2) * step
    return ports


def anchor(box, side, port):
    x, y, w, h = box
    if side in ("left", "right"):
        return x - ARROW_GAP if side == "left" else x + w + ARROW_GAP, y + h * port
    return x + w * port, y - ARROW_GAP if side == "top" else y + h + ARROW_GAP


def route(start, end, exit_side, enter_side, bend):
    (x1, y1), (x2, y2) = start, end
    leaves_flat, enters_flat = SIDES[exit_side][0] != 0, SIDES[enter_side][0] != 0
    if leaves_flat != enters_flat:
        return [start, (x2, y1) if leaves_flat else (x1, y2), end]
    if exit_side == enter_side:
        dx, dy = SIDES[exit_side]
        if leaves_flat:
            lane = (max if dx > 0 else min)(x1, x2) + dx * 80
            return [start, (lane, y1), (lane, y2), end]
        lane = (max if dy > 0 else min)(y1, y2) + dy * 80
        return [start, (x1, lane), (x2, lane), end]
    if leaves_flat:
        if abs(y1 - y2) < 1:
            return [start, (x2, y1)]
        middle = x1 + (x2 - x1) * bend
        return [start, (middle, y1), (middle, y2), end]
    if abs(x1 - x2) < 1:
        return [start, (x1, y2)]
    middle = y1 + (y2 - y1) * bend
    return [start, (x1, middle), (x2, middle), end]


def label_center(points):
    segments = list(zip(points, points[1:]))
    if len(segments) == 2:
        return points[1]
    a, b = segments[len(segments) // 2]
    return (a[0] + b[0]) / 2, (a[1] + b[1]) / 2


def label_box(edge, points):
    cx, cy = label_center(points)
    lines = edge["label"].split("\n")
    w, h = max(map(len, lines)) * 20 * CHARACTER_WIDTH, len(lines) * 25
    return cx - w / 2, cy - h / 2, w, h


def binding(node, side, port):
    x, y, w, h = node["x"], node["y"], node["width"], node["height"]
    px, py = anchor((0, 0, w, h), side, port)
    fixed = [px / w, py / h]
    return {"elementId": node["id"], "mode": "orbit", "fixedPoint": [0.5001 if abs(v - 0.5) < 1e-6 else v for v in fixed], "focus": 0, "gap": ARROW_GAP}


def draw_edge(scene, edge, points, start, end, ports):
    x0, y0 = points[0]
    local = [[x - x0, y - y0] for x, y in points]
    width = max(p[0] for p in local) - min(p[0] for p in local)
    height = max(p[1] for p in local) - min(p[1] for p in local)
    fixed = [{"index": 2, "start": local[1], "end": local[2]}] if len(local) == 4 and "bend" in edge else None
    arrow = scene.add(
        "arrow", (x0, y0, width, height), edge["color"], [],
        strokeWidth=4 if edge["thick"] else 2, roughness=0 if edge["thick"] else 1,
        points=local, lastCommittedPoint=None, elbowed=True, fixedSegments=fixed,
        startIsSpecial=None, endIsSpecial=None,
        startArrowhead="arrow" if edge.get("both") else None, endArrowhead="arrow",
        startBinding=binding(start, edge["exit"], ports[0]), endBinding=binding(end, edge["enter"], ports[1]),
    )
    for body in (start, end):
        body["boundElements"].append({"id": arrow["id"], "type": "arrow"})
    if edge.get("label"):
        x, y, w, _ = label_box(edge, points)
        label = scene.text(
            x, y, edge["label"], 20, edge["color"], [], width=w,
            textAlign="center", verticalAlign="middle", containerId=arrow["id"],
        )
        arrow["boundElements"].append({"id": label["id"], "type": "text"})


def overlaps(a, b, margin=0):
    return (
        a[0] < b[0] + b[2] + margin and b[0] < a[0] + a[2] + margin
        and a[1] < b[1] + b[3] + margin and b[1] < a[1] + a[3] + margin
    )


def validate(spec):
    nodes = {}
    for node in spec["nodes"]:
        unknown = set(node) - NODE_KEYS
        if unknown:
            raise SpecError(f"{node.get('id')}: unknown keys {sorted(unknown)}")
        kind = node.get("kind", "service")
        if kind not in ("service", "client", "gateway", "actor"):
            raise SpecError(f"{node['id']}: unknown kind '{kind}'")
        if node.get("env", "shared") not in ENV_COLOR:
            raise SpecError(f"{node['id']}: env must be prod, dev or shared")
        if kind in ("service", "client") and not (node.get("title") and (node.get("icon") or node.get("icons"))):
            raise SpecError(f"{node['id']}: a card needs a title and an icon")
        if node["id"] in nodes:
            raise SpecError(f"duplicate node id '{node['id']}'")
        nodes[node["id"]] = node
    for edge in spec.get("edges", []):
        unknown = set(edge) - EDGE_KEYS
        if unknown:
            raise SpecError(f"edge {edge.get('from')} -> {edge.get('to')}: unknown keys {sorted(unknown)}")
        for end in ("from", "to"):
            if edge[end] not in nodes:
                raise SpecError(f"edge {edge['from']} -> {edge['to']}: no node '{edge[end]}'")
        if edge.get("env", "shared") not in ENV_COLOR:
            raise SpecError(f"edge {edge['from']} -> {edge['to']}: env must be prod, dev or shared")
        for key in ("exit", "enter"):
            if edge.get(key, "left") not in SIDES:
                raise SpecError(f"edge {edge['from']} -> {edge['to']}: {key} must be left, right, top or bottom")
    return nodes


def build(spec):
    nodes = validate(spec)
    boxes = {node_id: node_box(node) for node_id, node in nodes.items()}
    ids = list(nodes)
    for i, a in enumerate(ids):
        for b in ids[i + 1:]:
            if overlaps(boxes[a], boxes[b], 20):
                raise SpecError(f"cards '{a}' and '{b}' overlap; change 'at'")
    scene = Scene(spec["name"])
    bodies = {node_id: draw_node(scene, node) for node_id, node in nodes.items()}
    edges = []
    for raw in spec.get("edges", []):
        exit_side, enter_side = default_sides(boxes[raw["from"]], boxes[raw["to"]])
        entry = any(nodes[raw["from"]].get("kind") == k for k in ("client", "actor"))
        edges.append({
            **raw, "exit": raw.get("exit", exit_side), "enter": raw.get("enter", enter_side),
            "color": ENV_COLOR[raw.get("env", "shared")], "thick": raw.get("thick", entry),
        })
    ports = assign_ports(edges, nodes, boxes)
    warnings, extents = [], list(boxes.values())
    segments, labels = [], []
    for i, edge in enumerate(edges):
        port = ports[i, "from"], ports[i, "to"]
        points = route(
            anchor(boxes[edge["from"]], edge["exit"], port[0]),
            anchor(boxes[edge["to"]], edge["enter"], port[1]),
            edge["exit"], edge["enter"], edge.get("bend", 0.5),
        )
        for a, b in zip(points, points[1:]):
            segment = (min(a[0], b[0]), min(a[1], b[1]), abs(a[0] - b[0]), abs(a[1] - b[1]))
            extents.append(segment)
            segments.append((i, segment))
            for node_id, box in boxes.items():
                if overlaps(segment, box):
                    warnings.append(f"arrow {edge['from']} -> {edge['to']} crosses card '{node_id}'")
        if edge.get("label"):
            labels.append((i, label_box(edge, points)))
        draw_edge(scene, edge, points, bodies[edge["from"]], bodies[edge["to"]], port)
    for i, label in labels:
        name = edges[i]["label"].replace("\n", " ")
        extents.append(label)
        if any(overlaps(label, segment) for j, segment in segments if j != i):
            warnings.append(f"another arrow runs through the label '{name}'")
        if any(overlaps(label, box) for box in boxes.values()):
            warnings.append(f"the label '{name}' covers a card")
        if any(overlaps(label, other) for j, other in labels if j > i):
            warnings.append(f"the label '{name}' covers another label")
    left, top = min(b[0] for b in extents) - 60, min(b[1] for b in extents) - 60
    right, bottom = max(b[0] + b[2] for b in extents) + 60, max(b[1] + b[3] for b in extents) + 60
    frame = scene.add("frame", (left, top, right - left, bottom - top), INK, [], name=spec["name"], frameId=None)
    frame["id"] = scene.frame_id
    return scene.document(), list(dict.fromkeys(warnings))


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("spec", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()
    if args.output.exists() and not args.force:
        sys.exit(f"error: {args.output} exists; pick another path or pass --force")
    try:
        document, warnings = build(json.loads(args.spec.read_text()))
    except SpecError as error:
        sys.exit(f"error: {error}")
    except KeyError as error:
        sys.exit(f"error: spec is missing key {error}")
    args.output.write_text(json.dumps(document, indent=2) + "\n")
    for warning in warnings:
        print(f"warning: {warning}")
    print(args.output.resolve())


main()
