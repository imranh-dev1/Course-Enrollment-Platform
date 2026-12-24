import { Suspense } from "react";
import { RegisterForm } from "@/components/forms/register-form";
import { Footer } from "@/components/shared/footer";
import { Navbar } from "@/components/shared/navbar";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-10">
        <div className="w-full max-w-md">
          <Suspense
            fallback={
              <div className="rounded-2xl border bg-white p-6 shadow-sm">
                Loading...
              </div>
            }
          >
            <RegisterForm />
          </Suspense>
        </div>
      </main>
      <Footer />
    </div>
  );
}
