# Permissions — example Toolkit plugin

Shows how a plugin brings its **own rights and roles** and gates its API on them. Everything else a
plugin can do (database, streaming, DataGrid, theming) is in [`../example-hello/`](../example-hello/).

## Build

```bash
cd plugin-kit/example-permissions
npm install
npm run validate       # checks plugin.json incl. rights and roles, no build needed
npm run typecheck
npm run pack           # both halves, then package -> permissions-1.0.0.zip
npm run stage          # both halves, expanded into ../../.plugins-dev/permissions/ for local dev
```

## How it works

1. **`plugin.json` declares the rights and roles.**
   - `rights`: `ReadData` and `WriteData`. The host checks them as `permissions.ReadData` and
     `permissions.WriteData` (`{id}.{key}`).
   - `roles`: `Viewer` grants `ReadData`. `Editor` grants `ReadData` and `WriteData`. A role can grant
     only rights from this plugin's own `rights` list.
   - `name` of a right or role is a literal or an `{id}.`-prefixed translation key (used here).
2. **The API checks the rights** — `server/Controllers/DataController.cs`:

   | Endpoint | Right | Roles |
   |---|---|---|
   | `GET  api/plugins/permissions/data` | `permissions.ReadData` | Viewer, Editor |
   | `POST api/plugins/permissions/data` | `permissions.WriteData` | Editor |

   `[RequireRight(...)]` answers 403 when the user does not hold the right. Without it, an endpoint
   only requires a signed-in user.
3. **The frontend only hides** — `src/`:
   - The menu entry has `right: 'permissions.ReadData'`. The host hides the entry and redirects a typed
     URL for a user without the right.
   - `useAuth().can('permissions.WriteData')` shows or hides the save input.
   - Hiding protects nothing. The API check in step 2 protects the data.
4. **An administrator assigns the roles.** After install, Administration → General → Permissions
   shows "Viewer (permissions)" and "Editor (permissions)". Map Keycloak groups to them there. The
   Toolkit Admin role holds every plugin right.

## Try it

- A user in a group mapped to **Viewer** sees the page and the data, but no save input. A direct
  `POST` returns 403.
- A user in a group mapped to **Editor** can also save.
- A user with neither role does not see the menu entry, and `GET` returns 403.

Full contract: [github.com/caxperts/Toolkit.Plugins.Examples](https://github.com/caxperts/Toolkit.Plugins.Examples).
