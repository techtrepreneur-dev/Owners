import { Suspense } from 'react'

import AuthShell from '@/components/auth/AuthShell'
import SignInForm from '@/components/auth/SignInForm'

export default function page() {
    return (
        <AuthShell title="Welcome back" subtitle="Sign in to pick up where you left off.">
            {/* SignInForm reads ?next= */}
            <Suspense>
                <SignInForm />
            </Suspense>
        </AuthShell>
    )
}
