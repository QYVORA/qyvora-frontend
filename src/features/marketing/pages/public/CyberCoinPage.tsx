import React from 'react';
import { ShieldCheck, Trophy, Users, Zap, CheckCircle2, Wallet, Lightbulb, Sparkles } from 'lucide-react';
import { IconArrowRight as IconArrow } from '@/shared/components/icons';
import { useEconomyConfig } from '@/core/hooks/useEconomyConfig';
import { CpAmount, formatCpValue } from '@/shared/components/domain';
import SEO from '@/shared/components/SEO';
import ScrollReveal from '@/shared/components/ScrollReveal';
import { usePageDataReady } from '@/shared/components/PageLoader';
import { Card } from '@/shared/components/ui/Card';
import { ContentCard } from '@/shared/components/ui/card';
import Button from '@/shared/components/ui/Button';
import InlineAlert from '@/shared/components/ui/InlineAlert';
import SectionHeader from '@/shared/components/ui/SectionHeader';
import { PublicHeroBand, FinalCtaCard } from '@/shared/components/marketing';
import PublicContainer from '@/shared/components/layout/PublicContainer';
import cpHeaderBg from '@/assets/backgrounds/cp-header.webp';
import cpEmblem from '@/assets/branding/logos/cp-emblem.webp';

/**
 * CyberCoinPage — CP is QYVORA's learning verification and credential ecosystem.
 * This page explains the verification system, how it works, and why it matters.
 */
