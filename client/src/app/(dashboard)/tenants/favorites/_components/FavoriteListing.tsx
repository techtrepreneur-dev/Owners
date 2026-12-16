"use client"
import Card from '@/components/Card'
import { Loader2 } from 'lucide-react'

import useRemoveFavorite from '@/hooks/tenants/useRemoveFavorite'
import type { propertyResponseType, tenantResponseType } from '@/utils/types'

type FavoriteListingProps = { properties: propertyResponseType[]; tenant: tenantResponseType }

export default function FavoriteListing({ properties, tenant }: FavoriteListingProps) {

    const { mutate: removeFavorite, isPending: isRemovePending } = useRemoveFavorite()

    const handleFavoriteToggle = (propertyId: number) => {
        removeFavorite({ id: tenant.id, propertyId })
    }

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
                        isFavorite={true}
                        onFavoriteToggle={() => handleFavoriteToggle(property.id)}
                        showFavoriteButton={true}
                        propertyLink={`/search/${property.id}`}
                    />
                }
            })}
        </div>
    )
}
