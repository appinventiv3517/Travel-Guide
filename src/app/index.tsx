import { useEffect } from 'react';
import { View } from 'react-native';

import { Curtain } from '@/components/layout/Curtain';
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
import { FilmProvider } from '@/film/Film';
import { scrollToSection, startSmoothScroll, type SectionId } from '@/lib/scroll';

export default function Home() {
  useEffect(startSmoothScroll, []);

  // Honour links that arrive with a section hash, such as /#plan.
  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) scrollToSection(id as SectionId);
  }, []);

  return (
    <View>
      <FilmProvider first={['hero', 'intro']}>
        <View id="content" role="main">
          <Hero />
          <Introduction />
          <Discover />
          <FeaturedTrips />
          <Journey />
          <Planner />
          <HowItWorks />
          <Collection />
          <Closing />
        </View>
        <Header />
        <Curtain />
        <TripDrawer />
      </FilmProvider>
    </View>
  );
}
