import Navbar from "@/components/Navbar";
import { NAVBAR_HEIGHT } from "@/lib/constants";

// Public pages: the navbar shows the user when signed in (it asks the API itself).
export default function Layout({ children }: { children: React.ReactNode }) {
    return (
        <div className="h-full w-full">
            <Navbar />
            <main
                className={`h-full flex w-full flex-col`}
                style={{ paddingTop: `${NAVBAR_HEIGHT}px` }}
            >
                {children}
            </main>
        </div>
    );
}
