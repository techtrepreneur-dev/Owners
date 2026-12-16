import Link from "next/link";

import Logo from "./Logo";

const groups = [
    { title: "Tenants", links: [["Browse homes", "/search"], ["Your favorites", "/tenants/favorites"], ["Your applications", "/tenants/applications"]] },
    { title: "Owners", links: [["Why list here", "/landing#for-owners"], ["Add a property", "/managers/newproperty"], ["Dashboard", "/managers/dashboard"]] },
    { title: "Help", links: [["How it works", "/landing#how-it-works"], ["FAQ", "/landing#faq"], ["Reset password", "/forget-password"]] },
];

const FooterSection = () => {
    return (
        <footer className="bg-primary-800 px-5 pt-16 pb-8 text-white sm:px-8">
            <div className="mx-auto max-w-7xl">
                <div className="grid gap-12 md:grid-cols-[2fr_3fr]">
                    <div>
                        <Logo />
                        <p className="mt-4 max-w-xs text-primary-300">Homes for rent, from the people who own and manage them.</p>
                    </div>
                    <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-3">
                        {groups.map((group) => (
                            <div key={group.title}>
                                <h2 className="text-sm font-bold text-secondary-800">{group.title}</h2>
                                <ul className="mt-4 space-y-3 text-sm">
                                    {group.links.map(([label, href]) => (
                                        <li key={href}><Link href={href} className="text-primary-300 transition-colors hover:text-white">{label}</Link></li>
                                    ))}
                                </ul>
                            </div>
                        ))}
                    </nav>
                </div>
                <p className="mt-14 border-t border-white/10 pt-6 text-sm text-primary-400">© {new Date().getFullYear()} Owners. All rights reserved.</p>
            </div>
        </footer>
    );
};

export default FooterSection;
