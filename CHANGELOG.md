# Changelog

## Unreleased

- Links to other sites in the local UI tab open in your default browser. The
  Packages page's **Browse** button (the Coalesce Marketplace), docs links and
  other new-window links used to do nothing, because a webview may not open
  windows.

## 0.5.0

- TDBC connection profiles. The profile form has a new **TDBC** platform for
  `coa`'s `platform*` drivers: **ClickHouse** (username / password) and
  **Microsoft Fabric** (service principal). The driver you pick sets
  `platformKind` (`tdbc-clickhouse`, `tdbc-fabric`), narrows the auth choices,
  and relabels the host, port, catalog and schema fields with ClickHouse-
  or Fabric-specific hints. The profiles list shows these as e.g.
  "ClickHouse (TDBC)".
- Copy and paste work in the local UI tab on macOS: Cmd+C / V / X / A / Z and
  Cmd+Shift+Z used to do nothing inside it. The local proxy now runs, and adds
  its scripts, even when the theme is left to Coalesce.
- No more "Channel has been closed" error when VS Code shuts down while the
  local UI is running.
- BigQuery profiles can use **application default credentials**
  (`bigQueryAuthType=ApplicationDefault`), with an optional credentials file.

## 0.4.0

- Dark mode: the local Coalesce UI now follows the VS Code colour theme, and
  switches along with it. The new `coalesceServe.theme` setting can instead
  match the operating system (like Coalesce Desktop's View › Theme menu), fix
  light or dark, or leave the theme to your Coalesce user settings.

## 0.3.2

- Editor tab icons now use the official Coalesce logo: navy in light themes,
  white in dark themes.

## 0.3.1

- The source repository has moved to
  [Coalesce-Software-Inc/coalesce-local-vscode](https://github.com/Coalesce-Software-Inc/coalesce-local-vscode).

## 0.3.0

- Snowflake OAuth: a **Sign in / Sign out** button in the profile form, and
  optional client ID, client secret and redirect URI settings.
- New `coalesceServe.coaSource` setting: run the `coa` that ships inside
  Coalesce Desktop, so no separate CLI install is needed.

## 0.2.0

- Profile manager for `~/.coa/config`: list, create, edit and delete profiles,
  and edit the Coalesce Cloud settings.
- The selected profile is recorded in the repo's `workspace.yml`.
- Serves Coalesce Desktop's own UI when running its `coa` shim.
- Windows support.

## 0.1.0

- Side bar button that runs `coa serve` for the workspace and opens the
  Coalesce UI in an editor tab; closing the tab stops the server.
