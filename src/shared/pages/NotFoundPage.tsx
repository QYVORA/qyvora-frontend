import React from 'react';
import SystemStatusPage from '@/shared/components/system/SystemStatusPage';
import notFoundArt from '@/assets/backgrounds/notfound-dobia.webp';

const NotFoundPage: React.FC = () => <SystemStatusPage state="404" illustration={notFoundArt} />;

export default NotFoundPage;
