import Sidebar from "@/components/Sidebar";
import AuthGuard from "@/components/AuthGuard";
import PageTransition from "@/components/PageTransition";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <AuthGuard>
      <div className="flex min-h-screen bg-neutral-50">
        <Sidebar />
        <main className="flex-1 lg:ml-0 p-6 lg:p-8 overflow-auto">
          <PageTransition>{children}</PageTransition>
        </main>
      </div>
    </AuthGuard>
  );
}
