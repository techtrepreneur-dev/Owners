"use client";

import Link from "next/link";
import { Plus, Search } from "lucide-react";

import UserMenu from "./UserMenu";
import { Button } from "./ui/button";
import { SidebarTrigger } from "./ui/sidebar";
import type { userResponseType } from "@/utils/types";

/** Top bar of the signed-in pages: sidebar button, main action, account menu. */
export default function DashboardTopbar({ user }: { user?: userResponseType }) {
    const isManager = user?.role?.toLowerCase() === "manager";

    return (
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 bg-primary-100/90 px-4 backdrop-blur md:rounded-t-2xl md:px-7">
            <div className="flex min-w-0 items-center gap-3">
                <SidebarTrigger className="size-10 rounded-full bg-white shadow-xs hover:bg-white hover:text-primary-800" />
                {user && (
                    <p className="hidden truncate text-sm text-muted-foreground sm:block">
                        Welcome back, <span className="font-bold text-primary-700">{user.firstName}</span>
                    </p>
                )}
            </div>

            {user && (
                <div className="flex items-center gap-4">
                    <Button asChild className="py-5! px-1.5 rounded-full md:pr-1.5! md:pl-4! font-bold">
                        <Link href={isManager ? "/managers/newproperty" : "/search"}>
                            <span className='hidden md:block'>{isManager ? "Add property" : "Search properties"}</span>
                            <span className="flex size-7 items-center justify-center rounded-full bg-secondary-800 text-primary-800">
                                {isManager ? <Plus /> : <Search />}
                            </span>
                        </Link>
                    </Button>
                    <UserMenu user={user} />
                </div>
            )}
        </header>
    );
}
