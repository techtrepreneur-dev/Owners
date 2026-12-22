import React from "react";

type HeaderProps = { title: string; subtitle?: string };

const Header = ({ title, subtitle }: HeaderProps) => {
    return (
        <div className="mb-6">
            <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{title}</h1>
            {subtitle && <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>}
        </div>
    );
};

export default Header;
