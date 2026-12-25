"use client";

import { useQuery } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/skeleton";
import { TableShell } from "@/components/shared/table-shell";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { getErrorMessage } from "@/lib/error-message";
import { formatCurrency, formatDate } from "@/lib/format";
import { getAdminPayments } from "@/services/payment.service";

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);

  const paymentsQuery = useQuery({
    queryKey: ["admin", "payments", { status, page }],
    queryFn: () =>
      getAdminPayments({
        status: status || undefined,
        page: String(page),
        limit: "10",
      }),
  });

  const payments = paymentsQuery.data?.data.items ?? [];
  const meta = paymentsQuery.data?.data.meta;

  return (
    <div className="space-y-6">
      <PageHeader
        title="All Payments"
        description="Payment records created through Stripe checkout."
      />

      <div className="surface flex flex-wrap items-end gap-4 p-4">
        <div>
          <Label htmlFor="admin-payment-status">Filter by status</Label>
          <Select
            id="admin-payment-status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="w-48"
          >
            <option value="">All statuses</option>
            <option value="PENDING">PENDING</option>
            <option value="SUCCESS">SUCCESS</option>
            <option value="FAILED">FAILED</option>
            <option value="REFUNDED">REFUNDED</option>
          </Select>
        </div>
        <p className="pb-2.5 text-sm text-muted-foreground">
          {meta?.total ?? 0} payments
        </p>
      </div>

      {paymentsQuery.isLoading ? (
        <TableSkeleton rows={6} />
      ) : paymentsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            paymentsQuery.error,
            "Failed to load payments.",
          )}
          onRetry={() => void paymentsQuery.refetch()}
        />
      ) : payments.length === 0 ? (
        <EmptyState
          icon={CreditCard}
          title="No payments found"
          description="Try changing your status filter."
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <th className="table-head">Student</th>
              <th className="table-head">Course</th>
              <th className="table-head">Amount</th>
              <th className="table-head">Payment</th>
              <th className="table-head">Enrollment</th>
              <th className="table-head">Date</th>
            </tr>
          </thead>
          <tbody>
            {payments.map((payment) => (
              <tr
                key={payment.id}
                className="border-b border-border last:border-b-0 hover:bg-muted/30"
              >
                <td className="table-cell font-medium">
                  {payment.student?.name ?? "Student"}
                </td>
                <td className="table-cell text-muted-foreground">
                  {payment.enrollment?.course?.title ?? "Course"}
                </td>
                <td className="table-cell">
                  {formatCurrency(payment.amount)}{" "}
                  <span className="text-xs text-muted-foreground uppercase">
                    {payment.currency}
                  </span>
                </td>
                <td className="table-cell">
                  <StatusBadge status={payment.status} />
                </td>
                <td className="table-cell">
                  {payment.enrollment ? (
                    <StatusBadge status={payment.enrollment.status} />
                  ) : (
                    <span className="text-muted-foreground">-</span>
                  )}
                </td>
                <td className="table-cell text-muted-foreground">
                  {formatDate(payment.createdAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </TableShell>
      )}

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
