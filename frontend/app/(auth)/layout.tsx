/**
 * Layout común para páginas de autenticación.
 * 
 * Author: @Cruz1122
 * Version: 0.1.0
 */
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Auth - Agentemia",
    description: "Inicia sesión o regístrate en Agentemia",
};

export default function AuthLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return <>{children}</>;
}
