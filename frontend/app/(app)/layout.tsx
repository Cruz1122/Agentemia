/**
 * Layout protegido para rutas de la aplicación.
 * Author: Camilo Cruz
 * Version: 0.1.0
 */
import { requireAuth } from "@/lib/api/auth-server";
import { UserProvider } from "@/context/UserContext";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireAuth();

  return (
    <UserProvider initialUser={user}>
      {children}
    </UserProvider>
  );
}
