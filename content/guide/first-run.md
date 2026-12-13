+++
title = "First run"
description = "Credentials, region, the welcome splash, and the command-line flags."
weight = 20
+++

## No AWS account? Try the demo

```bash
neboto --demo
```

opens a made-up account, `acme-prod`, with a few problems planted in it: a
failed ECS deploy, SSH open to the world, a drifted CloudFormation stack, a
Lambda whose logs keep streaming. It uses no credentials and makes no network
calls, so it's also a safe way to learn the keys before pointing neboto at a
real account. The recordings on the home page were made with it.

## Credentials and region

neboto uses the standard AWS credential chain: environment variables,
`~/.aws/credentials`, `~/.aws/config` (SSO profiles, IAM roles), then an
instance or task role. If the `aws` CLI works in your shell, neboto works.

A `credential_process` that asks for something in the terminal works too:
`granted` with the `pass` keyring, say, where gpg's pinentry asks for your
passphrase. neboto runs it before the TUI starts. When it runs again later
(after <kbd>P</kbd>, or when the credentials expire), neboto steps aside
until the prompt is answered, then redraws.

The startup region comes from `AWS_DEFAULT_REGION` or the active profile;
an empty value counts as none. <kbd>R</kbd> switches region at runtime
without a restart; <kbd>P</kbd> switches profile. The China regions
(`cn-north-1`, `cn-northwest-1`) work too; see
[Multi-account](@/guide/multi-account.md#china-regions).

With `regions` set in the [configuration](@/guide/configuration.md), opening
<kbd>R</kbd> also lists the current service in each of those regions and
shows how many rows of the current tab each one has: `3` EC2 instances, or
`denied` where an SCP blocks the region. Those lists go into the cache, so
switching to one of them afterwards is instant. A region you haven't listed
shows nothing rather than `0`. Global services, and ones scoped by a toggle
(Cost, GuardDuty's severity, CloudTrail's query…), aren't counted.

The account needs read permissions for the services you browse. The quickest
correct answer is the AWS-managed `ReadOnlyAccess` policy; see
[Permissions](@/guide/permissions.md) for the narrower, auditable grant.

## The welcome splash

With no arguments and no `default_service` configured, neboto shows a welcome
splash and loads nothing until you pick a service, so startup is instant.
Press <kbd>S</kbd> for the service picker, or type <kbd>@</kbd> followed by a
prefix such as `ec2` and press <kbd>Enter</kbd>. With a mouse, click one of
the services under the logo (`@ec2`, `@s3`, `@lambda` …) or any row of the
menu. If no profile is set, a `⦿ no profile` badge at the top right opens the
profile picker.

Set `default_service` in the [config file](@/guide/configuration.md) to skip
the splash.

## Command line

Every flag overrides the config file for that run only.

| Flag | Effect |
|---|---|
| `-s`, `--service <SERVICE>` | Open a service on startup (`ec2`, `s3`, `@cw`, …) |
| `-r`, `--region <REGION>` | Start in this region |
| `-p`, `--profile <PROFILE>` | Use this named AWS profile |
| `-w`, `--watch` | Start in watch mode (auto-refresh) |
| `-m`, `--macro <NAME>` | Run a saved macro on startup |
| `--theme <THEME>` | Colour preset |
| `--endpoint-url <URL>` | Point at a local emulator |
| `--demo` | Browse a made-up account offline: no credentials, no network |
| `--debug <FILE>` | Log each AWS request (operation, URL, signing region, status, error) to a file for a bug report. Never credentials or bodies, but read it for account ids and names before sharing |
| `--banner` / `--no-banner` | Show or hide the ASCII banner |
| `--session-launch <MODE>` | Where SSM / ECS Exec sessions open: `auto`, `window` or `inline` |
| `--no-update-check` | Skip the daily check for a newer release |

## The screen

Top to bottom: the service strip with the region and profile badges, the
search bar, the sub-tabs for the current service, then the **list pane** on
the left and the **detail pane** on the right, and a status bar. The status
bar shows the key hints for what's selected, and always ends with
`: commands · ? help · q quit`. Any error is `y`-copyable from it;
<kbd>M</kbd> reviews past messages.

The detail pane opens on section 1, **Overview**: the resource's identity
and configuration. (The few panes with a single section call it
**Details**.) On security groups, network ACLs, route tables, transit
gateway route tables, target groups and hosted zones, the Overview also
answers the first question you'd ask: which rules are open to the internet,
where the default route goes, how many targets are healthy and why the
others aren't. The sections after it hold the full detail.

<kbd>l</kbd>, <kbd>→</kbd> or <kbd>Enter</kbd> moves from the list into the
detail pane; <kbd>h</kbd>, <kbd>←</kbd> or <kbd>Esc</kbd> comes back. That
spatial left-and-right is the whole navigation model.
