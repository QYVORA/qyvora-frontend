import type { Bootcamp } from './bootcampData';
import { BOOTCAMPS } from './bootcampData';
import cpEmblem from '@/assets/branding/logos/cp-emblem.webp';
import { getLabBadgeImage } from '@/shared/learning/labBadges';
import { LABS } from '@/features/student/constants/labs';

const PUBLIC_LAB_ARTWORKS: string[] = LABS.slice(0, 4)
  .map((lab) => getLabBadgeImage(lab.id))
  .filter((src): src is string => Boolean(src));

const CP_ARTWORKS: string[] = [cpEmblem];

export interface BootcampPageFaq {
  question: string;
  answer: string;
}

export interface BootcampPageRelated {
  title: string;
  description: string;
  to: string;
  image?: string;
  /** Layered slanted artwork shown behind the card media. */
  artworks?: string[];
  badgeText: string;
}

export interface BootcampPageCopy {
  overview: {
    kicker: string;
    title: string;
    whatItIs: string;
    whoItIsFor: string;
    whatItCovers: string;
  };
  curriculum: {
    kicker: string;
    title: string;
    description: string;
    action: string;
  };
  rooms: {
    kicker: string;
    title: string;
  };
  faq: {
    kicker: string;
    title: string;
    items: BootcampPageFaq[];
  };
  related: {
    kicker: string;
    title: string;
    description: string;
    items: BootcampPageRelated[];
  };
  finalCta: {
    kicker: string;
    title: string;
    description: string;
    secondaryLabel: string;
    secondaryHref: string;
  };
}

const ETHICS_FAQ: BootcampPageFaq = {
  question: 'Do the labs involve testing real systems?',
  answer:
    'No. Every exercise runs in QYVORA-controlled labs or local virtual machines. Assessment work is taught inside written authorization and agreed rules of engagement only.',
};

export const BOOTCAMP_PAGE_COPY: Record<Bootcamp['id'], BootcampPageCopy> = {
  hpb: {
    overview: {
      kicker: 'The programme',
      title: 'Understand systems before tools',
      whatItIs: 'What it is',
      whoItIsFor: 'Who it is for',
      whatItCovers: 'What it covers',
    },
    curriculum: {
      kicker: 'The curriculum',
      title: 'Five phases, nineteen rooms',
      description: 'Pick a phase to see its rooms below. Each phase builds on the one before it.',
      action: 'Rooms',
    },
    rooms: {
      kicker: 'Room index',
      title: 'Rooms by phase',
    },
    faq: {
      kicker: 'Questions',
      title: 'Before you join HPB',
      items: [
        {
          question: 'Who is HPB for?',
          answer:
            'Beginners and early-stage learners with no prior security background. The programme starts from how systems, networks and web technologies work before introducing security tooling.',
        },
        {
          question: 'What does HPB cost?',
          answer: 'HPB is free. The programme is delivered through live sessions, labs, assignments and CTF exercises.',
        },
        {
          question: 'How long does HPB take?',
          answer: 'Six weeks across five phases and nineteen rooms. You can revisit the room index at any time.',
        },
        ETHICS_FAQ,
      ],
    },
    related: {
      kicker: 'Continue learning',
      title: 'What comes after HPB',
      description: 'Move into structured offensive security work, or keep practising in the public labs.',
      items: [
        {
          title: BOOTCAMPS.qose.name,
          description: BOOTCAMPS.qose.tagline,
          to: BOOTCAMPS.qose.path,
          image: BOOTCAMPS.qose.logo,
          badgeText: 'Advanced',
        },
        {
          title: 'Public labs',
          description: 'Short, focused labs for practising individual techniques on authorized targets.',
          to: '/learn?tab=labs',
          artworks: PUBLIC_LAB_ARTWORKS,
          badgeText: '5 labs',
        },
        {
          title: 'CyberPoints',
          description: 'A verifiable record of completed achievements across labs and bootcamp rooms.',
          to: '/cp',
          artworks: CP_ARTWORKS,
          badgeText: 'Rewards',
        },
      ],
    },
    finalCta: {
      kicker: 'Get started',
      title: 'Build the foundation first',
      description: 'Join HPB, work through the phases and move into QOSE when you are ready for advanced practice.',
      secondaryLabel: 'Join the HPB group',
      secondaryHref: BOOTCAMPS.hpb.whatsappUrl,
    },
  },
  qose: {
    overview: {
      kicker: 'The programme',
      title: 'From foundation to structured assessment work',
      whatItIs: 'What it is',
      whoItIsFor: 'Who it is for',
      whatItCovers: 'What it covers',
    },
    curriculum: {
      kicker: 'The curriculum',
      title: 'Six phases, twelve modules, forty-seven rooms',
      description:
        'The same engagement cycle repeats at increasing depth: reconnaissance, enumeration, attack surface, validation, exploitation, privilege escalation, lateral movement, evidence and report.',
      action: 'Rooms',
    },
    rooms: {
      kicker: 'Room index',
      title: 'Rooms by phase',
    },
    faq: {
      kicker: 'Questions',
      title: 'Before you join QOSE',
      items: [
        {
          question: 'What is the prerequisite?',
          answer:
            'Completion of Hacker Protocol Bootcamp or equivalent grounding in the Linux terminal, networking, scripting, reconnaissance, web security, OSINT and basic privilege escalation.',
        },
        {
          question: 'How long does QOSE take?',
          answer:
            'QOSE runs for three months online across six phases, twelve modules and forty-seven rooms, delivered on Kali Linux with VMs and containerized labs.',
        },
        {
          question: 'How is QOSE different from HPB?',
          answer:
            'HPB builds the foundation. QOSE begins where HPB ends and teaches you to conduct structured, authorized assessments, keep evidence and produce a professional report.',
        },
        ETHICS_FAQ,
      ],
    },
    related: {
      kicker: 'Continue learning',
      title: 'Build on the right foundation',
      description: 'Revisit HPB foundations or keep sharpening individual skills in the public labs.',
      items: [
        {
          title: BOOTCAMPS.hpb.name,
          description: BOOTCAMPS.hpb.tagline,
          to: BOOTCAMPS.hpb.path,
          image: BOOTCAMPS.hpb.logo,
          badgeText: 'Foundation',
        },
        {
          title: 'Public labs',
          description: 'Short, focused labs for practising individual techniques on authorized targets.',
          to: '/learn?tab=labs',
          artworks: PUBLIC_LAB_ARTWORKS,
          badgeText: '5 labs',
        },
        {
          title: 'CyberPoints',
          description: 'A verifiable record of completed achievements across labs and bootcamp rooms.',
          to: '/cp',
          artworks: CP_ARTWORKS,
          badgeText: 'Rewards',
        },
      ],
    },
    finalCta: {
      kicker: 'Get started',
      title: 'Move from tools to practice',
      description: 'Review the cohort details, choose a payment plan and begin the QOSE registration flow.',
      secondaryLabel: 'Join the QOSE group',
      secondaryHref: BOOTCAMPS.qose.whatsappUrl,
    },
  },
};
