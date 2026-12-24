"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { getErrorMessage } from "@/lib/error-message";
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
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("");
  const [page, setPage] = useState(1);
  const [actionError, setActionError] = useState<string | null>(null);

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
    onSuccess: () => {
      setActionError(null);
      refresh();
    },
    onError: (error) =>
      setActionError(getErrorMessage(error, "Could not update role.")),
  });

  const blockMutation = useMutation({
    mutationFn: ({ id, isBlocked }: { id: string; isBlocked: boolean }) =>
      updateUserBlock(id, isBlocked),
    onSuccess: () => {
      setActionError(null);
      refresh();
    },
    onError: (error) =>
      setActionError(getErrorMessage(error, "Could not update block status.")),
  });

  const users = usersQuery.data?.data.items ?? [];
  const meta = usersQuery.data?.data.meta;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Users</h1>
        <p className="mt-1 text-slate-600">
          Change roles or block/unblock accounts.
        </p>
      </div>

      {actionError ? <ErrorState message={actionError} /> : null}

      <div className="grid gap-3 rounded-xl border bg-white p-4 shadow-sm sm:grid-cols-3">
        <input
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          placeholder="Search name or email..."
          className="rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        />
        <select
          value={role}
          onChange={(e) => {
            setRole(e.target.value);
            setPage(1);
          }}
          className="rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        >
          <option value="">All roles</option>
          <option value="STUDENT">STUDENT</option>
          <option value="INSTRUCTOR">INSTRUCTOR</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <p className="self-center text-sm text-slate-500">
          {meta?.total ?? 0} users
        </p>
      </div>

      {usersQuery.isLoading ? <PageLoading message="Loading users..." /> : null}
      {usersQuery.isError ? (
        <ErrorState
          message={getErrorMessage(usersQuery.error, "Failed to load users.")}
        />
      ) : users.length === 0 ? (
        <EmptyState
          title="No users found"
          description="Try changing your search or filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Joined</th>
                <th className="px-4 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((item) => {
                const isSelf = item.id === currentUser?.id;
                return (
                  <tr key={item.id} className="border-b last:border-b-0">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {item.name}{" "}
                      {isSelf ? (
                        <span className="text-xs text-slate-500">(you)</span>
                      ) : null}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{item.email}</td>
                    <td className="px-4 py-3">
                      <select
                        value={item.role}
                        disabled={isSelf || roleMutation.isPending}
                        onChange={(e) =>
                          roleMutation.mutate({
                            id: item.id,
                            nextRole: e.target.value as Role,
                          })
                        }
                        className="rounded-md border px-2 py-1 text-sm disabled:opacity-50"
                      >
                        <option value="STUDENT">STUDENT</option>
                        <option value="INSTRUCTOR">INSTRUCTOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-block rounded-full px-2.5 py-1 text-xs font-medium ${
                          item.isBlocked
                            ? "bg-red-50 text-red-700"
                            : "bg-green-50 text-green-700"
                        }`}
                      >
                        {item.isBlocked ? "BLOCKED" : "ACTIVE"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : "—"}
                    </td>
                    <td className="px-4 py-3">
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
                          item.isBlocked ? "text-teal-700" : "text-red-600"
                        }`}
                      >
                        {item.isBlocked ? "Unblock" : "Block"}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
