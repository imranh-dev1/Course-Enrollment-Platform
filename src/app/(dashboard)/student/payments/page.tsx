"use client";

import { useQuery } from "@tanstack/react-query";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { getErrorMessage } from "@/lib/error-message";
import { getMyPayments } from "@/services/payment.service";

export default function StudentPaymentsPage() {
  const paymentsQuery = useQuery({
    queryKey: ["payments", "my"],
    queryFn: getMyPayments,
  });

  const payments = paymentsQuery.data?.data.payments ?? [];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Payment History</h1>
        <p className="mt-1 text-slate-600">
          All payment attempts created for your enrollments.
        </p>
      </div>

      {paymentsQuery.isLoading ? (
        <PageLoading message="Loading payments..." />
      ) : null}
      {paymentsQuery.isError ? (
        <ErrorState
          message={getErrorMessage(
            paymentsQuery.error,
            "Failed to load payments.",
          )}
        />
      ) : payments.length === 0 ? (
        <EmptyState
          title="No payments yet"
          description="Payments appear here after you start checkout."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Enrollment</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {payment.enrollment?.course?.title ?? "Course"}
                  </td>
                  <td className="px-4 py-3">
                    ${Number(payment.amount).toFixed(2)}{" "}
                    {payment.currency.toUpperCase()}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={payment.status} />
                  </td>
                  <td className="px-4 py-3">
                    {payment.enrollment ? (
                      <StatusBadge status={payment.enrollment.status} />
                    ) : (
                      "—"
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-500">
                    {new Date(payment.createdAt).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
