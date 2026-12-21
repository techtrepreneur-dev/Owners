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
        <div className='rounded-2xl bg-white p-5 sm:p-6'>
            <form onSubmit={handleSubmit(onSubmit)} className='w-full'>
                <label className='mb-4 block'>
                    <div className='font-semibold text-sm mb-0.5 text-primary-600'>First Name</div>
                    <input type="text" {...register("firstName")} className='h-11 w-full rounded-xl border border-primary-300 px-4 outline-none transition focus:border-primary-700 focus:ring-3 focus:ring-secondary-800/40' placeholder='First name' />
                    <p className="text-xs text-red-500 font-semiboldy">{errors.firstName?.message}</p>
                </label>
                <label className='mb-4 block'>
                    <div className='font-semibold text-sm mb-0.5 text-primary-600'>Last Name</div>
                    <input type="text" {...register("lastName")} className='h-11 w-full rounded-xl border border-primary-300 px-4 outline-none transition focus:border-primary-700 focus:ring-3 focus:ring-secondary-800/40' placeholder='Last name' />
                    <p className="text-xs text-red-500 font-semiboldy">{errors.lastName?.message}</p>
                </label>
                <label className='mb-4 block'>
                    <div className='font-semibold text-sm mb-0.5 text-primary-600'>Email</div>
                    <input type="email" value={user.email} className='h-11 w-full rounded-xl border border-primary-300 bg-primary-100 px-4 outline-none' placeholder='email' readOnly />
                </label>
                <label className='mb-4 block'>
                    <div className='font-semibold text-sm mb-0.5 text-primary-600'>Phone Number</div>
                    <input type="text" {...register("phone")} className='h-11 w-full rounded-xl border border-primary-300 px-4 outline-none transition focus:border-primary-700 focus:ring-3 focus:ring-secondary-800/40' placeholder='Phone  number' />
                    <p className="text-xs text-red-500 font-semiboldy">{errors.phone?.message}</p>
                </label>
                <div className='flex justify-end'>
                    <button type="submit" disabled={isLoading} className='rounded-full bg-secondary-800 px-6 py-2.5 font-bold text-primary-800 transition-colors hover:bg-secondary-600 disabled:opacity-60'>{isLoading ? <Loader2 className='animate-spin' /> : "Save changes"} </button>
                </div>
            </form>
        </div>
    )
}
