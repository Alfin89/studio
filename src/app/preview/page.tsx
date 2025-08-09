
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// This page now redirects to the single public preview page.
export default function PreviewRedirectPage() {
    const router = useRouter();
    useEffect(() => {
        router.replace('/preview/showcase');
    }, [router]);

    return null;
}
