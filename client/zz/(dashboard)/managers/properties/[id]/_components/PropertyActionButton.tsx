'use client'

import { useActionState, useEffect, useRef, useState } from 'react'
import { Edit, Trash2, Loader2, X, Plus } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { deleteProperty } from '@/lib/actions/property'

interface PropertyActionButtonProps {
  propertyId: string | number
  mediaKeys: string[]
  reservedMedia?: { key: string; mediaType: string }
}

export default function PropertyActionButton({
  propertyId,
  mediaKeys,
  reservedMedia = { key: '', mediaType: 'image' },
}: PropertyActionButtonProps) {
  const [state, deleteAction, isPending] = useActionState(deleteProperty, null)
  const [isOpen, setIsOpen] = useState(false)
  const router = useRouter()
  const handledStateRef = useRef<typeof state>(null)

  // Handle delete action result (toast + redirect on success)
  useEffect(() => {
    if (state && handledStateRef.current !== state) {
      handledStateRef.current = state

      if (state?.success) {
        toast.success('Property deleted successfully', {
          duration: 3000,
          action: {
            label: 'OK',
            onClick: () => { },
          },
        })
        router.push('/managers/properties')
      } else if (state.error) {
        toast.error(state.error, {
          duration: 4000,
        })
      }
    }
  }, [state, router])

  const handleDelete = () => {
    deleteAction({ id: String(propertyId), mediaKeys, reservedMedia })
    setIsOpen(false)
  }

  return (
    <div className="fixed bottom-6 right-6 z-[60]">
      {/* Main Floating Action Button - Modern 3D Look */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-12 h-12 rounded-full flex items-center justify-center
          bg-primary-700
          text-secondary-800 
          shadow-lg
          active:shadow-none active:translate-y-[6px]
          transition-all duration-200 ease-out
          border border-secondary-800/80
          backdrop-blur-sm
        `}
        aria-label={isOpen ? 'Close actions' : 'Property actions'}
      >
        {isOpen ? (
          <X size={22} strokeWidth={2} />
        ) : (
          <Plus size={22} strokeWidth={2} />
        )}
      </button>

      {/* Dropdown Menu - Direction Up (appears above FAB) */}
      {isOpen && (
        <div
          className="absolute bottom-[72px] right-0 flex flex-col items-end gap-3 mb-1 animate-in fade-in slide-in-from-bottom-2 duration-200"
        >
          {/* Edit Button */}
          <Link
            href={`/managers/properties/edit/${propertyId}`}
            className={`
              mr-2 w-9 h-9 rounded-full flex items-center justify-center
              bg-primary-700 hover:bg-primary-600 text-primary-50
              shadow-[0_6px_0_-2px_rgba(87,87,95,0.4)]
              active:shadow-none active:translate-y-[4px]
              transition-all duration-200 ease-out
              border border-primary-700/80
            `}
          >
            <Edit size={16} strokeWidth={2} />
          </Link>

          {/* Delete Button */}
          <button
            onClick={handleDelete}
            disabled={isPending}
            className={`
              mr-2 w-9 h-9 rounded-full flex items-center justify-center
              bg-primary-700 hover:bg-red-500 text-white
              shadow-[0_6px_0_-2px_rgba(235,134,134,0.4)]
              active:shadow-none active:translate-y-[4px]
              transition-all duration-200 ease-out
              border border-primary-700/80
              opacity-${isPending ? 0.7 : 1}
              cursor-${isPending ? 'not-allowed' : 'pointer'}
            `}
          >
            {isPending ? (
              <Loader2 size={14} strokeWidth={2} className="animate-spin" />
            ) : (
              <Trash2 size={16} strokeWidth={2} />
            )}
          </button>
        </div>
      )}
    </div>
  )
}