"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Search, Users } from "lucide-react";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/skeleton";
import { TableShell } from "@/components/shared/table-shell";
import { useToast } from "@/components/shared/toast";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getErrorMessage } from "@/lib/error-message";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/providers/auth-provider";
import {
  getAdminUsers,
  updateUserBlock,
  updateUserRole,
} from "@/services/admin.service";
import type { Role } from "@/types";

export default function AdminUsersPage() {
  const queryClient = useQueryClient();
  const { user: currentUser } = useAuth();
  const { success, error: showError } = useToast();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);

  const usersQuery = useQuery({
    queryKey: ["admin", "users", { search, role, page }],
    queryFn: () =>
      getAdminUsers({
        search: search || undefined,
        role: (role || undefined) as Role | undefined,
        page: String(page),
        limit: "10",
      }),
  });

  const refresh = () =>
    void queryClient.invalidateQueries({ queryKey: ["admin", "users"] });

  const roleMutation = useMutation({
    mutationFn: ({ id, nextRole }: { id: string; nextRole: Role }) =>
      updateUserRole(id, nextRole),
    onSuccess: (_res, { nextRole }) => {
      success(`Role updated to ${nextRole}.`);
      refresh();
    },
    onError: (error) =>
      showError(getErrorMessage(error, "Could not update role.")),
  });

  const blockMutation = useMutation({
    mutationFn: ({ id, isBlocked }: { id: string; isBlocked: boolean }) =>
      updateUserBlock(id, isBlocked),
    onSuccess: (_res, { isBlocked }) => {
      success(isBlocked ? "User blocked." : "User unblocked.");
      refresh();
    },
    onError: (error) =>
      showError(getErrorMessage(error, "Could not update block status.")),
  });

  const users = usersQuery.data?.data.items ?? [];
  const meta = usersQuery.data?.data.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Users"
        description="Change roles or block and unblock accounts."
      />

      <div className="surface grid gap-4 p-4 sm:grid-cols-3">
        <div>
          <Label htmlFor="admin-user-search">Search</Label>
          <div className="relative">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground"
              aria-hidden="true"
            />
            <Input
              id="admin-user-search"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search name or email..."
              className="pl-9"
            />
          </div>
        </div>
        <div>
          <Label htmlFor="admin-user-role">Role</Label>
          <Select
            id="admin-user-role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
          >
            <option value="">All roles</option>
            <option value="STUDENT">Student</option>
            <option value="INSTRUCTOR">Instructor</option>
            <option value="ADMIN">Admin</option>
          </Select>
        </div>
        <p className="self-end pb-2.5 text-sm text-muted-foreground">
          {meta?.total ?? 0} users
        </p>
      </div>

      {usersQuery.isLoading ? (
        <TableSkeleton rows={6} />
      ) : usersQuery.isError ? (
        <ErrorState
          message={getErrorMessage(usersQuery.error, "Failed to load users.")}
          onRetry={() => void usersQuery.refetch()}
        />
      ) : users.length === 0 ? (
        <EmptyState
          icon={Users}
          title="No users found"
          description="Try changing your search or role filter."
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <th className="table-head">Name</th>
              <th className="table-head">Email</th>
              <th className="table-head">Role</th>
              <th className="table-head">Status</th>
              <th className="table-head">Joined</th>
              <th className="table-head">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((item) => {
              const isSelf = item.id === currentUser?.id;
              return (
                <tr
                  key={item.id}
                  className="border-b border-border last:border-b-0 hover:bg-muted/30"
                >
                  <td className="table-cell font-medium">
                    {item.name}{" "}
                    {isSelf ? (
                      <span className="text-xs font-normal text-muted-foreground">
                        (you)
                      </span>
                    ) : null}
                  </td>
                  <td className="table-cell text-muted-foreground">
                    {item.email}
                  </td>
                  <td className="table-cell">
                    <Select
                      aria-label={`Role for ${item.name}`}
                      value={item.role}
                      disabled={isSelf || roleMutation.isPending}
                      onChange={(e) =>
                        roleMutation.mutate({
                          id: item.id,
                          nextRole: e.target.value as Role,
                        })
                      }
                      className="h-8 w-36 text-xs"
                    >
                      <option value="STUDENT">STUDENT</option>
                      <option value="INSTRUCTOR">INSTRUCTOR</option>
                      <option value="ADMIN">ADMIN</option>
                    </Select>
                  </td>
                  <td className="table-cell">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                        item.isBlocked
                          ? "bg-red-50 text-red-700"
                          : "bg-emerald-50 text-emerald-700"
                      }`}
                    >
                      {item.isBlocked ? "BLOCKED" : "ACTIVE"}
                    </span>
                  </td>
                  <td className="table-cell text-muted-foreground">
                    {formatDate(item.createdAt)}
                  </td>
                  <td className="table-cell">
                    <button
                      type="button"
                      disabled={isSelf || blockMutation.isPending}
                      onClick={() =>
                        blockMutation.mutate({
                          id: item.id,
                          isBlocked: !item.isBlocked,
                        })
                      }
                      className={`text-sm font-medium hover:underline disabled:opacity-50 ${
                        item.isBlocked ? "text-primary" : "text-red-600"
                      }`}
                    >
                      {item.isBlocked ? "Unblock" : "Block"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </TableShell>
      )}

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
