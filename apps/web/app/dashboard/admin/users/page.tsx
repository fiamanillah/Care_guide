"use client"

import React, { useEffect, useState, useCallback } from "react"
import {
  Trash2,
  Loader2,
  Shield,
  User as UserIcon,
} from "lucide-react"
import { Button } from "@workspace/ui/components/button"
import { UserAvatar } from "@/components/shared/UserAvatar"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@workspace/ui/components/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@workspace/ui/components/table"
import { Badge } from "@workspace/ui/components/badge"
import { toast } from "sonner"
import { adminService } from "@/lib/admin-service"
import { User, UserRole } from "@/types/auth"

export default function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([])
  const [loading, setLoading] = useState(true)
  const [userPage, setUserPage] = useState(1)
  const [userTotalPages, setUserTotalPages] = useState(1)

  const fetchUsers = useCallback(async (p: number) => {
    setLoading(true)
    try {
      const result = await adminService.getAllUsers(p)
      setUsers(result.data)
      setUserTotalPages(result.meta.totalPages)
    } catch {
      toast.error("Failed to fetch users")
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchUsers(userPage)
  }, [userPage, fetchUsers])

  const handleDeleteUser = async (id: string) => {
    if (!confirm("Are you sure you want to delete this user?")) return
    try {
      await adminService.deleteUser(id)
      toast.success("User deleted successfully")
      fetchUsers(userPage)
    } catch {
      toast.error("Failed to delete user")
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            User Management
          </h1>
          <p className="text-muted-foreground">
            List and manage all registered users in the system.
          </p>
        </div>
      </div>

      <Card className="border-border/50 shadow-sm">
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="h-10 w-10 animate-spin text-primary" />
            </div>
          ) : (
            <>
              <Table>
                <TableHeader className="bg-muted/50">
                  <TableRow>
                    <TableHead className="pl-6">User</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Joined</TableHead>
                    <TableHead className="pr-6 text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map((u) => (
                    <TableRow
                      key={u.id}
                      className="transition-colors hover:bg-muted/30"
                    >
                      <TableCell className="pl-6">
                        <div className="flex items-center gap-3">
                          <UserAvatar
                            firstName={u.firstName}
                            lastName={u.lastName}
                            email={u.email}
                          />
                          <div className="flex flex-col">
                            <span className="font-semibold">
                              {u.firstName} {u.lastName}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {u.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            u.role === UserRole.admin ? "default" : "secondary"
                          }
                          className="font-medium"
                        >
                          {u.role === UserRole.admin ? (
                            <Shield className="mr-1.5 h-3 w-3" />
                          ) : (
                            <UserIcon className="mr-1.5 h-3 w-3" />
                          )}
                          {u.role}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-muted-foreground">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell className="pr-6 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                            onClick={() => handleDeleteUser(u.id)}
                            disabled={u.role === UserRole.admin}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-end space-x-2 border-t p-6">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setUserPage((p) => Math.max(1, p - 1))}
                  disabled={userPage === 1}
                >
                  Previous
                </Button>
                <div className="text-sm font-medium">
                  Page {userPage} of {userTotalPages}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setUserPage((p) => Math.min(userTotalPages, p + 1))
                  }
                  disabled={userPage === userTotalPages}
                >
                  Next
                </Button>
              </div>
            </>
          )}
        </CardContent>
      </Card>

    </div>
  )
}
