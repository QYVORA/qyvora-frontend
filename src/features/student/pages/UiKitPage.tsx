import React, { useState } from 'react';
import {
  Activity, Award, BookOpen, CheckCircle2, ChevronRight, Compass,
  Flag, Flame, Info, LogOut, Search, Settings, Shield, Target, Trash2, User,
} from 'lucide-react';
import {
  Avatar, Badge, BatchPagination, BottomSheet, BottomSheetClose, BottomSheetContent,
  Breadcrumb, Button, Checkbox, ConfirmDialog, Dialog, DialogClose, DialogContent,
  EmptyState, ErrorState, Field, FieldGrid, FilterTabs, IconButton, InlineAlert, Input,
  Menu, MenuItem, MenuLabel, MenuSeparator, OptionTile, PageHero, Progress, RuleHeading, SectionCard,
  SegmentedTabs, Select, Skeleton, StatCounter, StatStrip, StatusIndicator, Switch, Textarea,
  TextLink, Toggle, Tooltip, UnderlineTabs,
} from '@/shared/components/ui';
import { Card } from '@/shared/components/ui/Card';
import {
  ContentCard, CtaCard, MediaCard, PlanCard, ProfileCard, ResourceCard,
  StatCard, StatGroupCard,
} from '@/shared/components/ui/card';
import FinalCtaCard from '@/shared/components/marketing/FinalCtaCard';
import TwoColumn from '@/shared/components/layout/TwoColumn';
import LearningHero from '@/shared/components/learning/LearningHero';
import { getLabBadgeAsset } from '@/shared/learning/labBadges';
import { teamData } from '@/features/marketing/content/teamData';
import TeamPortrait from '@/features/marketing/components/team/TeamPortrait';

