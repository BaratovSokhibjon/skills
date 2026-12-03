---
name: docker-conventions
description: Audit or build Dockerfiles and Compose setups using the owner’s conventions for runtime users, bind mounts, logs, and secrets. Docker installation and Kubernetes configuration are outside this workflow.
---

# Review or build a container setup

Inspect manifests, startup commands, Dockerfiles, Compose, ignore rules, and storage paths. Keep secret values out of output. For an existing setup, report each finding with path, impact, and proposed fix. For findings-only requests, deliver the findings and stop there. Otherwise ask whether to apply the fixes, and wait before editing. Distinguish confirmed violations from files or settings that still need inspection. For a new setup, build only the services the application needs.

## Image and Compose conventions

- Choose an app-compatible base and respect dependency locks. Use multiple stages when they remove build-only dependencies. Deliver termination signals to the app. Exclude secrets, Git metadata, host storage, and generated files from the build context.
- Run the application as a non-root user with deliberate ownership of writable paths. Check the image’s documented user, entrypoint, and UID/GID support before overriding them. Preserve initialization that must run as root before dropping privileges.
- Use one `compose.yml`, kebab-case service names, and documented container paths. Preserve readiness via health checks or application retries where needed.
- Bind-mount under `./volumes/storage/<service-name>/`. Track a `.gitkeep` there and in each otherwise-empty mounted child directory. Ignore runtime contents. Create paths before startup and prefer `bind.create_host_path: false` when supported. Check effective UID/GID including user namespaces; get approval before changing existing ownership, permissions, layout, or data. Fix access for the effective service UID/GID; never use `chmod 777` as a workaround.
- Mount the service’s `logs/` at `/logs` and configure the logger to write there. If unsupported, report it and ask about an exception. Rotation and retention are outside this workflow.
- Preserve existing `.env` contents and keep the file private and gitignored. Track safe placeholders in `.env.example`. Require mandatory values, e.g. `${DB_PASSWORD:?Set DB_PASSWORD in .env}`. Use BuildKit secret mounts for required build secrets.
- Consult [Docker’s docs index](https://docs.docker.com/llms.txt) and image-specific documentation for uncertain features. The [reference project](https://github.com/bybatkhuu/rest-fastapi-orm-template) illustrates storage and multi-stage builds; adapt to the actual app.

## Verify approved changes

1. Check Docker, the daemon, and Compose. Report missing tooling instead of installing or reconfiguring it automatically. Validate with `docker compose -f compose.yml config --quiet` to avoid printing expanded secrets. Have the user supply missing credentials locally.
2. Build the affected services or use `docker build` for an image-only task. Diagnose failures before retrying and keep security constraints in place.
3. Check ports and mount destinations before startup; use a distinct local project and disposable storage. Check the effective database destination and startup migrations as well as local mounts. Start only when migrations and writes are isolated from production and valuable data. Ask if isolation is uncertain. Verify health, effective user, mount write access, and actual host log output.
4. Remove only the test containers and networks created here. Retain volumes, images, and existing data. Report static, build, and runtime results individually, including skipped checks and exceptions. Committing, pushing, or deploying requires authorization.

## Questions and first use

Use the host’s ask tool for questions. Give choices unnumbered selectable labels, recommendation first. Use free text for open questions. In chat fallback, number the choices.

On first use with no known preference, separately offer “Yes, enable for future sessions” or “No thanks, I’ll ask when needed” in the ask tool. Only an explicit yes authorizes adding one matching-use sentence to user-level instructions (project-level if requested). On decline or without the tool, leave instructions alone.