const CyberCoinPage: React.FC = () => {
  const { config, available, loading, error, refresh } = useEconomyConfig();

  usePageDataReady(!loading);

  const taskBases = Object.entries(config.taskBaseByDifficulty).sort(([a], [b]) => a.localeCompare(b));
  const labBonuses = Object.entries(config.labBonusByDifficulty).sort(([a], [b]) => a.localeCompare(b));
  const missionRewards = Object.entries(config.missions).sort(([a], [b]) => a.localeCompare(b));

  return (
    <div className="min-h-dvh w-full bg-canvas">
      <SEO
        title="CyberPoints (CP) - Learning Verification System | QYVORA"
        description="CP: QYVORA's learning verification and spendable learning currency. Earn CP through hands-on labs, then spend it on private labs, deeper hints and cosmetics."
      />

      <PublicHeroBand
        id="hero"
        kicker="Economy"
        mark={<img src={cpEmblem} alt="CyberPoints (CP) emblem" />}
        heroArtSrc={cpHeaderBg}
        title="CyberPoints (CP)"
        description="QYVORA's learning verification system and spendable currency. Every point represents verifiable proof of completed labs and challenges, and can unlock private labs, deeper hints and cosmetics."
        actions={
          <>
            <Button
              size="lg"
              to="/register"
              trailingIcon={<IconArrow size={14} />}
            >
              Start Learning
            </Button>
            <Button variant="secondary" size="lg" to="/dashboard/wallet">
              Open Wallet
            </Button>
          </>
        }
      />

      <PublicContainer className="space-y-14 pb-20 pt-10 md:space-y-20 md:pb-24 md:pt-12">
        <section className="w-full space-y-8">
          <ScrollReveal>
            <SectionHeader
              kicker="How It Works"
              title="Earn CP Through Real Work"
              description="Unlike traditional certificates, CP tracks every practical task you complete. Each action is verified, recorded, and contributes to your public cybersecurity profile."
            />
          </ScrollReveal>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[
              {
                icon: <CheckCircle2 className="h-5 w-5" />,
                title: 'Complete Labs',
                description: 'Solve hands-on challenges in our bootcamp and earn CP for each verified completion.',
              },
              {
                icon: <Zap className="h-5 w-5" />,
                title: 'Submit Solutions',
                description: 'Your work is validated against real-world security criteria, not multiple-choice answers.',
              },
              {
                icon: <Trophy className="h-5 w-5" />,
                title: 'Accumulate Points',
                description: 'Each verified task adds CP to your profile, building a transparent skill record.',
              },
              {
                icon: <ShieldCheck className="h-5 w-5" />,
                title: 'Prove Your Skills',
                description: 'Your CP total is public proof of practical cybersecurity capability, not just theory.',
              },
            ].map((step, index) => (
              <ScrollReveal key={step.title} delay={0.05 * index}>
                <ContentCard
                  icon={step.icon}
                  title={step.title}
                  description={step.description}
                  descriptionClassName="line-clamp-none"
                />
              </ScrollReveal>
            ))}
          </div>
        </section>

        <section className="w-full space-y-8">
          <ScrollReveal>
            <SectionHeader
              kicker="Spend CP"
              title="Optional Upgrades, Earned Not Bought"
              description="CP is earned through verified work. Use it for private lab unlocks, deeper hints and cosmetics. The core curriculum stays free."
            />
          </ScrollReveal>

          <Card className="p-[var(--app-card-pad)]">
            {error ? (
              <InlineAlert variant="warning" title="Economy details unavailable">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <span>Prices and reward rules could not be loaded. Try again.</span>
                  <Button type="button" size="sm" variant="secondary" className="sm:shrink-0" onClick={() => void refresh()}>
                    Retry
                  </Button>
                </div>
              </InlineAlert>
            ) : available ? (
              <div className="grid gap-6 md:grid-cols-4">
                <div>
                  <p className="type-label mb-3 text-text-primary">Task base</p>
                  <ul className="divide-y divide-border-subtle">
                    {taskBases.map(([key, value]) => (
                      <li key={key} className="flex items-center justify-between gap-2 py-2 text-sm text-text-secondary">
                        <span>{key}</span>
                        <CpAmount value={value} variant="compact" className="type-meta" />
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="type-label mb-3 text-text-primary">Lab bonus</p>
                  <ul className="divide-y divide-border-subtle">
                    {labBonuses.map(([key, value]) => (
                      <li key={key} className="flex items-center justify-between gap-2 py-2 text-sm text-text-secondary">
                        <span>{key}</span>
                        <CpAmount value={value} variant="compact" className="type-meta" />
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="type-label mb-3 text-text-primary">Missions</p>
                  <ul className="divide-y divide-border-subtle">
                    {missionRewards.map(([key, value]) => (
                      <li key={key} className="flex items-center justify-between gap-2 py-2 text-sm text-text-secondary">
                        <span>{key}</span>
                        <CpAmount value={value} variant="compact" className="type-meta" />
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="type-label mb-3 text-text-primary">Economy rules</p>
                  <ul className="divide-y divide-border-subtle">
                    <li className="flex items-center justify-between gap-2 py-2 text-sm text-text-secondary">
                      <span>Daily soft cap</span>
                      <CpAmount value={config.dailySoftCap.threshold} variant="compact" className="type-meta" />
                    </li>
                    <li className="flex items-center justify-between gap-2 py-2 text-sm text-text-secondary">
                      <span>Pending window</span>
                      <span className="type-meta tabular-nums">{config.pendingRewardWindowMinutes} min</span>
                    </li>
                    <li className="flex items-center justify-between gap-2 py-2 text-sm text-text-secondary">
                      <span>Transfer fee</span>
                      <span className="type-meta tabular-nums">{formatCpValue(config.transferFeeRate * 100)}%</span>
                    </li>
                  </ul>
                </div>
              </div>
            ) : (
              <p className="type-body-sm text-text-secondary">
                Prices and reward rules load from the server. Limited information is available until the economy config is ready.
              </p>
            )}
          </Card>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {[
              {
                icon: <Wallet className="h-5 w-5" />,
                title: 'Private labs',
                description: 'Unlock additional scenario access at the current server-listed CP price. Server-side checks keep every entitlement honest.',
              },
              {
                icon: <Lightbulb className="h-5 w-5" />,
                title: 'Deeper hints',
                description: 'Deeper hints use the CP prices published in the server economy config, shown above when available.',
              },
              {
                icon: <Sparkles className="h-5 w-5" />,
                title: 'Cosmetics',
                description: 'Cosmetics are priced by the server. Browse the current unlocks in the marketplace.',
              },
            ].map((item, index) => (
              <ScrollReveal key={item.title} delay={0.05 * index}>
                <ContentCard
                  icon={item.icon}
                  title={item.title}
                  description={item.description}
                  descriptionClassName="line-clamp-none"
                />
              </ScrollReveal>
            ))}
          </div>

          <div className="flex flex-wrap gap-3">
            <Button
              size="lg"
              to="/dashboard/wallet"
              trailingIcon={<IconArrow size={14} />}
            >
              Open Wallet
            </Button>
            <Button variant="secondary" size="lg" to="/dashboard/marketplace">
              Browse Marketplace
            </Button>
          </div>
        </section>

        <section className="w-full">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <ScrollReveal>
              <div className="space-y-6">
                <SectionHeader
                  kicker="Why CP Matters"
                  title="Skills Over Certificates"
                  description="Traditional cybersecurity certificates don't prove you can do the work. CP changes that by creating a transparent, verifiable record of every practical task you've completed."
                />
                <p className="type-body text-text-secondary">
                  Employers, clients, and teams can see exactly what you've accomplished, not just which labs you've completed, but which vulnerabilities you've found, which systems you've secured, and which challenges you've solved.
                </p>
                <Button to="/verify" variant="secondary" size="lg">
                  Verify a Credential
                </Button>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={0.1}>
              <div className="grid gap-4">
                <ContentCard
                  icon={<Users className="h-5 w-5" />}
                  title="Public Profiles"
                  description="Your verified work and earned CP record are visible on your public profile. Share your handle to prove your skills."
                  descriptionClassName="line-clamp-none"
                />
                <ContentCard
                  icon={<Trophy className="h-5 w-5" />}
                  title="Competitive Rankings"
                  description="See where you rank among other operators. CP creates a transparent leaderboard of verified capability."
                  descriptionClassName="line-clamp-none"
                />
                <ContentCard
                  icon={<ShieldCheck className="h-5 w-5" />}
                  title="Verifiable Progress"
                  description="Every CP point is tied to a specific task. Your progress is transparent, auditable, and cannot be faked."
                  descriptionClassName="line-clamp-none"
                />
              </div>
            </ScrollReveal>
          </div>
        </section>

        <FinalCtaCard
          kicker="Ready to Start"
          title="Build Your Verified Cybersecurity Profile"
          description="Join QYVORA's Hacker Protocol Bootcamp and start earning CP for every lab, challenge, and skill you master. Your verifiable cybersecurity journey starts here."
          primaryLabel="View Bootcamp"
          primaryHref="/learn/hpb"
          primaryTrailingIcon={<IconArrow size={14} />}
          secondaryLabel="Create Account"
          secondaryHref="/register"
        />
      </PublicContainer>
    </div>
  );
};

export default CyberCoinPage;
