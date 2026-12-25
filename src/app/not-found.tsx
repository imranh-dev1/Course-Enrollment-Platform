import { Compass } from "lucide-react";
import Link from "next/link";
import { EmptyState } from "@/components/shared/empty-state";
import { Footer } from "@/components/shared/footer";
import { Navbar } from "@/components/shared/navbar";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex flex-1 items-center justify-center px-4 py-16">
        <div className="w-full max-w-lg">
          <EmptyState
            icon={Compass}
            title="Page not found (404)"
            description="The page you are looking for does not exist or may have been moved."
            action={
              <Link href="/">
                <Button>Back to Home</Button>
              </Link>
            }
          />
        </div>
      </main>
      <Footer />
    </div>
  );
}
