import Github from '@/components/svgs/Github';
import LinkedIn from '@/components/svgs/LinkedIn';
import Mail from '@/components/svgs/Mail';

export const heroConfig = {
  name: 'Samim Reza',
  title: 'Senior AI Software Engineer',
  location: 'Dhaka, Bangladesh',
  avatar: '/assets/samim-avatar.jpg',
  role: 'Senior AI Software Engineer',
  company: 'SloanCode',
  companyCity: 'New York',
  // Read as one sentence: "Founder of Callisa and creator of Wasilah."
  ventures: [
    { role: 'Founder', name: 'Callisa', href: 'https://www.banglabot.xyz' },
    { role: 'Creator', name: 'Wasilah', href: 'https://mywasilah.com' },
  ],
  summary: 'I build voice agents, RAG systems and ML pipelines.',
  // The live call path behind the SloanCode receptionist.
  callStack: ['Twilio', 'OpenAI Realtime', 'FastAPI'],
  now: [
    {
      name: 'SloanCode',
      detail: 'Senior AI Software Engineer',
      href: 'https://app.sloancode.com/',
    },
    { name: 'Callisa', detail: 'Founder', href: 'https://www.banglabot.xyz' },
    { name: 'Wasilah', detail: 'Creator', href: 'https://mywasilah.com' },
    {
      name: 'EON',
      detail: 'Open-source LLM agent world',
      href: 'https://eon-rose.vercel.app',
    },
  ],
  buttons: [
    {
      variant: 'default',
      text: 'Talk to my AI',
      href: '/chat',
      icon: 'Chat',
    },
    {
      variant: 'outline',
      text: 'Resume',
      href: '/resume',
      icon: 'CV',
    },
  ],
};

export const socialLinks = [
  {
    name: 'LinkedIn',
    href: 'https://www.linkedin.com/in/samim-reza',
    icon: <LinkedIn />,
  },
  {
    name: 'Github',
    href: 'https://github.com/samim-reza',
    icon: <Github />,
  },
  {
    name: 'Email',
    href: 'mailto:samimreza2111@gmail.com',
    icon: <Mail />,
  },
];
