"use client";

import { useQuery } from "@tanstack/react-query";
import { CreditCard } from "lucide-react";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageHeader } from "@/components/shared/page-header";
import { TableSkeleton } from "@/components/shared/skeleton";
import { TableShell } from "@/components/shared/table-shell";
import { getErrorMessage } from "@/lib/error-message";
import { formatCurrency, formatDate } from "@/lib/format";
import { getMyPayments } from "@/services/payment.service";

export default function StudentPaymentsPage() {
  const paymentsQuery = useQuery({
    queryKey: ["payments", "my"],
    queryFn: getMyPayments,
  });

  const payments = paymentsQuery.data?.data.payments ?? [];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Payment History"
        description="All payment attempts created for your enrollments."
      />

      {paymentsQuery.isLoading ? (
        <TableSkeleton rows={5} />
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
          title="No payments yet"
          description="Payments appear here after you start checkout for a course."
        />
      ) : (
        <TableShell>
          <thead>
            <tr>
              <th className="table-head">Course</th>
              <th className="table-head">Amount</th>
              <th className="table-head">Status</th>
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
    </div>
  );
}
