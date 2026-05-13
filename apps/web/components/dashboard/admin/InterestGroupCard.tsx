import React from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@workspace/ui/components/card"
import { Badge } from "@workspace/ui/components/badge"
import { UserAvatar } from "../../shared/UserAvatar"

interface User {
  firstName?: string
  lastName?: string
  email?: string
}

interface InterestGroup {
  interest: string
  count: number
  users: User[]
}

export function InterestGroupCard({ group }: { group: InterestGroup }) {
  return (
    <Card className="border-border/50 shadow-sm overflow-hidden">
      <CardHeader className="bg-primary/5 pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="capitalize">{group.interest}</CardTitle>
          <Badge variant="outline" className="bg-background">
            {group.count} {group.count === 1 ? 'user' : 'users'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-4">
        <div className="space-y-2">
          {group.users.map((u, i) => (
            <div key={i} className="flex items-center gap-2 text-sm">
              <UserAvatar 
                firstName={u.firstName} 
                lastName={u.lastName} 
                email={u.email} 
                size="sm" 
              />
              <span className="truncate">{u.firstName || ""} {u.lastName || u.email}</span>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
