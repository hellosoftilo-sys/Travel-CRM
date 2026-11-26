import { brandConfig } from './brand.config';

export const publicContentConfig = {
  hero: {
    badge: `Trusted Travel Partner • ${brandConfig.agencyName}`,
    title: 'Explore the World With Us',
    subtitle:
      'Whether you are planning a family holiday, Hajj & Umrah journey, study abroad application, or overseas work permit, our travel specialists craft transparent quotations tailored to your goals.',
    primaryCta: {
      label: 'Explore All Packages',
      href: '/packages',
    },
    secondaryCta: {
      label: 'Request Custom Quote',
      href: '/contact',
    },
  },
  stats: [
    { label: 'Verified Tour Packages', value: '50+' },
    { label: 'Happy Travelers Guided', value: '4,800+' },
    { label: 'Transparent Pricing', value: '100%' },
    { label: 'Dedicated Travel Support', value: '24/7' },
  ],
  features: [
    {
      title: '100% Transparent Quotations',
      description:
        'Every quotation clearly lists inclusions, exclusions, validity dates, and itemized pricing with zero hidden charges.',
    },
    {
      title: 'Tailored Group & Family Itineraries',
      description:
        'Flexible travel dates and customized hotel/transport arrangements designed around your family or corporate group.',
    },
    {
      title: 'Fast Bangla & English Consultation',
      description:
        'Get rapid, accurate responses and official branded PDF quotations directly from our travel specialists.',
    },
  ],
  faqs: [
    {
      question:
        'Why choose Daily Fly Travel & Tours as your travel agency in Bangladesh?',
      answer:
        'Daily Fly Travel & Tours provides transparent itemized quotations with zero hidden charges, verified holiday and Hajj & Umrah packages, air ticketing, student and work permit file preparation, and 24/7 online application tracking.',
    },
    {
      question: 'What travel and visa services does Daily Fly provide?',
      answer:
        'We handle domestic and international air ticket booking, curated holiday and group tour packages, VIP and economy Hajj & Umrah packages, university admission and student visa counseling, plus tourist, business, and work permit documentation support.',
    },
    {
      question: 'How can I track my visa or travel application status online?',
      answer:
        'Every submitted inquiry receives a unique Tracking Code. Enter your tracking code anytime on the Daily Fly File Status Tracker at daily-fly.com/track-status to check verified milestones and required document status 24/7.',
    },
    {
      question:
        'How do I request a custom tour quotation or free visa eligibility check?',
      answer:
        'Submit your travel details or visa questions on our Contact & Eligibility page at daily-fly.com/contact, or call our office desk directly for fast Bangla and English consultation and official quotations.',
    },
  ],
};
