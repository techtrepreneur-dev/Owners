import React from 'react'
import HeroSection from './_components/HeroSection'
import ListingsSection from './_components/ListingsSection'
import FeaturesSection from './_components/FeaturedSection'
import DiscoverSection from './_components/DiscoverSection'
import OwnersSection from './_components/OwnersSection'
import FaqSection from './_components/FaqSection'
import CallToActionSection from './_components/CallToActionSection'
import FooterSection from '@/components/FooterSection'

export default function page() {
    return (
        <div>
            <HeroSection />
            <ListingsSection />
            <FeaturesSection />
            <DiscoverSection />
            <OwnersSection />
            <FaqSection />
            <CallToActionSection />
            <FooterSection />
        </div>
    )
}
