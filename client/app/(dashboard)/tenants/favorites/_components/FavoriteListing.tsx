"use client"
import Card from '@/components/Card'
import { removeFavourite } from '@/lib/actions/tenant'
import { Loader2 } from 'lucide-react'
import React, { startTransition, useActionState, useEffect } from 'react'
import { toast } from 'sonner'

export default function FavoriteListing({ properties, tenant }) {

    const [removeState, removeAction, isRemovePending] = useActionState(removeFavourite, null)

    const handleFavoriteToggle = async (propertyId) => {
        startTransition(() => {
            removeAction({ tenantId: tenant?.id, propertyId: propertyId })
        })
    }

    useEffect(() => {
        if (removeState?.success) {
            toast.success("Removed from favourite")
        }
    }, [removeState?.success])

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 gap-6">
            {properties?.map((property) => {

                if (property.publishStatus === false) {
                    return (
                        <div key={property.id} className='shadow-md p-3 h-40 rounded-md'>
                            <div className="text-lg">{property.name}</div>
                            <div className="text-xs font-medium text-primary-500">
                                Sorry!, this property is no longer available
                                <div className='mt-2'><button onClick={() => handleFavoriteToggle(property.id)} className='flex gap-1 cursor-pointer text-xs px-2 py-1 border border-primary-400 rounded'> Remove {isRemovePending ? <Loader2 size={14} className="transform animate-spin" /> : ""} </button></div>
                            </div>
                        </div>)

                } else if (property.activeStatus === false) {
                    return (
                        <div key={property.id}>
                            <div className="text-lg">{property.name}</div>
                            <div className="text-xs font-medium text-primary-500">
                                Sorry!, this property is temporarily unavailable
                                <div className='mt-2'><button onClick={() => handleFavoriteToggle(property.id)} className='flex gap-1 cursor-pointer text-xs px-2 py-1 border border-primary-400 rounded'> Remove {isRemovePending ? <Loader2 size={14} className="transform animate-spin" /> : ""} </button></div>
                            </div>
                        </div>)
                }
                else if (property.deleteStatus === true) {
                    return (
                        <div key={property.id}>
                            <div className="text-lg">{property.name}</div>
                            <div className="text-xs font-medium text-primary-500">
                                Sorry!, this property is no longer unavailable
                                <div className='mt-2'><button onClick={() => handleFavoriteToggle(property.id)} className='flex gap-1 cursor-pointer text-xs px-2 py-1 border border-primary-400 rounded'> Remove {isRemovePending ? <Loader2 size={14} className="transform animate-spin" /> : ""} </button></div>
                            </div>
                        </div>)
                }
                else {
                    return <Card
                        key={property.id}
                        property={property}
                        isFavorite={
                            tenant?.favorites?.some(
                                (fav: Property) => fav.id === property.id
                            ) || false
                        }
                        onFavoriteToggle={() => handleFavoriteToggle(property.id)}
                        showFavoriteButton={true}
                        propertyLink={`/tenants/residences/${property.id}`}
                    />
                }
            })}
        </div>
    )
}
