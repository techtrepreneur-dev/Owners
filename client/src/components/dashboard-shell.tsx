"use client";

import Navbar from "@/components/Navbar";
import Sidebar from "@/components/AppSidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import useMe from "@/hooks/auth/useMe";
import { NAVBAR_HEIGHT } from "@/lib/constants";

// Navbar + role sidebar around the signed-in pages (inside AuthGuard, so the user is there).
export function DashboardShell({ children }: { children: React.ReactNode }) {
    const { data: me } = useMe();

    return (
        <SidebarProvider>
            <div className="min-h-screen  w-full">
                <Navbar />
                <div style={{ marginTop: `${NAVBAR_HEIGHT}px` }}>
                    <main className="flex">
                        <Sidebar userType={me?.data?.role?.toLowerCase()} />
                        <div className="grow w-full transition-all duration-300 p-5">
                            {children}
                        </div>
                    </main>
                </div>
            </div>
        </SidebarProvider>
    );
}
