import { Users } from 'lucide-react';
import SEO from '@/shared/components/SEO';
import { PublicHeroBand, FinalCtaCard } from '@/shared/components/marketing';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { teamData } from '@/features/marketing/content/teamData';
import TeamMemberCard from '@/features/marketing/components/team/TeamMemberCard';

const TeamPage = () => (
  <div className="min-h-dvh bg-canvas">
    <SEO
      title="Team - QYVORA"
      description="Meet the QYVORA leadership team building Africa's offensive security platform."
      breadcrumbName="Team"
    />
    <PublicHeroBand
      id="hero"
      kicker="Team"
      title="Our Team"
      description="The leadership behind QYVORA, building Africa's offensive security training platform and services."
      meta={
        <span className="type-meta inline-flex items-center gap-2">
          <Users className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
          <span className="font-bold text-text-primary">{teamData.length}</span>
          Team members
        </span>
      }
    />

    <PublicContainer className="space-y-12 pb-20 pt-10 md:space-y-16 md:pb-24 md:pt-12">
      <section aria-label="Leadership Team" className="space-y-6">
        <SectionHeader
          kicker="People"
          title="Engineering and security leadership"
        />
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {teamData.map((member) => (
            <TeamMemberCard key={member.id} member={member} />
          ))}
        </div>
      </section>

      <FinalCtaCard
        title="Want to build with this team?"
        description="Explore our services or reach out to discuss training, assessments, and partnerships."
        primaryLabel="Talk to the team"
        primaryHref="/contact"
        secondaryLabel="Explore services"
        secondaryHref="/services"
      />
    </PublicContainer>
  </div>
);

export default TeamPage;