const Page: React.FC = () => {
  const [tab, setTab] = useState('overview');
  const [seg, setSeg] = useState('week');
  const [passed, setPassed] = useState(true);
  const [digest, setDigest] = useState(false);
  const [level, setLevel] = useState('beginner');
  const [goal, setGoal] = useState('pentest');
  const [menuOpen, setMenuOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [checked, setChecked] = useState(false);
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(0);
  const heroBadge = getLabBadgeAsset('privesc');
  const cardArtwork = heroBadge?.image ?? '';
  const leader = teamData[0];

  return (
    <div className="mx-auto w-full space-y-6 px-[var(--app-gutter)] py-8">
      <header className="space-y-2">
        <Breadcrumb items={[{ label: 'Dashboard', href: '/dashboard' }, { label: 'UI kit' }]} />
        <h1 className="type-h1 text-text-primary">UI kit</h1>
        <p className="type-body text-text-muted">
          DEV-only reference for App UI System v2. Every signed-in surface composes these primitives.
        </p>
      </header>

      <SectionCard title="Page hero" icon={<Flag />} description="Full width by default. Only the description uses max-w-prose.">
        <PageHero
          kicker="Learning"
          title="Build practical security skills"
          description="Work through labs, courses, and bootcamp rooms with guided hands-on steps."
          actions={<Button to="/learn">Browse learning</Button>}
        >
          <p className="type-body-sm text-text-muted">
            Optional child content sits below the actions without adding a card surface.
          </p>
        </PageHero>
      </SectionCard>

      <SectionCard title="Final CTA card" icon={<Target />} description="One primary action, full-width rounded-2xl surface, no media.">
        <FinalCtaCard
          title="Ready for your next lab?"
          description="Pick a lab and start practising now."
          primaryLabel="Browse labs"
          primaryHref="/learn?tab=labs"
          secondaryLabel="See the beta download"
          secondaryHref="/ai"
        />
      </SectionCard>

      <SectionCard title="Buttons" icon={<Compass />} description="Primary, secondary, ghost, danger and link sizes.">
        <div className="flex flex-wrap items-center gap-3">
          <Button>Primary</Button>
          <Button variant="secondary">Secondary</Button>
          <Button variant="ghost">Ghost</Button>
          <Button variant="danger-outline">Delete</Button>
          <Button variant="danger-solid" icon={<LogOut className="h-4 w-4" />}>Sign out</Button>
          <Button size="sm">Small</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
        </div>
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Form controls" icon={<Settings />}>
          <div className="space-y-5">
            <Field label="Display name" hint="Shown on your public profile." required>
              <Input placeholder="operator" />
            </Field>
            <Field label="Email" error="Enter a valid email address.">
              <Input type="email" placeholder="you@qyvora.io" icon={<User className="h-4 w-4" />} />
            </Field>
            <Field label="Region">
              <Select
                defaultValue="eu"
                options={[
                  { value: 'eu', label: 'Europe' },
                  { value: 'us', label: 'United States' },
                  { value: 'ap', label: 'Asia Pacific' },
                ]}
              />
            </Field>
            <Field label="Bio">
              <Textarea placeholder="A short line about you" />
            </Field>
            <Toggle
              label="Weekly digest"
              description="A Monday summary of your progress."
              checked={digest}
              onCheckedChange={setDigest}
            />
            <div className="flex items-center gap-3">
              <Switch checked={passed} onCheckedChange={setPassed} label="Lesson complete" />
              <span className="type-body-sm text-text-secondary">Lesson complete</span>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="Choice tiles" icon={<Target />}>
          <FieldGrid className="md:grid-cols-1">
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-text-primary">Experience</legend>
              {[
                ['beginner', 'Beginner', 'New to security.'],
                ['intermediate', 'Intermediate', 'Comfortable with the basics.'],
              ].map(([value, title, desc]) => (
                <OptionTile
                  key={value}
                  name="level"
                  value={value}
                  title={title}
                  description={desc}
                  selected={level === value}
                  onSelect={() => setLevel(value)}
                />
              ))}
            </fieldset>
            <fieldset className="space-y-2">
              <legend className="mb-2 text-sm font-medium text-text-primary">Goal</legend>
              {[
                ['pentest', 'Penetration testing'],
                ['soc', 'SOC analysis'],
              ].map(([value, title]) => (
                <OptionTile
                  key={value}
                  name="goal"
                  value={value}
                  title={title}
                  selected={goal === value}
                  onSelect={() => setGoal(value)}
                />
              ))}
            </fieldset>
          </FieldGrid>
        </SectionCard>
      </div>

      <SectionCard title="Tabs" icon={<BookOpen />}>
        <div className="space-y-5">
          <UnderlineTabs
            ariaLabel="Overview tabs"
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'overview', label: 'Overview' },
              { value: 'activity', label: 'Activity', count: 12 },
              { value: 'paths', label: 'Paths' },
            ]}
          />
          <SegmentedTabs
            ariaLabel="Range"
            value={seg}
            onChange={setSeg}
            tabs={[
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
              { value: 'all', label: 'All time' },
            ]}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Card system"
        icon={<Shield />}
        description="Shared recipes for every surface. Use these instead of hand-rolling rounded-2xl + border + bg-surface."
      >
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <MediaCard
            eyebrow="Hands-on lab"
            title="Privilege Escalation"
            description="Enumerate, escalate, and document the path. Real artwork, stable 16:9 media, one action."
            image={cardArtwork}
            mediaKind="logo"
            imageAlt="Privilege Escalation lab badge"
            mediaBadge={<Badge variant="success" pill>Active</Badge>}
            meta={<><span>12 steps</span><span>·</span><span>Intermediate</span></>}
            actions={<Button size="sm" variant="ghost" to="/learn?tab=labs">Open lab</Button>}
          />
          <ContentCard
            eyebrow="Guide"
            title="Build a repeatable recon workflow"
            description="A compact content card for editorial, feature, taxonomy, and grouped information."
            icon={<Compass />}
            meta={<><span>6 min read</span><span>·</span><span>Updated today</span></>}
            actions={<Button size="sm" variant="ghost" to="/blog">Read guide</Button>}
          />
          <ProfileCard
            media={<TeamPortrait name={leader.name} image={leader.image} width={leader.width} height={leader.height} />}
            name={leader.name}
            role={leader.role}
            handle={leader.handle ? `@${leader.handle}` : undefined}
            location={leader.location}
            bio={leader.bio}
            tags={leader.disciplines}
            action={<Button size="sm" variant="ghost" to={leader.profile}>View profile</Button>}
          />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <PlanCard
            eyebrow="Lab access"
            price="GHS 149"
            description="One plan card for pricing, tuition, instalments, and plan comparison."
            icon={<Target />}
            features={[
              { label: 'Hands-on labs', value: '40+' },
              { label: 'Bootcamp rooms', value: '12' },
              { label: 'Mentor reviews', value: 'Monthly' },
            ]}
            action={<Button size="sm" to="/qose/register">Choose plan</Button>}
          />
          <ResourceCard
            logoSrc={cardArtwork}
            logoAlt="Privilege Escalation badge"
            title="Linux privilege escalation cheat sheet"
            description="Resource cards keep the logo slot, short metadata, and one action."
            meta="PDF · 18 pages"
            actions={<Button size="sm" variant="ghost" to="/resources">Download</Button>}
          />
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-3">
          <StatCard icon={<Flame />} label="Current streak" value="7 days" hint="Best: 14 days" accent />
          <StatCard icon={<Target />} label="Labs complete" value="12" hint="3 in progress" />
          <StatGroupCard
            label="Learning summary"
            stats={[
              { icon: <BookOpen />, label: 'Courses', value: '4' },
              { icon: <Award />, label: 'Badges', value: '8' },
              { icon: <CheckCircle2 />, label: 'Tasks', value: '96' },
            ]}
          />
        </div>

        <CtaCard
          className="mt-4"
          eyebrow="Next step"
          title="Start a lab from the shared card recipes"
          description="CtaCard owns an inline call to action without creating another card shell."
          action={<Button size="sm" to="/learn">Browse learning</Button>}
          secondaryAction={<TextLink to="/resources">View resources</TextLink>}
        />
      </SectionCard>

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="Cards" icon={<Shield />}>
          <div className="space-y-4">
            <Card className="p-4 sm:p-5">
              <p className="type-h3 text-text-primary">Default card</p>
              <p className="type-body-sm mt-1 text-text-muted">bg-surface + 1px subtle border</p>
            </Card>
            <Card variant="nested" className="p-4 sm:p-5">
              <p className="type-h3 text-text-primary">Nested panel</p>
              <p className="type-body-sm mt-1 text-text-muted">bg-canvas inside a card</p>
            </Card>
            <Card variant="raised" className="p-4 sm:p-5">
              <p className="type-h3 text-text-primary">Raised surface</p>
              <p className="type-body-sm mt-1 text-text-muted">Menus and accordion rows</p>
            </Card>
            <Card selected className="p-4 sm:p-5">
              <p className="type-h3 text-text-primary">Selected</p>
              <p className="type-body-sm mt-1 text-text-muted">Accent border + 6% tint</p>
            </Card>
          </div>
        </SectionCard>

        <div className="space-y-6">
          <div>
            <RuleHeading>Stats</RuleHeading>
            <StatStrip
              className="mt-3"
              label="Summary"
              cells={[
                { value: '12', label: 'Labs', icon: <Target /> },
                { value: '48', label: 'Rooms', icon: <BookOpen /> },
                { value: '7', label: 'Streak', icon: <Flame />, accent: true },
              ]}
            />
          </div>
          <div>
            <RuleHeading action={<Button variant="ghost" size="sm" trailingIcon={<ChevronRight className="h-4 w-4" />}>View all</Button>}>
              Progress
            </RuleHeading>
            <div className="mt-4 space-y-4">
              <Progress label="Bootcamp" value={64} showValue />
              <Progress label="Weekly mission" value={40} size="strip" />
            </div>
          </div>
          <div>
            <RuleHeading>Badges &amp; avatars</RuleHeading>
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Badge>Default</Badge>
              <Badge variant="accent">Accent</Badge>
              <Badge variant="danger" pill>Locked</Badge>
              <Badge variant="success" pill>Complete</Badge>
              {[24, 32, 40, 48, 64].map((size) => (
                <Avatar key={size} name="operator" size={size as 24 | 32 | 40 | 48 | 64} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <SectionCard title="Gradient tones" icon={<Flame />} description="The only sanctioned gradients: quiet accent mixes, no glow or animation.">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {(['feature', 'hero', 'strip', 'header'] as const).map((tone) => (
            <Card key={tone} tone={tone} className="p-4 sm:p-5">
              <p className="type-h3 capitalize text-text-primary">{tone}</p>
              <p className="type-body-sm mt-1 text-text-muted">{`Card tone="${tone}"`}</p>
            </Card>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="TwoColumn" icon={<Compass />} description="The one page split: stacks below lg, literal grid templates from lg.">
        <TwoColumn split="profile">
          <Card className="min-w-0 p-4 sm:p-5">
            <p className="type-h3 text-text-primary">Left rail</p>
            <p className="type-body-sm mt-1 text-text-muted">4fr: identity, rank, trophy.</p>
          </Card>
          <Card className="min-w-0 p-4 sm:p-5">
            <p className="type-h3 text-text-primary">Main column</p>
            <p className="type-body-sm mt-1 text-text-muted">7fr: stats, activity, achievements.</p>
          </Card>
        </TwoColumn>
      </SectionCard>

      <SectionCard title="Learning hero" icon={<Shield />} description="Full-bleed gradient band with the item badge slanted behind the title.">
        <div className="overflow-hidden rounded-2xl border border-border-subtle">
          <LearningHero
            kicker="Hands-on lab"
            icon={heroBadge ? <img src={heroBadge.image} alt="" /> : undefined}
            title="Privilege escalation"
            description="Enumerate, escalate and prove impact across a Linux target."
            heroArtSrc={heroBadge?.image}
            stats={[
              { label: 'Difficulty', value: 'Intermediate' },
              { label: 'Time', value: '45 min', accent: true },
            ]}
          />
        </div>
      </SectionCard>

      <SectionCard
        title="Menu"
        icon={<Search />}
        actions={
          <div className="relative">
            <Button
              variant="secondary"
              data-menu-trigger
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
            >
              Open menu
            </Button>
            <Menu open={menuOpen} onClose={() => setMenuOpen(false)} className="absolute right-0 top-12">
              <MenuLabel>operator</MenuLabel>
              <MenuItem icon={<User />} to="/dashboard/profile">Profile</MenuItem>
              <MenuItem icon={<Settings />} to="/dashboard/settings">Settings</MenuItem>
              <MenuItem icon={<Award />} to="/dashboard/certificates">Certificates</MenuItem>
              <MenuSeparator />
              <MenuItem icon={<LogOut />} danger onClick={() => setMenuOpen(false)}>Sign out</MenuItem>
            </Menu>
          </div>
        }
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {[
            { icon: <Activity />, title: 'Activity', body: 'Recent completions.' },
            { icon: <CheckCircle2 />, title: 'Done', body: 'Finished this week.' },
            { icon: <Flag />, title: 'Mission', body: 'This week’s target.' },
          ].map((item) => (
            <Card key={item.title} variant="nested" className="p-4">
              <span className="text-accent [&_svg]:h-5 [&_svg]:w-5">{item.icon}</span>
              <p className="type-h3 mt-3 text-text-primary">{item.title}</p>
              <p className="type-body-sm mt-1 text-text-muted">{item.body}</p>
            </Card>
          ))}
        </div>
      </SectionCard>

      <SectionCard title="Small controls" icon={<CheckCircle2 />}>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            <Checkbox
              label="Remember this choice"
              description="Uses the shared 44px hit area."
              checked={checked}
              onChange={(event) => setChecked(event.target.checked)}
            />
            <div className="flex items-center gap-3">
              <IconButton label="Copy link" icon={<Info className="h-4 w-4" />} />
              <Tooltip content="Shared tooltip primitive">
                <Button variant="ghost" size="sm">Hover or focus</Button>
              </Tooltip>
            </div>
            <p className="type-body-sm text-text-secondary">
              Counts up in view: <StatCounter end={128} suffix=" labs" />
            </p>
          </div>
          <div className="space-y-4">
            <FilterTabs
              ariaLabel="Filter examples"
              activeKey={filter}
              onChange={setFilter}
              tabs={[
                { key: 'all', label: 'All', count: 12 },
                { key: 'labs', label: 'Labs', count: 8 },
                { key: 'courses', label: 'Courses' },
              ]}
            />
            <BatchPagination page={page} totalPages={4} onPageChange={setPage} />
            <div className="flex flex-wrap gap-3">
              <TextLink to="/dashboard">Dashboard link</TextLink>
              <TextLink href="https://qyvora.io" external>External link</TextLink>
            </div>
          </div>
        </div>
      </SectionCard>

      <SectionCard title="Status and feedback" icon={<Info />}>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            <InlineAlert variant="info" title="Information">A quiet status message.</InlineAlert>
            <InlineAlert variant="success" title="Saved">The change is complete.</InlineAlert>
            <InlineAlert variant="warning" title="Check">Review before continuing.</InlineAlert>
            <InlineAlert variant="danger" title="Failed">The request did not complete.</InlineAlert>
          </div>
          <div className="flex flex-wrap gap-4">
            {(['idle', 'running', 'success', 'warning', 'error', 'locked'] as const).map((status) => (
              <StatusIndicator key={status} status={status} label={status} />
            ))}
          </div>
        </div>
      </SectionCard>

      <SectionCard
        title="Loading and states"
        icon={<Info />}
        description="Loader, skeleton, empty, error and partial keep the same layout slot."
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          <Card className="flex min-h-[116px] flex-col justify-between p-3">
            <p className="type-label text-text-tertiary">Loader</p>
            <Button loading size="sm">Route boot</Button>
          </Card>
          <Card className="min-h-[116px] p-3">
            <p className="type-label text-text-tertiary">Skeleton</p>
            <div className="mt-3 space-y-2">
              <Skeleton className="h-3 w-3/4" />
              <Skeleton className="h-3 w-1/2" />
            </div>
          </Card>
          <EmptyState
            className="h-full py-8"
            title="No saved items"
            description="New saves appear here."
            action={<Button size="sm">Add item</Button>}
          />
          <ErrorState className="h-full" title="Could not load" message="Try again in a moment." />
        </div>
        <Card className="mt-3 p-3">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="type-label text-text-tertiary">Partial</p>
              <p className="type-body-sm truncate">12 labs loaded. Activity failed.</p>
            </div>
            <Button size="sm" variant="secondary">Retry activity</Button>
          </div>
          <ErrorState className="mt-3" message="Activity could not be loaded." />
        </Card>
      </SectionCard>

      <SectionCard title="Overlays" icon={<Shield />} description="Desktop dialog, mobile sheet and destructive confirmation.">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setDialogOpen(true)}>Open dialog</Button>
          <Button variant="secondary" onClick={() => setSheetOpen(true)}>Open sheet</Button>
          <Button variant="danger-outline" onClick={() => setConfirmOpen(true)}>Confirm removal</Button>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogContent title="Example dialog" description="DialogContent always renders a description for assistive technology.">
            <p className="type-body-sm text-text-secondary">Use this primitive for desktop overlays.</p>
            <DialogClose asChild>
              <Button className="mt-5">Close</Button>
            </DialogClose>
          </DialogContent>
        </Dialog>
        <ConfirmDialog
          open={confirmOpen}
          onOpenChange={setConfirmOpen}
          title="Remove this item?"
          description="This action cannot be undone."
          confirmLabel="Remove"
          destructive
          onConfirm={() => undefined}
        />
        <BottomSheet open={sheetOpen} onOpenChange={setSheetOpen}>
          <BottomSheetContent ariaLabel="Example sheet">
            <div className="space-y-4 p-4 sm:p-5">
              <p className="type-h3 text-text-primary">Example sheet</p>
              <p className="type-body-sm text-text-secondary">Use this primitive for mobile overlays.</p>
              <BottomSheetClose asChild>
                <Button variant="secondary">Close</Button>
              </BottomSheetClose>
            </div>
          </BottomSheetContent>
        </BottomSheet>
      </SectionCard>
    </div>
  );
};

export default Page;
