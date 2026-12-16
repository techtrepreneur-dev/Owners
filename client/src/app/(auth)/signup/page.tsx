import AuthShell from '@/components/auth/AuthShell'
import { SignUpForm } from '@/components/auth/SignUpForm'

export default function page() {
    return (
        <AuthShell wide title="Create your account" subtitle="One account to find a home, or to rent one out.">
            <SignUpForm />
        </AuthShell>
    )
}
