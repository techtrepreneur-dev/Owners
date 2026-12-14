// components/CopyButton.tsx
'use client';

import { Copy, CopyCheck } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

interface CopyButtonProps {
    textToCopy: string;
}

export default function CopyButton({ textToCopy }: CopyButtonProps) {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
        try {
            await navigator.clipboard.writeText(textToCopy);
            setCopied(true);
            toast.success("Copied to clipboard")
            // Reset the state back to 'Copy' after 2 seconds
            setTimeout(() => {
                setCopied(false);
            }, 2000);
        } catch (err) {
            console.error('Failed to copy text: ', err);
        }
    };

    return (
        <button
            onClick={handleCopy}
            aria-label="Copy text to clipboard"
        >
            {copied ? (
                <>
                    {/* Checkmark icon */}
                    <svg className="w-4 h-4 text-green-600" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>

                </>
            ) : (
                <>
                    {/* Clipboard icon */}
                    <Copy size={15} />
                </>
            )}
        </button>
    );
}