'use client'

import { useEffect, useState } from 'react'

import { useCurrentUser } from '@/components/auth/current-user-provider'
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar'
import { fetchUserAvatarObjectUrl } from '@/lib/api-client'
import type { AuthUser } from '@/lib/auth'
import { initials } from '@/lib/user-display'
import { cn } from '@/lib/utils'

interface UserAvatarProps {
  user: Pick<AuthUser, 'id' | 'email' | 'fullName' | 'hasAvatar'>
  size?: 'sm' | 'default' | 'lg'
  className?: string
}

export function UserAvatar({
  user,
  size = 'default',
  className,
}: UserAvatarProps) {
  const { user: currentUser, avatarUrl: currentAvatarUrl } = useCurrentUser()
  const [remoteUrl, setRemoteUrl] = useState<string | null>(null)

  const isCurrentUser = currentUser?.id === user.id
  const displayUser = isCurrentUser && currentUser ? currentUser : user
  const imageUrl = isCurrentUser ? currentAvatarUrl : remoteUrl

  useEffect(() => {
    if (isCurrentUser) return
    if (!user.hasAvatar) {
      const t = window.setTimeout(() => setRemoteUrl(null), 0)
      return () => window.clearTimeout(t)
    }

    let cancelled = false
    let objectUrl: string | null = null

    void fetchUserAvatarObjectUrl(user.id).then((url) => {
      if (cancelled) {
        if (url) URL.revokeObjectURL(url)
        return
      }
      objectUrl = url
      setRemoteUrl(url)
    })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [isCurrentUser, user.hasAvatar, user.id])

  return (
    <Avatar size={size} className={cn('bg-primary-wash', className)}>
      {imageUrl ? <AvatarImage src={imageUrl} alt="" /> : null}
      <AvatarFallback className="bg-primary-wash font-semibold text-primary-strong">
        {initials(displayUser)}
      </AvatarFallback>
    </Avatar>
  )
}
