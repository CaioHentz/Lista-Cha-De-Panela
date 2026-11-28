import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useSiteData } from '../lib/siteData';
import { Envelope } from './Envelope';
import { Nav } from './Nav';
import { Hero } from './Hero';
import { Countdown } from './Countdown';
import { EventDetails } from './EventDetails';
import { GiftGallery } from './GiftGallery';
import { RSVP } from './RSVP';
import { MessagesWall } from './MessagesWall';
import { PhotoGallery } from './PhotoGallery';
import { Footer } from './Footer';
import { BackToTop } from './BackToTop';

function LoadingScreen() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1.4, repeat: Infinity, ease: 'linear' }}
        className="h-10 w-10 rounded-full border-2 border-sage/30 border-t-forest"
      />
    </div>
  );
}

export function SitePage() {
  const { loading, event } = useSiteData();
  const [opened, setOpened] = useState(false);

  if (loading || !event) return <LoadingScreen />;

  return (
    <>
      <AnimatePresence>
        {!opened && (
          <motion.div exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
            <Envelope
              couple={event.couple}
              dateIso={event.event_date}
              inviteText={event.invite_text}
              onOpen={() => setOpened(true)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {opened && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.7 }}>
          <Nav event={event} />
          <main>
            <Hero event={event} />
            <Countdown dateIso={event.event_date} time={event.event_time} />
            <EventDetails event={event} />
            {!!event.feature_gifts && <GiftGallery event={event} />}
            {!!event.feature_gallery && <PhotoGallery />}
            {!!event.feature_messages && <MessagesWall />}
            {!!event.feature_rsvp && <RSVP event={event} />}
          </main>
          <Footer event={event} />
          <BackToTop />
        </motion.div>
      )}
    </>
  );
}
