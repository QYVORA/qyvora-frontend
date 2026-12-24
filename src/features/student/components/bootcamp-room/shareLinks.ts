export interface ShareUrls {
  twitter: string;
  linkedin: string;
  facebook: string;
}

export const buildShareText = (roomTitle: string, cpEarned: number): string =>
  `I completed "${roomTitle}" on QYVORA and earned ${cpEarned} CP. Train with me:`;

export const buildShareUrls = (text: string, link: string): ShareUrls => ({
  twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(link)}`,
  linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`,
  facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`,
});

export const fallbackReferralLink = (): string =>
  `${window.location.origin}/register`;
