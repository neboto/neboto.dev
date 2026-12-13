+++
title = "Multi-account"
description = "Profiles, assuming into Organizations member accounts, and why an assumed session cannot mutate."
weight = 60
+++

## Profiles

<kbd>P</kbd> switches AWS profile, read from `~/.aws/config` and
`~/.aws/credentials`. Every client is rebuilt and every cache cleared, so
the next load is against the new account. The active profile shows in the
top bar. The region stays the same, unless the profile's own region is in
another partition (below).

## China regions

`cn-north-1` and `cn-northwest-1` are in their own partition, `aws-cn`,
and China credentials are refused anywhere else. So regions never cross a
partition:

- <kbd>P</kbd> or `-p` with a profile whose region is in China lands in
  that region (`Switched to profile china, in cn-north-1 (aws-cn
  partition)`), and switching back to a commercial profile lands in its
  region. Within one partition, <kbd>P</kbd> keeps the current region.
- <kbd>R</kbd> lists only the current partition's regions.
- A `default_region` in the other partition is skipped at startup, with a
  warning. `-r` still wins.

Global services use their China home: Cost Explorer, Budgets, CloudFront
and Health in `cn-northwest-1`, Trusted Advisor's checks in `cn-north-1`.
Services China doesn't offer (Global Accelerator, Invoices, Bedrock,
Bedrock AgentCore, Control Tower) say so without making a request.
<kbd>o</kbd> opens `console.amazonaws.cn`, and <kbd>s</kbd> assumes the
member role with China's `ReadOnlyAccess` session policy.

GovCloud isn't supported yet: a GovCloud profile stays in the current
region and says so.

## Assume into a member account

<kbd>s</kbd> on an Organizations account row (`@orgs`) assumes a role into
that member account and re-points the whole app at it. While assumed, the
tab bar shows a `⇄ name (id)` badge, and exiting lands you back on the
account list, so *assume → inspect → exit → next account* is a tight loop.

Configure the role name with `org_access_role` (default
`OrganizationAccountAccessRole`); a list under `org_access_roles` opens a
picker.

<kbd>P</kbd> also offers **assume by account id**, for hopping to an account
you cannot enumerate with `organizations:ListAccounts`.

## Resources shared in from another account

A transit gateway shared through RAM, a shared VPC or subnet, a resolver
rule, a prefix list or a Redshift snapshot from another account is marked
`⇄ shared` in the list and `⇄ shared from <owner>` in the pane header.
Your own resources get no mark. Where AWS shows a non-owner less (a shared
transit gateway's attachments and route tables), the tab says so in one
line instead of looking empty.

## History and bookmarks across accounts

Every history entry and bookmark remembers the account it was saved in.
<kbd>Backspace</kbd>, <kbd>Ctrl-F</kbd> or a bookmark from another account
switches profile (and assumes the member role) to get back, then opens the
place only once the new credentials reach that account. The jump list and
bookmarks name the account next to the region:
`· prod (111122223333) · ap-southeast-2`.

It's the account that counts, not the profile name: a place saved under one
profile opens directly in any session for the same account.
`AWS_PROFILE=prod neboto` counts as profile `prod`.

Credentials with no profile name (keys exported in the shell,
`aws-vault exec`, an instance role) can be returned to within a run: once
you've switched away, <kbd>P</kbd> offers *startup credentials*. They can't
be returned to from a later run, because neboto never stores credentials.
A bookmark saved under another run's keys opens only when you start neboto
with credentials for that account. Otherwise neboto says so and names both
accounts, rather than opening a same-named resource in the account you're
in now.

## The read-only guarantee holds across accounts

Every assumed session is scoped with the AWS-managed `ReadOnlyAccess`
**session policy**. Even if the underlying role is an administrator, the
credentials neboto holds cannot mutate anything. This is the reason neboto
stays read-only as a design constraint: a write action would either fail
silently cross-account or force that guarantee to be weakened.

SSM and ECS Exec sessions (<kbd>s</kbd> on an instance or task) are off
while you're assumed into a member account. The `aws` CLI they launch can't
carry neboto's assumed, read-only-scoped session, so it would run as your
base profile instead, in the wrong account. Exit the role from the profile picker (<kbd>P</kbd>)
first.

## Macros for the routine

`@orgs → Accounts → that account → assume → @sh` is a routine. Press
<kbd>,</kbd>, <kbd>n</kbd> to record it once, name it, and replay it with one
key or from the command line with `--macro NAME`. Macros record the
*meaning* of each step (the account you selected, the service you switched
to) rather than raw keystrokes, so they survive a reordered list.
