---
name: excalidraw-diagram
description: Generates editable .excalidraw architecture diagrams in Sokhibjon's style, with icon cards, prod/dev colours, host and deploy badges, a gateway bar and elbow arrows. Use when asked to draw, diagram or map services, environments, infrastructure or request flow in Excalidraw, or to make a diagram "in my style". Not for charts, Mermaid, FigJam, UI mockups, or small edits to an existing .excalidraw file.
---

# Excalidraw diagram

Write a JSON spec, run `scripts/build.py`, look at the preview, fix the spec, repeat. The script owns sizes, fonts, colours and routing, so never hand-write Excalidraw elements.

## 1. Gather facts

Read the real sources (compose files, nginx config, docs, code) for services, hosts, domains, deploy method and connections. Badges and arrows are claims: leave out what you cannot confirm and list it in the report. Ask one question only if the scope or a main connection is unclear.

One diagram covers one product. Name it after the product; the name becomes the frame title.

## 2. Apply the style

**Colour means environment.** `prod` is red, `dev` is green, `shared` is black. Use `shared` for things serving both environments and for public pages. A database that dev also uses but lives in prod stays `prod`, titled "Production Shared\nMongo Database".

**Kinds**

| `kind` | Use for | Look |
|---|---|---|
| `service` (default) | APIs, databases, caches, workers, internal dashboards | thin border |
| `client` | user-facing web and mobile apps | larger, thick border |
| `gateway` | the reverse proxy all traffic crosses | long green bar, big logo |
| `actor` | users | bare icon, no card |

**Titles** are two short lines: environment, then role. For `prod` and `dev`, write only the role ("Backend API") and the script adds the first line. A title containing `\n` is used as is: "Acme\nProduction Edition", "Console\nDatabase".

**Badges** go top right, at most 3 on a card, in this order:

1. `{"host": "prod-stack-acme", "on": "aws"}`: the machine it runs on, `aws` or `server`, up to 3 dash-separated parts
2. `"infisical"`: reads secrets from Infisical
3. `"auto"` or `"manual"`: how it deploys; manual is red because it needs attention
4. `"cloudflare"`: clients behind Cloudflare, after the deploy badge

**Arrows** point from caller to callee.

- Colour by `env` when the traffic belongs to one environment. Leave black for entry traffic and shared links.
- Label only what the cards don't say: a domain, a network ("Tailscale"), a condition ("Logged In"), a purpose ("Prod Routing"). Prefer labels on straight or Z-shaped arrows: on an L-shaped arrow Excalidraw puts the label on the corner.
- Set `"both": true` when both sides start calls.
- Arrows from clients and actors are thick automatically.

## 3. Lay it out

`at` is `[column, row]` for the card centre; fractions and negatives are fine. One column is 520px and one row is 302px.

- **Left to right** suits several clients and deep backends: clients, vertical gateway, dashboard or API, databases and workers.
- **Top to bottom** suits one product with users: actor, clients, horizontal gateway (`"axis": "horizontal"`), APIs, databases.
- Mirror environments around the gateway: prod above and dev below, or prod left and dev right. Shared parts sit on the centre line.
- Stack siblings 1 row apart (1.2 to 1.3 when arrows run between them). Leave 1.6 columns or 1.5 rows around a gateway, and 2 or more rows between environment groups.
- Put a service's databases next to it, fanning out from one side.
- Whitespace is good. Move cards rather than let arrows cross them.

## 4. Write the spec

```json
{
  "name": "Acme",
  "nodes": [
    {"id": "web", "kind": "client", "title": "Web Client", "env": "prod", "icon": "chat-client", "url": "acme.com", "at": [0, 0], "badges": ["auto", "cloudflare"]},
    {"id": "nginx", "kind": "gateway", "at": [1.6, 0], "badges": [{"host": "prod-nginx", "on": "server"}, "manual"]},
    {"id": "api", "title": "Backend API", "env": "prod", "icon": "api", "at": [3.2, 0], "badges": [{"host": "prod-stack-acme", "on": "aws"}, "infisical", "manual"]},
    {"id": "db", "title": "Database", "env": "prod", "icon": "postgres", "at": [4.2, 0]}
  ],
  "edges": [
    {"from": "web", "to": "nginx"},
    {"from": "nginx", "to": "api", "label": "Tailscale"},
    {"from": "api", "to": "db", "env": "prod"}
  ]
}
```

Optional node keys:

- `icons`: two icons instead of `icon`, such as `["apple", "android"]`
- `overlay`: path to a small customer logo on the main icon
- `length`: gateway length in px, default 1092

Optional edge keys:

- `exit`, `enter`: `left`, `right`, `top` or `bottom`; chosen automatically otherwise
- `bend`: 0 to 1, where the arrow turns; default 0.5. Use about 0.1 to turn close to the source.
- `thick`: overrides the automatic arrow width

Bundled icons: `android` `api` `apple` `aws` `chat-client` `cloudflare` `container` `dashboard` `github-actions` `gpu` `infisical` `landing-page` `mongodb` `neo4j` `nginx` `postgres` `redis` `server` `telegram` `users`. `gpu` is for inference, `api` for any backend, `container` for a generic worker. For anything else pass a PNG, SVG or JPG path. If there is no logo file, use the closest generic icon and say so; ask before downloading one.

## 5. Build and check

Both scripts need only Python 3; the preview also needs Chrome or Chromium. Run them by their path in this skill's folder, and keep the spec and PNG in a temporary directory.

```sh
python3 scripts/build.py spec.json docs/diagrams/acme.excalidraw
python3 scripts/preview.py docs/diagrams/acme.excalidraw preview.png 1800
```

Save where the user says, else in the repo's existing diagrams folder, else `docs/diagrams/`. The build refuses to replace a file. Use `--force` only on a file you generated in this task; never on the user's own diagram without their approval.

Open the PNG and check it. Pass a region as a fourth argument, `x0,y0,x1,y1` in canvas pixels, to zoom in on badges. Fix the spec until:

- the build prints no warnings (for a label warning, move a card, change `bend`, or label the arrow that has a free stretch)
- no arrow crosses a card, and no label covers a card or another label
- every arrow can be followed, and prod and dev are mirrored
- every card, badge and arrow matches a source

The preview is an approximation: Excalidraw adds the hand-drawn strokes and font. If you can drive a browser, also check the file in Excalidraw itself, but never load it into a canvas that holds the user's drawing: opening a file replaces it. If no browser is available, say the diagram was not checked visually.

Report the absolute path, any generic icons used, and anything left out or unconfirmed. Commit only when asked.
