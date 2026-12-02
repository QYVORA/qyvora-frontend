import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import PublicNavigation from '@/shared/components/layout/PublicNavigation';
import PublicFooter from '@/shared/components/layout/PublicFooter';
import PwaStatus from '@/shared/components/layout/PwaStatus';
import TopStrip from '@/shared/components/layout/TopStrip';
import ConsentBanner from '@/shared/components/ConsentBanner';
import CommunityPopup from '@/shared/components/CommunityPopup';

interface PublicShellProps {
  /** Feature-owned overlay hosts to mount at shell level (e.g. contact modals). */
  overlayHosts?: React.ReactNode;
  featureNotice?: React.ReactNode;
  featureNoticeDismissLabel?: string;
}

/**
 * PublicShell — the calm public shell (landing + marketing pages). Fixed
 * navigation, natural document flow (`<Outlet />` sections own their own
 * clearance), compact footer. The consent card is pinned to the bottom-left
 * corner; only true dialogs use the shared popup queue.
 *
 * No page-level max-width containers; content spans the viewport with the
 * standard gutters (`px-3 md:px-4 lg:px-6`).
 */
const PublicShell: React.FC<PublicShellProps> = ({
  overlayHosts,
  featureNotice,
  featureNoticeDismissLabel = 'Dismiss notice',
}) => {
  const [featureDismissed, setFeatureDismissed] = useState(false);

  return (
    <>
      <PublicNavigation />
      <main id="main-content" className="flex min-h-dvh w-full flex-col">
        {featureNotice && !featureDismissed && (
          <TopStrip
            type="coming-soon"
            onDismiss={() => setFeatureDismissed(true)}
            dismissLabel={featureNoticeDismissLabel}
          >
            {featureNotice}
          </TopStrip>
        )}
        <Outlet />
        <CommunityPopup />
      </main>
      <PublicFooter />
      <PwaStatus />
      <ConsentBanner />
      {overlayHosts}
    </>
  );
};

export default PublicShell;
