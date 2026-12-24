import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Edit3, User, TrendingUp, Calendar, Bug } from 'lucide-react';
import { useAuth } from '@/core/contexts/AuthContext';
import { useToast } from '@/core/contexts/ToastContext';
import request from '@/core/services/request';
import { useProfile } from '@/shared/hooks/useProfile';
import { useSkillAchievements } from '@/shared/hooks/useSkillAchievements';
import EditModal from '../components/EditModal';
import { usePageDataReady } from '@/shared/components/PageLoader';
import SEO from '@/shared/components/SEO';
import ProfileIdentityBlock from '@/shared/components/profile/ProfileIdentityBlock';
import ProfileLayout from '@/shared/components/profile/ProfileLayout';
import RankLevelCard from '@/shared/components/profile/RankLevelCard';
import SocialAccountConnection from '@/shared/components/profile/SocialAccountConnection';
import ReferralCard from '@/shared/components/profile/ReferralCard';
import CpLogo from '@/shared/components/CpLogo';
import ProfileMetricsStrip from '@/shared/components/profile/ProfileMetricsStrip';
import AchievementsSection from '@/shared/components/profile/AchievementsSection';
import ContributionCalendar from '@/shared/components/profile/ContributionCalendar';
import ActivityTimeline from '@/shared/components/profile/ActivityTimeline';
import CoursesModule from '@/shared/components/profile/CoursesModule';
import CertificatesModule from '@/shared/components/profile/CertificatesModule';
import SectionCard from '@/shared/components/ui/SectionCard';
import { useUserCredentials } from '@/shared/hooks/useUserCredentials';
import TrophyCabinet from '@/shared/components/profile/TrophyCabinet';
import type { ProfileSectionId } from '@/shared/types/profile';
import { publicProfileHref } from '@/shared/config/publicProfile';

const getApiErrorMessage = (error: unknown): string | undefined => {
  if (typeof error !== 'object' || error === null || !('response' in error)) return undefined;
  const response = error.response;
  if (typeof response !== 'object' || response === null || !('data' in response)) return undefined;
  const data = response.data;
  if (typeof data !== 'object' || data === null || !('error' in data)) return undefined;
  return typeof data.error === 'string' ? data.error : undefined;
};

const AVATAR_MIME_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/avif'];
const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

