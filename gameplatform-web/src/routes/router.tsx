import { AnimatePresence, motion } from 'motion/react';
import { Route, Routes, useLocation } from 'react-router';
import { HomePage } from '@/pages/HomePage';
import { LobbyRoomPage } from '@/pages/LobbyRoomPage';
import { NotFoundPage } from '@/pages/NotFoundPage';

export function AppRoutes() {
  const location = useLocation();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -8 }}
        transition={{ duration: 0.15, ease: 'easeOut' }}
      >
        <Routes location={location}>
          <Route path="/" element={<HomePage />} />
          <Route path="/lobby/:code" element={<LobbyRoomPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </motion.div>
    </AnimatePresence>
  );
}
