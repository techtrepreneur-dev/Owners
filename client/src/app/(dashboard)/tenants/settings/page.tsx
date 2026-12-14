"use client"

import SettingsForm from '@/components/SettingsForm'
import Loading from '@/components/Loading'
import useMe from '@/hooks/auth/useMe'

export default function Page() {
    const { data: me } = useMe()
    const user = me?.data

    return (
        <div className='flex justify-center'>
            <div className="w-full md:w-4/6">
                <div className='mb-2'>
                    <div className='text-2xl font-semibold'>Tenants Settings</div>
                    <p className='text-primary-500'>Manage your secure preference and personal information</p>
                </div>
                {user ? <SettingsForm user={user} /> : <Loading />}
            </div>
        </div>
    )
}
