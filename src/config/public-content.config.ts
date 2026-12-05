import { brandConfig } from './brand.config';

export const publicContentConfig = {
  hero: {
    badge: `${brandConfig.agencyName} • Aviation, Visas & Curated Travel`,
    title: 'Fly Smarter. Travel Without Guesswork.',
    subtitle:
      'From international airfare sourcing and embassy-ready visa checklists to European work permits and guided Hajj & Umrah—every step comes with itemized pricing and 24/7 live file tracking.',
    primaryCta: {
      label: 'Explore Packages',
      href: '/packages',
    },
    secondaryCta: {
      label: 'Free Eligibility Check',
      href: '/contact',
    },
  },
  stats: [
    { label: 'Verified Tour & Umrah Plans', value: '50+' },
    { label: 'Travelers & Applicants Served', value: '800+' },
    { label: 'Itemized Quote Transparency', value: '100%' },
    { label: 'Online File Status Tracking', value: '24/7' },
  ],
  features: [
    {
      title: 'Itemized Official Quotations',
      description:
        'Every quote separates airline fares, government embassy fees, and agency service charges clearly—with validity dates and zero hidden fees.',
    },
    {
      title: 'Embassy-Ready File Preparation',
      description:
        'Country-specific document checklists, pre-submission verification, and structured follow-ups reduce avoidable delays and rejections.',
    },
    {
      title: 'Bilingual Desk & Live Tracker',
      description:
        'Consult directly with our team in Bangla or English and monitor every milestone anytime using your unique tracking code.',
    },
  ],
  faqs: [
    {
      question:
        `Why choose ${brandConfig.agencyName} as your travel agency in Bangladesh?`,
      answer:
        `${brandConfig.agencyName} provides transparent itemized quotations with zero hidden charges, verified holiday and Hajj & Umrah packages, air ticketing, student and work permit file preparation, and 24/7 online application tracking.`,
    },
    {
      question: `What travel and visa services does ${brandConfig.shortName} provide?`,
      answer:
        'We handle domestic and international air ticket booking, curated holiday and group tour packages, VIP and economy Hajj & Umrah packages, university admission and student visa counseling, plus tourist, business, and work permit documentation support.',
    },
    {
      question: 'How can I track my visa or travel application status online?',
      answer:
        `Every submitted inquiry receives a unique Tracking Code. Enter your tracking code anytime on the ${brandConfig.shortName} File Status Tracker at softilofly.com/track-status to check verified milestones and required document status 24/7.`,
    },
    {
      question:
        'How do I request a custom tour quotation or free visa eligibility check?',
      answer:
        'Submit your travel details or visa questions on our Contact & Eligibility page at softilofly.com/contact, or call our office desk directly for fast Bangla and English consultation and official quotations.',
    },
  ],
  about: {
    heroBadge: `About ${brandConfig.agencyName}`,
    heroTitle: 'Honest Guidance for Every Journey Ahead',
    heroSubtitle:
      'Built on transparency, verified documentation, and personal accountability, we help travelers, families, students, and overseas workers plan with confidence.',
    mission:
      'To deliver clear, itemized travel and visa consultancy with zero hidden charges—combining accurate documentation checklists, responsive air ticketing, and real-time file tracking for every client.',
    vision:
      'To be the most trusted travel and migration partner in Bangladesh, recognized for ethical guidance across holiday travel, sacred Hajj & Umrah journeys, international education, and legal overseas employment.',
    values: [
      {
        title: 'Zero Hidden Charges',
        description:
          'Every quotation separates government fees, airline fares, and agency service charges clearly before you commit.',
      },
      {
        title: 'Verified File Preparation',
        description:
          'Structured checklists and careful pre-submission review help prevent avoidable delays and documentation errors.',
      },
      {
        title: 'Personal Accountability',
        description:
          'Walk into our office or reach our desk directly in Bangla or English—with a dedicated tracking code for every file.',
      },
      {
        title: 'End-to-End Care',
        description:
          'From initial eligibility assessment and ticket booking to pre-departure briefing, we stay beside you at every milestone.',
      },
    ],
    owner: {
      badge: 'Founder & Leadership',
      sectionTitle: 'Message From the Owner',
      name: 'Mohammad Nur Uddin Hridoy',
      role: 'Founder & CEO',
      initials: 'MH',
      /**
       * Optional portrait path (e.g. '/images/owner.jpg').
       * Place the image inside `public/images/` and set this path to display the photo.
       */
      imageUrl: '/images/owner.jpg',
      quote:
        'Travel and overseas plans often carry a family’s biggest dreams and hard-earned savings. Our promise is simple: tell the truth, document every step transparently, and guide every client as if they were our own family.',
      bio: [
        `Founded with a clear commitment to ethical travel consultancy, ${brandConfig.agencyName} was established to give travelers and visa applicants in Bangladesh a reliable desk they can visit, question, and trust without uncertainty.`,
        'Having seen how confusing airfares, unclear visa requirements, and unverified promises can create stress for applicants, our leadership built a process centered on written itemized quotations, legal compliance, and 24/7 online file tracking.',
        'Whether you are booking an international flight, preparing for Hajj or Umrah, applying to an overseas university, or pursuing a verified work permit, our office door is always open for honest, direct consultation.',
      ],
      highlights: [
        'Direct Office Consultation & Oversight',
        '100% Itemized Official Quotations',
        'Ethical & Legal Visa File Standards',
        'Dedicated Bangla & English Support',
      ],
    },
  },
};
