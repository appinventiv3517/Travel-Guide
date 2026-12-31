import { useEffect } from 'react';
import { View } from 'react-native';

import { Footer } from '@/components/layout/Footer';
import { Header } from '@/components/layout/Header';
import { Closing } from '@/components/sections/Closing';
import { Collection } from '@/components/sections/Collection';
import { Discover } from '@/components/sections/Discover';
import { FeaturedTrips } from '@/components/sections/FeaturedTrips';
import { Hero } from '@/components/sections/Hero';
import { HowItWorks } from '@/components/sections/HowItWorks';
import { Introduction } from '@/components/sections/Introduction';
import { Journey } from '@/components/sections/Journey';
import { Planner } from '@/components/sections/Planner';
import { TripDrawer } from '@/components/sections/TripDrawer';
import { TripSearch } from '@/components/sections/TripSearch';
import { color } from '@/theme/tokens';

export default function Home() {
  // Honour links that arrive with a section hash, such as /#plan.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView();
  }, []);

  return (
    <View style={{ backgroundColor: color.ink }}>
      <Header />
      <View id="content">
        <View role="main">
          <Hero />
          <TripSearch />
          <Introduction />
          <Discover />
          <FeaturedTrips />
          <Journey />
          <Planner />
          <HowItWorks />
          <Collection />
          <Closing />
        </View>
        <Footer />
      </View>
      <TripDrawer />
    </View>
  );
}
