import { useSyncExternalStore } from 'react'

import {
  getRoles,
  homePathForRoles,
  isAuthenticated,
} from '@/lib/session'

export interface PublicAuthState {
  ready: boolean
  authenticated: boolean
  homeHref: string
}

const SERVER_SNAPSHOT: PublicAuthState = {
  ready: false,
  authenticated: false,
  homeHref: '/dashboard',
}

let cachedKey = ''
let cachedSnapshot: PublicAuthState = SERVER_SNAPSHOT

function subscribe(): () => void {
  return () => {}
}

function getClientSnapshot(): PublicAuthState {
  const authenticated = isAuthenticated()
  const roles = getRoles()
  const key = `${authenticated}:${roles.join(',')}`
  if (key !== cachedKey) {
    cachedKey = key
    cachedSnapshot = {
      ready: true,
      authenticated,
      homeHref: homePathForRoles(roles),
    }
  }
  return cachedSnapshot
}

/**
 * Client-only auth snapshot for marketing chrome / CTAs. Roles cookie is
 * UX-only; the API still authorizes every request.
 */
export function usePublicAuth(): PublicAuthState {
  return useSyncExternalStore(
    subscribe,
    getClientSnapshot,
    () => SERVER_SNAPSHOT,
  )
}
