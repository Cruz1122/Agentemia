/**
 * Layout protegido para rutas de la aplicación.
 * Author: Camilo Cruz
 * Version: 0.1.0
 */
import { requireAuth } from "@/lib/api/auth-server";
import { UserProvider } from "@/context/UserContext";
import { SidebarProvider } from "@/components/layout/SidebarContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { SidebarToggle } from "@/components/layout/SidebarToggle";
import { SidebarContentWrapper } from "@/components/layout/SidebarContentWrapper";

export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await requireAuth();

  return (
    <UserProvider initialUser={user}>
      <SidebarProvider>
        <Sidebar />
        <SidebarToggle />
        <SidebarContentWrapper>
          {children}
        </SidebarContentWrapper>
      </SidebarProvider>
    </UserProvider>
  );
}

