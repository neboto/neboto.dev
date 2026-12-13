+++
title = "Configuration"
description = "The TOML config file, themes, cache TTLs, and where the file lives."
weight = 70
+++

The config file is TOML, found at `$NEBOTO_CONFIG`, then
`$XDG_CONFIG_HOME/neboto/config.toml` (default
`~/.config/neboto/config.toml`), then `~/.neboto.toml`. Every key is
optional; [`config.example.toml`](https://github.com/neboto/neboto-tui/blob/main/config.example.toml)
is a commented template. A file that fails to parse warns in the status bar
at startup rather than silently falling back to defaults.

```toml
default_service = "ec2"
default_region  = "eu-west-1"
default_profile = "prod-readonly"
regions = ["ap-southeast-2", "us-east-1"]
theme = "catppuccin-mocha"
show_banner = false
pinned_services = ["ec2", "ecs", "lambda"]

org_access_role = "OrganizationAccountAccessRole"

cache_ttl = 300               # seconds
[cache_ttls]
cost = 21600                  # per-service overrides, keyed by @prefix
```

| Key | Meaning |
|---|---|
| `default_service` | Load this service on startup (omit for the welcome splash) |
| `default_region`, `default_profile` | Where to start. A `default_region` in another partition than your credentials (China vs commercial) is skipped with a warning |
| `regions` | The regions you work in, e.g. `["ap-southeast-2", "us-east-1"]`. The <kbd>R</kbd> picker lists them first, with the current service's count in each, and `neboto ls --regions` lists across them. An unknown code warns at startup |
| `pinned_services` | Service chips on the strip from startup, e.g. `["ec2", "ecs", "lambda"]`. Nothing loads until you open one; an unknown prefix warns and is skipped |
| `show_banner` | ASCII banner on startup |
| `watch`, `watch_interval` | Start in watch mode, and its cadence in seconds |
| `detail_flat` | Start with the flat all-sections detail view |
| `log_wrap` | Start log panes with long lines wrapped |
| `detail_wrap` | Start the detail pane with long values wrapped (<kbd>Ctrl-W</kbd> toggles it) |
| `syntax_highlight` | Colour templates, policies, definitions and user data in the detail pane as JSON, YAML or shell (default `true`) |
| `theme`, `[theme_colors]` | Preset name and per-colour overrides |
| `cache_ttl`, `[cache_ttls]` | Base cache freshness in seconds, and per-service overrides keyed by `@`-prefix |
| `org_access_role`, `org_access_roles` | Role name(s) for the member-account switch |
| `session_launch` | Where SSM / ECS Exec sessions open: `"auto"` (default: a new tmux window, else a new terminal window, else this terminal), `"window"` or `"inline"` |
| `split_command` | How <kbd>&#124;</kbd> opens the new neboto, instead of the detected terminal's split. `{cmd}` is the neboto command as one shell-quoted word, e.g. `"wezterm cli split-pane --bottom -- sh -c {cmd}"`, or a window-manager script that tiles the new window. Without `{cmd}`, ` sh -c {cmd}` is appended. It runs detached, so its failures aren't reported |
| `download_dir` | Where <kbd>d</kbd> saves Lambda code, invoice PDFs and S3 objects (`~/` expanded, created when needed). Unset: `~/.cache/neboto`, and the working directory for S3 objects |
| `update_check` | Check once a day for a newer release (default `true`; see [Permissions](@/guide/permissions.md#the-one-request-that-isn-t-to-aws)) |
| `controltower_audit_account`, `controltower_audit_role` | The account holding the Control Tower Config aggregator. **Quote the id**: a bare 12-digit number is a TOML integer |
| `owner_tags`, `managed_by_tags`, `ownership_ribbon` | Which tags feed the ownership line under each detail pane, and whether to show it |
| `endpoint_url` | Point every client at a local emulator |

## Themes

`dark` (default), `light`, `solarized-dark`, `solarized-light`,
`gruvbox-dark`, `gruvbox-light`, `dracula`, `nord`, `catppuccin-mocha`,
`catppuccin-latte`. Separators are optional and `mocha` / `latte` also
resolve. Override individual colours under `[theme_colors]` by palette field
name (`#rrggbb` or an ANSI name); a bad key or value warns at startup and is
never fatal.

```toml
theme = "nord"
[theme_colors]
accent = "#ff9900"
```

## Caching

Each service's list is cached for `cache_ttl` seconds (default 300) per
region and profile. <kbd>r</kbd> in the list pane forces a reload;
<kbd>r</kbd> in the detail pane refreshes just that resource. Cost Explorer
defaults to six hours because each request costs money.

## Local emulator

Point every client at a local emulator such as floci or LocalStack with
`endpoint_url` in the config or the `AWS_ENDPOINT_URL` environment variable.
neboto forces path-style S3 and shows a `⚙ host:port` badge in the tab bar.
The demo on the front page was recorded this way.

By default neboto signs emulator requests with dummy credentials, which
floci and LocalStack accept. An emulator that checks signatures, such as
the AWS Emulator, needs real keys, so neboto uses your configured
credentials when you ask for them deliberately:

- `AWS_ACCESS_KEY_ID` is set, or
- `AWS_SHARED_CREDENTIALS_FILE` is set, or
- you picked a profile with `-p` or <kbd>P</kbd>.

A plain `AWS_PROFILE` doesn't count. It's usually your everyday profile,
and following it would send those credentials to whatever endpoint is set.

When requests fail, `--debug <FILE>` logs each one with the endpoint it
went to and the region it was signed for.
