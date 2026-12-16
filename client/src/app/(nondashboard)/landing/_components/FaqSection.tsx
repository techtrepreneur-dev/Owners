import { Plus } from "lucide-react";

// Answers describe what the app does today; keep them in step with it.
const questions = [
    {
        question: "Do I need an account to look around?",
        answer: "No. Anyone can search and open listings. You need a tenant account to save favorites or apply.",
    },
    {
        question: "When do I get the owner's contact?",
        answer: "As soon as your application is approved. Their phone number and email then show on your application.",
    },
    {
        question: "How do payments work?",
        answer: "Tenants pay a fee to apply and owners pay a fee to publish a listing. Both go through Paystack, and your application or listing goes ahead once the payment is confirmed.",
    },
    {
        question: "What does \"Engaged\" on a listing mean?",
        answer: "The owner or agent has already started accepting applications for that home. You can still look, but your chances are lower.",
    },
    {
        question: "Can I change or cancel my application?",
        answer: "Yes. You can edit your details or cancel it from the Applications page. Cancelling removes it for both you and the owner.",
    },
    {
        question: "I'm an agent, not the owner. Can I list?",
        answer: "Yes. Choose Agent/Owner when you sign up. Both use the same account and dashboard.",
    },
];

export default function FaqSection() {
    return (
        <section id="faq" className="scroll-mt-24 bg-white px-5 pb-20 sm:px-8 lg:pb-28">
            <div className="mx-auto grid max-w-7xl gap-10 lg:grid-cols-[1fr_2fr]">
                <h2 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">Questions, answered</h2>
                <div className="divide-y border-y">
                    {questions.map(({ question, answer }) => (
                        <details key={question} className="group">
                            <summary className="flex list-none items-center justify-between gap-6 py-5 text-lg font-bold [&::-webkit-details-marker]:hidden">
                                {question}
                                <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-100 transition group-open:rotate-45 group-open:bg-secondary-800">
                                    <Plus className="size-4.5" />
                                </span>
                            </summary>
                            <p className="max-w-2xl pb-6 text-muted-foreground">{answer}</p>
                        </details>
                    ))}
                </div>
            </div>
        </section>
    );
}
