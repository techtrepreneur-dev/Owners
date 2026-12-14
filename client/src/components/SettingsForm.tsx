"use client"
import { Loader2 } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'

import useUpdateManager from '@/hooks/managers/useUpdateManager'
import useUpdateTenant from '@/hooks/tenants/useUpdateTenant'
import type { userResponseType } from '@/utils/types'
import { settingsSchema, type SettingsFormValues } from '@/validations/user-validation'

export default function SettingsForm({ user }: { user: userResponseType }) {
    const { mutate: updateTenant, isPending: isTenantPending } = useUpdateTenant()
    const { mutate: updateManager, isPending: isManagerPending } = useUpdateManager()
    const isLoading = isTenantPending || isManagerPending

    const { register, handleSubmit, formState: { errors } } = useForm<SettingsFormValues>({
        resolver: zodResolver(settingsSchema),
        defaultValues: { firstName: user.firstName, lastName: user.lastName, phone: user.phone },
    })

    const onSubmit = (values: SettingsFormValues) => {
        const payload = { id: user.id, ...values }
        if (user.role === "manager") updateManager(payload)
        else updateTenant(payload)
    }

    return (
        <div className='bg-white rounded-lg p-5'>
            <form onSubmit={handleSubmit(onSubmit)} className='w-full'>
                <div className='mb-3'>
                    <div className='font-semibold text-sm mb-0.5 text-primary-600'>First Name</div>
                    <input type="text" {...register("firstName")} className='border p-[5] w-full rounded border-primary-200' placeholder='First name' />
                    <p className="text-xs text-red-500 font-semiboldy">{errors.firstName?.message}</p>
                </div>
                <div className='mb-3'>
                    <div className='font-semibold text-sm mb-0.5 text-primary-600'>Last Name</div>
                    <input type="text" {...register("lastName")} className='border p-[5] w-full rounded border-primary-200' placeholder='Last name' />
                    <p className="text-xs text-red-500 font-semiboldy">{errors.lastName?.message}</p>
                </div>
                <div className='mb-3'>
                    <div className='font-semibold text-sm mb-0.5 text-primary-600'>Email</div>
                    <input type="email" value={user.email} className='border p-[5] w-full rounded border-primary-200 bg-gray-50' placeholder='email' readOnly />
                </div>
                <div className='mb-3'>
                    <div className='font-semibold text-sm mb-0.5 text-primary-600'>Phone Number</div>
                    <input type="text" {...register("phone")} className='border p-[5] w-full rounded border-primary-200' placeholder='Phone  number' />
                    <p className="text-xs text-red-500 font-semiboldy">{errors.phone?.message}</p>
                </div>
                <div className='flex justify-end'>
                    <button type="submit" disabled={isLoading} className='rounded bg-secondary-600 text-white p-2 cursor-pointer'>{isLoading ? <Loader2 className='animate-spin' /> : "Save changes"} </button>
                </div>
            </form>
        </div>
    )
}
