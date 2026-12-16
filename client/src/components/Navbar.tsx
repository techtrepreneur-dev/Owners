"use client";

import Link from "next/link";

import Logo from "./Logo";
import UserMenu from "./UserMenu";
import { Button } from "./ui/button";
import useMe from "@/hooks/auth/useMe";
import { NAVBAR_HEIGHT } from "@/lib/constants";

const links = [
    { label: "Browse homes", href: "/search" },
    { label: "How it works", href: "/landing#how-it-works" },
    { label: "For owners", href: "/landing#for-owners" },
    { label: "FAQ", href: "/landing#faq" },
];

/** Top bar of the public pages. The signed-in pages use DashboardTopbar. */
const Navbar = () => {
    // signed out = no user (the 401 is expected here)
    const { data: me } = useMe();
    const authUser = me?.data;

    return (
        <header
            className="fixed top-0 left-0 z-50 w-full bg-primary-800 text-white"
            style={{ height: `${NAVBAR_HEIGHT}px` }}
        >
            <div className="mx-auto flex h-full max-w-7xl items-center justify-between px-5 sm:px-8">
                <Logo />

                <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
                    {links.map((link) => (
                        <Link key={link.href} href={link.href} className="text-sm font-semibold text-primary-300 transition-colors hover:text-white">
                            {link.label}
                        </Link>
                    ))}
                </nav>

                <div className="flex items-center gap-2 sm:gap-3">
                    {authUser ? (
                        <UserMenu user={authUser} />
                    ) : (
                        <>
                            <Button asChild variant="ghost" className="rounded-full font-bold text-white hover:bg-white/10 hover:text-white">
                                <Link href="/signin">Sign In</Link>
                            </Button>
                            <Button asChild variant="secondary" className="rounded-full px-5 font-bold hover:bg-secondary-600">
                                <Link href="/signup">Sign Up</Link>
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Navbar;
