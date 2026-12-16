import { redirect } from "next/navigation";

// The home page is the landing page.
export default function Page() {
    redirect("/landing");
}
