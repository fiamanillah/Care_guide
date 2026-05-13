import React from "react"
import { cn } from "@workspace/ui/lib/utils"

interface UserAvatarProps {
  firstName?: string
  lastName?: string
  email?: string
  className?: string
  size?: "sm" | "md" | "lg"
}

export function UserAvatar({ 
  firstName, 
  lastName, 
  email, 
  className, 
  size = "md" 
}: UserAvatarProps) {
  const initials = (
    (firstName?.[0] || email?.[0] || "?").toUpperCase() + 
    (lastName?.[0] || "").toUpperCase()
  )

  const sizeClasses = {
    sm: "h-6 w-6 text-[10px]",
    md: "h-8 w-8 text-xs",
    lg: "h-16 w-16 text-2xl"
  }

  return (
    <div className={cn(
      "rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary shrink-0",
      sizeClasses[size],
      className
    )}>
      {initials}
    </div>
  )
}
