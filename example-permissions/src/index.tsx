import { definePlugin, PLUGIN_API_VERSION } from '@caxperts/toolkit-plugin-sdk'
import { PermissionsPage } from './PermissionsPage'
import './permissions.css'

export default definePlugin({
  id: 'permissions',
  name: 'Permissions Example',
  apiVersion: PLUGIN_API_VERSION,
  routes: [{ path: '', element: <PermissionsPage /> }],
  // `right` hides the entry — and the page, typed URL included — from a user without the right.
  // It only hides: the API checks the same right with [RequireRight].
  menu: [
    {
      path: '',
      label: 'permissions.Permissions Example',
      icon: 'lock',
      section: 'nav',
      order: 51,
      right: 'permissions.ReadData',
    },
  ],
})
