import SEO from '@/shared/components/SEO';
import Button from '@/shared/components/ui/Button';
import Badge from '@/shared/components/ui/Badge';
import BootcampPageTemplate from '@/features/marketing/components/bootcamp/BootcampPageTemplate';
import { openBootcampAccessModal } from '@/features/marketing/components/bootcamp/BootcampAccessModal';
import { BOOTCAMP_CONFIG } from '@/features/student/constants/learningStructure';
import { BOOTCAMPS } from '@/features/marketing/content/bootcampData';
import { BOOTCAMP_PAGE_COPY } from '@/features/marketing/content/bootcampPageContent';
import { HPB_PAGE_COPY } from '@/features/marketing/content/seoContent';

const HPB = BOOTCAMPS.hpb;

const HpbPage = () => (
  <div className="w-full bg-canvas">
    <SEO {...HPB_PAGE_COPY.seo} />
    <BootcampPageTemplate
      bootcamp={HPB}
      copy={BOOTCAMP_PAGE_COPY.hpb}
      learningPhases={BOOTCAMP_CONFIG.phases}
      heroStatus={
        <Badge variant="success" size="md">
          {HPB.statusLabel}
        </Badge>
      }
      heroMeta={<p className="type-body-sm text-text-secondary">{HPB.statusNote}</p>}
      heroActions={
        <>
          <Button
            size="lg"
            onClick={() => openBootcampAccessModal('hpb')}
          >
            {HPB.ctaLabel}
          </Button>
          <Button href={HPB.whatsappUrl} external variant="secondary" size="lg">
            Join the HPB group
          </Button>
        </>
      }
      finalCtaPrimary={{
        label: HPB.ctaLabel,
        onClick: () => openBootcampAccessModal('hpb'),
      }}
    />
  </div>
);

export default HpbPage;
