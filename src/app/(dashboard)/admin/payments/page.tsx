"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Pagination } from "@/components/dashboard/pagination";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { EmptyState } from "@/components/shared/empty-state";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoading } from "@/components/shared/page-loading";
import { getErrorMessage } from "@/lib/error-message";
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
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">All Payments</h1>
        <p className="mt-1 text-slate-600">
          Payment records created through Stripe checkout.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-xl border bg-white p-4 shadow-sm">
        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="rounded-md border px-3 py-2 text-sm outline-none focus:border-teal-500"
        >
          <option value="">All statuses</option>
          <option value="PENDING">PENDING</option>
          <option value="SUCCESS">SUCCESS</option>
          <option value="FAILED">FAILED</option>
          <option value="REFUNDED">REFUNDED</option>
        </select>
        <p className="text-sm text-slate-500">{meta?.total ?? 0} payments</p>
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
          title="No payments found"
          description="Try changing your filter."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="border-b bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Student</th>
                <th className="px-4 py-3">Course</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Enrollment</th>
                <th className="px-4 py-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {payments.map((payment) => (
                <tr key={payment.id} className="border-b last:border-b-0">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {payment.student?.name ?? "Student"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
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

      <Pagination meta={meta} onPageChange={setPage} />
    </div>
  );
}
