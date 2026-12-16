"use client"
import { Mail, MapPin, PhoneCall } from 'lucide-react';
import Image from 'next/image';
import { useState } from 'react';

import Loading from '@/components/Loading';
import SettingsForm from '@/components/SettingsForm';
import useMe from '@/hooks/auth/useMe';
import useManager from '@/hooks/managers/useManager';

export default function ProfileDetails() {

    const [view, setView] = useState("profile")
    const { data: me } = useMe()
    const { data, isPending } = useManager(me?.data?.id)
    const manager = data?.data

    if (isPending) return <Loading />
    if (!manager) return null


    return (
        <div className="flex gap-5  flex-wrap md:flex-nowrap">
            <div className="w-full md:w-4/12 ">
                <div className='relative overflow-hidden rounded-2xl bg-white p-2 pb-5'>
                    <div className="absolute left-0 top-0 bg-secondary-800 h-37.5 w-full block z-1" style={{ clipPath: "polygon(100% 0, 100% 50%, 100% 100%, 50% 57%, 0 100%, 0% 0%)" }}></div>
                    <div className="flex justify-center mt-2 relative z-2"><div className="border-3 p-[3px] border-primary-300 inline-block rounded-full bg-white"><span aria-hidden className="flex size-25 items-center justify-center rounded-full bg-primary-700 text-3xl font-bold text-white">{`${manager.firstName[0] ?? ""}${manager.lastName[0] ?? ""}`.toUpperCase()}</span></div></div>
                    <div className="text-lg mt-3 text-center sand-700">{manager.firstName} {manager.lastName}</div>
                    <div className='flex justify-center items-center'><Image src="/bronze-star.png" alt="" width={1000} height={1000} className='w-8' /> <span className='sand-600'>Tier {manager.tire}</span></div>
                </div>

                <div className='mt-4 rounded-2xl bg-white px-6 py-4 wrap-anywhere'>
                    {/* <div className="flex items-center gap-2 pb-2 mb-2 border-b border-b-primary-200"><User className='text-primary-600 size-5' /> <span>First Name: Hanna</span></div>
                            <div className="flex items-center gap-2 pb-2 mb-2 border-b border-b-primary-200"><User className='text-secondary-800 size-5' /> <span>Last Name: Emmanuel</span></div> */}
                    <div className="flex items-center gap-2 pb-2 mb-2 border-b border-b-primary-200"><PhoneCall className='size-5 shrink-0 text-primary-500' /> <span> {manager.phone}</span></div>
                    <div className="flex items-center gap-2 pb-2 mb-2 border-b border-b-primary-200"><Mail className='size-5 shrink-0 text-primary-500' /> <span> {manager.email}</span></div>
                    <div className="flex items-center gap-2"><MapPin className='size-5 shrink-0 text-primary-500' /> <span> {manager.state}</span></div>
                </div>
            </div>
            <div className="w-full md:w-8/12">
                <div className="rounded-2xl bg-white p-5 sm:p-6">
                    <div className="text-lg font-semibold">More Details</div>

                    {/* tab  buttons */}
                    <div className="mt-4 inline-flex gap-1 rounded-full bg-primary-100 p-1">
                        <button onClick={() => setView("profile")} className={`py-1.5 rounded-full px-4 text-sm font-semibold transition-colors ${view == "profile" ? "bg-primary-700 text-white" : "text-primary-600 hover:bg-primary-200"}`}>Profile</button>
                        <button onClick={() => setView("edit")} className={`py-1.5 rounded-full px-4 text-sm font-semibold transition-colors ${view == "edit" ? "bg-primary-700 text-white" : "text-primary-600 hover:bg-primary-200"}`}>Edit</button>
                        <button onClick={() => setView("account")} className={`py-1.5 rounded-full px-4 text-sm font-semibold transition-colors ${view == "account" ? "bg-primary-700 text-white" : "text-primary-600 hover:bg-primary-200"}`}>Account</button>
                    </div>

                    {/* profile details */}
                    {view == "profile" && (
                        <div className='mt-3'>
                            <div className='border-b py-3.5 last:border-b-0'>
                                <small className='font-semibold text-primary-600'>Profile Status</small>
                                {manager.profileVerified
                                    ? <div>Verified</div>
                                    : <div className='mt-1'><button className='rounded-full bg-primary-700 px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-primary-800'>Verify Profile</button></div>}
                            </div>
                            <div className='border-b py-3.5 last:border-b-0'>
                                <small className='font-semibold text-primary-600'>Address</small>
                                <div>{manager.address || "Pending..."}</div>
                            </div>
                            <div className='border-b py-3.5 last:border-b-0'>
                                <small className='font-semibold text-primary-600'>City</small>
                                <div>{manager.city || "Pending..."}</div>
                            </div>
                            <div className='border-b py-3.5 last:border-b-0'>
                                <small className='font-semibold text-primary-600'>NIN</small>
                                <div>{manager.nin ? "Submitted" : "Pending..."}</div>
                            </div>
                        </div>
                    )}

                    {view == "edit" && (
                        <div className='mt-3'>
                            <SettingsForm user={manager} />
                        </div>
                    )}

                    {view == "account" && (
                        <div className='mt-3'>
                            <div className='border-b py-3.5 last:border-b-0'>
                                <small className='font-semibold text-primary-600'>Account Name</small>
                                <div className='mt-1'><button className='rounded-full bg-primary-700 px-4 py-1.5 text-sm font-semibold text-white transition-colors hover:bg-primary-800'>Verify Account</button></div>
                            </div>
                            <div className='border-b py-3.5 last:border-b-0'>
                                <small className='font-semibold text-primary-600'>Bank Name</small>
                                <div>Pending...</div>
                            </div>
                            <div className='border-b py-3.5 last:border-b-0'>
                                <small className='font-semibold text-primary-600'>Bank Number</small>
                                <div>Pending...</div>
                            </div>
                            <div className='border-b py-3.5 last:border-b-0'>
                                <small className='font-semibold text-primary-600'>BVN</small>
                                <div>Pending...</div>
                            </div>
                        </div>
                    )}

                </div>
            </div>
        </div>
    )
}
