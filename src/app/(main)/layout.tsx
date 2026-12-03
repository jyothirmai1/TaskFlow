
import Navbar from "@/src/components/layout/navbar";
import Footer from "@/src/components/layout/footer";
import { ToastProvider } from "@/src/components/ui/toast-provider";

export default function MainLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ToastProvider>
      <div className="flex min-h-screen flex-col">
        <Navbar />

        <main className="flex-1">
          {children}
        </main>

        <Footer />
      </div>
    </ToastProvider>
  );
}
