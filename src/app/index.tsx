import { useEffect } from 'react';
import { View } from 'react-native';

import { AnnouncementStrip } from '@/components/layout/AnnouncementStrip';
import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Categories } from '@/components/sections/Categories';
import { Closing } from '@/components/sections/Closing';
import { Faq } from '@/components/sections/Faq';
import { FeaturedTrips } from '@/components/sections/FeaturedTrips';
import { FieldNote } from '@/components/sections/FieldNote';
import { Hero } from '@/components/sections/Hero';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Notebook } from '@/components/sections/Notebook';
import { Planner } from '@/components/sections/Planner';
import { RouteMap } from '@/components/sections/RouteMap';
import { TripDrawer } from '@/components/sections/TripDrawer';
import { Wishlist } from '@/components/sections/Wishlist';
import { color } from '@/theme/tokens';

export default function Home() {
  // Honour links that arrive with a section hash, such as /#faq.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <View style={{ backgroundColor: color.paper }}>
      <AnnouncementStrip />
      <Header />
      <View role="main">
        <Hero />
        <Planner />
        <Categories />
        <FeaturedTrips />
        <Wishlist />
        <RouteMap />
        <HowItWorks />
        <Notebook />
        <FieldNote />
        <Faq />
        <Closing />
      </View>
      <Footer />
      <TripDrawer />
    </View>
  );
}