const Profile: React.FC = () => {
  const { username: paramUsername } = useParams<{ username?: string }>();
  const { user: authUser } = useAuth();
  const { addToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();
  const [editOpen, setEditOpen] = useState(false);

  const {
    profile,
    rawProfile,
    loading,
    activityDates,
    isOwnProfile,
    setRawProfile,
    refetch,
  } = useProfile({ paramUsername, authUser });

  const { achievements: skillAchievements } = useSkillAchievements();

  const {
    credentials,
    loading: credentialsLoading,
    error: credentialsError,
  } = useUserCredentials(isOwnProfile ? profile?.id : undefined);

  // Notify the outcome of the GitHub/Google linking flow (backend redirects here).
  const githubResult = searchParams.get('github');
  const githubError = searchParams.get('github_error');
  const googleResult = searchParams.get('google');
  const googleError = searchParams.get('google_error');
  const linkedProvider = googleResult || googleError ? 'Google' : 'GitHub';
  const linkedResult = googleResult || githubResult;
  const linkedError = googleError || githubError;
  useEffect(() => {
    if (!isOwnProfile || (!linkedResult && !linkedError)) return;
    if (linkedResult === 'connected') {
      addToast(`${linkedProvider} connected.`, 'success');
      refetch();
    } else if (linkedError) {
      const messages: Record<string, string> = {
        no_alternative_login: `Set a password before disconnecting ${linkedProvider}.`,
        github_already_linked: 'That GitHub account is already linked to another QYVORA account.',
        github_already_connected: 'This account already has a different GitHub account connected.',
        google_already_linked: 'That Google account is already linked to another QYVORA account.',
        google_already_connected: 'This account already has a different Google account connected.',
        provider_not_configured: `${linkedProvider} is not available right now.`,
      };
      addToast(messages[linkedError] || `Could not connect ${linkedProvider}.`, 'error');
    }
    // Strip the result params so a refresh does not replay the toast.
    const next = new URLSearchParams(searchParams);
    next.delete('github');
    next.delete('github_error');
    next.delete('google');
    next.delete('google_error');
    setSearchParams(next, { replace: true });
  }, [isOwnProfile, linkedResult, linkedError, linkedProvider]);

  const editInitial = profile ? {
    name: profile.displayName,
    hackerHandle: profile.username,
    bio: profile.bio,
    organization: profile.organization,
    website: profile.website,
    github: profile.github,
    linkedin: profile.linkedin,
    twitter: profile.twitter,
    country: profile.country,
  } : {
    name: '',
    hackerHandle: '',
    bio: '',
    organization: '',
    website: '',
    github: '',
    linkedin: '',
    twitter: '',
    country: '',
  };

  const handleAvatarChange = async (file: File) => {
    if (!AVATAR_MIME_TYPES.includes(file.type)) {
      addToast('Use a JPG, PNG, WEBP, GIF, or AVIF image.', 'error');
      return;
    }
    if (file.size > MAX_AVATAR_BYTES) {
      addToast('Photo must be 2 MB or smaller.', 'error');
      return;
    }
    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await request.post<{ avatarUrl?: string }>('/profile/avatar', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const avatarUrl = String(res.data.avatarUrl || '');
      if (rawProfile) setRawProfile({ ...rawProfile, avatarUrl });
      addToast('Profile photo updated.', 'success');
    } catch (err) {
      addToast(getApiErrorMessage(err) || 'Could not upload the photo. Please try again.', 'error');
    }
  };

  const handlePublicProfileChange = async (next: boolean) => {
    try {
      await request.put('/profile', { publicProfile: next });
      if (rawProfile) setRawProfile({ ...rawProfile, publicProfile: next });
      addToast(next ? 'Your profile is now public.' : 'Your profile is now hidden.', 'success');
    } catch (err) {
      addToast(getApiErrorMessage(err) || 'Could not update profile visibility.', 'error');
    }
  };

  const visibleSections: ProfileSectionId[] = useMemo(() => {
    if (!profile) return [];
    const sections: ProfileSectionId[] = ['identity', 'stats', 'achievements'];
    if (Object.keys(activityDates).length > 0 || profile.completedRooms.length > 0) {
      sections.push('activity');
    }
    if ((profile.completedRooms).length > 0) sections.push('labs');
    if (profile.labsCompleted > 0 || (profile.completedCourseIds).length > 0 || (profile.completedLabIds).length > 0) {
      sections.push('courses');
    }
    if (isOwnProfile) sections.push('credentials');
    sections.push('trophy');
    return sections;
  }, [profile, activityDates, isOwnProfile]);

  usePageDataReady(!loading && !!profile);
  if (loading || !profile) return null;

  const rankLabel = profile.rank || 'Operator';
  const publicPath = publicProfileHref(profile.username);

  return (
    <div className="min-h-full bg-canvas">
      <SEO
        title={`@${profile.username}'s Profile`}
        description={`View the operator profile, rank, and accomplishments of @${profile.username} on QYVORA. - ${rankLabel} | ${(profile.cp).toLocaleString()} CP earned.`}
        noindex
      />

      <ProfileLayout
        handle={profile.username}
        avatarUrl={profile.avatarUrl}
        showCredentials={isOwnProfile}
        onAvatarChange={isOwnProfile ? handleAvatarChange : undefined}
      >
        <aside className="w-full min-w-0 lg:self-stretch">
          <div className="w-full space-y-6 lg:sticky lg:top-[calc(var(--app-topbar-offset,var(--app-topbar-h,80px))+24px)]">
            <section id="profile-section-identity">
              <ProfileIdentityBlock
                id={profile.id}
                handle={profile.username}
                name={profile.displayName || undefined}
                bio={profile.bio || undefined}
                organization={profile.organization || undefined}
                email={isOwnProfile ? profile.email : undefined}
                actions={isOwnProfile ? [
                  { label: 'Edit profile', onClick: () => setEditOpen(true), icon: <Edit3 className="h-4 w-4" /> },
                ] : []}
                showShare
                showPublicView={isOwnProfile && profile.publicProfile && Boolean(publicPath)}
                publicViewPath={publicPath ?? undefined}
                publicProfile={profile.publicProfile}
                onPublicProfileChange={isOwnProfile ? handlePublicProfileChange : undefined}
                joinDate={profile.joinDate || undefined}
                country={profile.country || undefined}
                website={profile.website || undefined}
                github={profile.github || (profile.githubConnected ? profile.githubProfileUrl : '') || undefined}
                githubConnected={profile.githubConnected}
                githubPublic={profile.githubPublic}
                githubProfileUrl={profile.githubProfileUrl}
                githubUsername={profile.githubUsername}
                linkedin={profile.linkedin || undefined}
                twitter={profile.twitter || undefined}
              />
            </section>

            <RankLevelCard
              rank={rankLabel}
              tierId={profile.progression?.tierId}
              lifetimeXp={profile.lifetimeXp}
              nextRank={profile.progression?.next?.name}
              progress={profile.progression?.progress}
              pointsToNext={profile.progression?.pointsToNext}
              cp={profile.cp}
            />

            {isOwnProfile && (
              <SocialAccountConnection
                githubConnected={profile.githubConnected}
                githubUsername={profile.githubUsername}
                githubProfileUrl={profile.githubProfileUrl}
                githubPublic={profile.githubPublic}
                passwordSet={profile.passwordSet}
                twitter={profile.twitter}
                linkedin={profile.linkedin}
                website={profile.website}
                onChanged={refetch}
              />
            )}

            {isOwnProfile && <ReferralCard />}

            <section id="profile-section-trophy">
              <TrophyCabinet profile={profile} />
            </section>
          </div>
        </aside>

        <main className="w-full min-w-0 space-y-6">
          <section id="profile-section-stats">
            <ProfileMetricsStrip metrics={[
              { icon: <CpLogo className="h-4 w-4" />, value: profile.cp.toLocaleString(), accent: true, label: 'CP' },
              { icon: <User className="h-4 w-4" />, value: rankLabel, label: 'Rank' },
              { icon: <Bug className="h-4 w-4" />, value: profile.labsCompleted, label: 'Labs' },
              { icon: <TrendingUp className="h-4 w-4" />, value: profile.lifetimeXp.toLocaleString(), label: 'Lifetime XP' },
              { icon: <Calendar className="h-4 w-4" />, value: profile.joinDate ? new Date(profile.joinDate).getFullYear() : 'N/A', label: 'Since' },
            ]} />
          </section>

          <section id="profile-section-yearly">
            <SectionCard title="Yearly activity">
              <ContributionCalendar activityDates={activityDates} />
            </SectionCard>
          </section>

          <section id="profile-section-achievements">
            <AchievementsSection
              bootcampCompleted={profile.bootcampCompleted}
              completedPhaseIds={profile.completedPhaseIds}
              completedCourseIds={profile.completedCourseIds}
              skillAchievements={skillAchievements}
            />
          </section>

          {visibleSections.includes('activity') && (
            <section id="profile-section-activity">
              <ActivityTimeline profile={profile} />
            </section>
          )}

          {visibleSections.includes('courses') && (
            <section id="profile-section-courses">
              <CoursesModule
                labsCompleted={profile.labsCompleted}
                labIds={[...profile.completedCourseIds, ...profile.completedLabIds]}
                showAllHref="/dashboard/labs"
              />
            </section>
          )}

          {visibleSections.includes('credentials') && (
            <section id="profile-section-credentials">
              <CertificatesModule
                credentials={credentials}
                loading={credentialsLoading}
                error={credentialsError}
              />
            </section>
          )}
        </main>
      </ProfileLayout>

      {isOwnProfile && (
        <EditModal
          open={editOpen}
          onOpenChange={setEditOpen}
          initial={editInitial}
          onSaved={(data) => setRawProfile(data)}
        />
      )}
    </div>
  );
};

export default Profile;
