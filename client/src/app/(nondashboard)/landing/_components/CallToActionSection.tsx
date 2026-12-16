import Link from "next/link";

import Reveal from "./Reveal";
import { Button } from "@/components/ui/button";

const CallToActionSection = () => {
    return (
        <section className="bg-secondary-800 px-5 py-20 text-primary-800 sm:px-8 lg:py-24">
            <Reveal className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-8">
                <h2 className="max-w-2xl text-4xl font-bold tracking-tight text-balance sm:text-6xl">Your next front door starts here</h2>
                <div className="flex flex-wrap gap-3">
                    <Button asChild className="h-13 rounded-full bg-primary-800 px-8 text-base font-bold hover:bg-primary-700">
                        <Link href="/search">Browse homes</Link>
                    </Button>
                    <Button asChild variant="outline" className="h-13 rounded-full border-primary-800 bg-transparent px-8 text-base font-bold shadow-none hover:bg-white/30">
                        <Link href="/signup">Create an account</Link>
                    </Button>
                </div>
            </Reveal>
        </section>
    );
};

export default CallToActionSection;
