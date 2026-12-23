import { Project } from '@/types/project';

export const projects: Project[] = [
  {
    title: 'SloanCode AI Receptionist',
    category: 'Voice AI',
    description:
      'Live, multi-tenant AI phone receptionist for New York restaurants and home services, with OpenAI Realtime voice over Twilio, CRM, kitchen flow, Toast/Square/Clover POS and Stripe.',
    image: '/project/sloancode.jpg',
    link: 'https://app.sloancode.com/',
    technologies: [
      'OpenAI Realtime',
      'Twilio',
      'FastAPI',
      'Redis',
      'PostgreSQL',
      'Next.js',
    ],
    slug: 'sloancode',
  },
  {
    title: 'EON',
    category: 'LLM agents',
    image: '/project/eon.jpg',
    description:
      'Living world where every inhabitant is an LLM agent and players can be born as one. The whole simulation runs inside Postgres (PL/pgSQL, pg_cron) on free tiers.',
    link: 'https://eon-rose.vercel.app',
    technologies: ['Next.js', 'Supabase', 'PostgreSQL', 'PL/pgSQL', 'pg_cron'],
    slug: 'eon',
  },
  {
    title: 'Callisa',
    category: 'Voice AI',
    image: '/project/callisa.jpg',
    description:
      'AI voice and chat agents for clinics, real estate, home services and e-commerce. Streaming STT, LLM and Azure TTS over Telnyx, plus web chat, WhatsApp, Messenger, SMS and calendar sync.',
    link: 'https://www.banglabot.xyz',
    technologies: [
      'FastAPI',
      'PostgreSQL',
      'Redis',
      'Telnyx',
      'Azure TTS',
      'Next.js',
    ],
    slug: 'callisa',
  },
  {
    title: 'Wasilah',
    category: 'Mobile app',
    image: '/project/wasilah.jpg',
    description:
      'Quran habit app built around one ayah a day, with a streak engine that survives timezone changes, DST, offline reads and device clock jumps, plus offline sync, reminders and guest mode.',
    link: 'https://mywasilah.com',
    technologies: ['Expo', 'React Native', 'TypeScript', 'Supabase'],
    github: 'https://github.com/samim-reza/Wasilah',
    slug: 'wasilah',
  },
  {
    title: 'Hide Me',
    category: 'Privacy',
    image: '/project/hideme.jpg',
    description:
      'Share photos and documents as view-only links that expire. Files are encrypted in the browser with AES-256-GCM, so the server never holds the key.',
    link: 'https://hideme.samimreza.me',
    technologies: ['React', 'TypeScript', 'Cloudflare Workers', 'Workers KV'],
    github: 'https://github.com/samim-reza/HideMe',
    slug: 'hideme',
  },
  {
    title: 'KobitaLM',
    category: 'Research',
    image: '/project/kobitalm.jpg',
    description:
      'Gemma 2 9B fine-tuned with LoRA and RAG for Bengali poetry generation. Published at IEEE COMPAS 2026.',
    link: 'https://huggingface.co/samim-reza/KobitaLM',
    technologies: ['PyTorch', 'Gemma 2', 'LoRA', 'RAG'],
    github: 'https://github.com/samim-reza/KobitaLM',
    slug: 'kobitalm',
  },
  {
    title: 'IRIS',
    category: 'Research',
    image: '/project/iris.jpg',
    description:
      'Human-in-the-loop active learning under noisy annotators, with a reliability gate and an introspection head. 285 reproducible runs on Fashion-MNIST, BloodMNIST and CIFAR-10. Under review at Elsevier Knowledge-Based Systems.',
    link: 'https://github.com/samim-reza/IRIS',
    technologies: ['PyTorch', 'Python', 'Active learning'],
    github: 'https://github.com/samim-reza/IRIS',
    slug: 'iris',
  },
  {
    title: 'Personal AI Assistant',
    category: 'LLM app',
    image: '/project/mychatbot.jpg',
    description:
      'The assistant on this site, answering questions as me. It streams replies from Claude, grounded in this site and a private profile, with rate limits and prompt caching.',
    link: 'https://samimreza.me/chat',
    technologies: ['Next.js', 'TypeScript', 'Claude', 'Prompt caching'],
    github: 'https://github.com/samim-reza/MyChatBot',
    slug: 'mychatbot',
  },
  {
    title: 'TrueDoc',
    category: 'SaaS',
    image: '/project/truedoc.jpg',
    description:
      'SaaS for digital document attestation in Bangladesh with QR-backed verification, role-based access for citizens, verifiers and organizations, JWT auth and BDT payments.',
    link: 'https://github.com/samim-reza/TrueDoc',
    technologies: ['Django', 'React', 'PostgreSQL'],
    github: 'https://github.com/samim-reza/TrueDoc',
    slug: 'truedoc',
  },
  {
    title: 'GoUp',
    category: 'Automation',
    image: '/project/goup.jpg',
    description:
      'Lead Ads automation platform that syncs pages and forms through Meta API webhooks, then triggers SMS follow-ups with Celery and Redis.',
    link: 'https://github.com/samim-reza/GoUp',
    technologies: ['Django', 'Celery', 'Redis', 'Twilio'],
    github: 'https://github.com/samim-reza/GoUp',
    slug: 'goup',
  },
  {
    title: 'WeCare Medical App',
    category: 'Healthcare',
    image: '/project/wecare.jpg',
    description:
      'Offline-first PWA for rural healthcare with AI-assisted triage running on Ollama and Qwen3-VL.',
    link: 'https://github.com/samim-reza/FutureBuilders2025_GreenU_Tensors',
    technologies: ['FastAPI', 'Ollama', 'Qwen3-VL', 'MySQL', 'PWA'],
    github: 'https://github.com/samim-reza/FutureBuilders2025_GreenU_Tensors',
    slug: 'wecare',
  },
  {
    title: 'Cirrhosis Outcome Prediction',
    category: 'Machine learning',
    image: '/project/cirrhosis.jpg',
    description:
      'Ensemble ML classifier using XGBoost, LightGBM and CatBoost over 55 engineered features, with a 14.5% accuracy gain.',
    technologies: ['XGBoost', 'LightGBM', 'CatBoost'],
    slug: 'cirrhosis-outcome-prediction',
  },
  {
    title: 'Hasib Academic System',
    category: 'Web app',
    image: '/project/hasib.jpg',
    description:
      'Production Django app for school admissions, attendance, notices, finance and PDF export for Bangla users.',
    link: 'https://hasibislamicacademy.github.io/',
    technologies: ['Django', 'PostgreSQL', 'Render'],
    github: 'https://github.com/samim-reza/Hasib_School',
    slug: 'hasib',
  },
  {
    title: 'Union Ledger',
    category: 'Web app',
    image: '/project/union.jpg',
    description:
      'Collaborative financial tracking with consensus-based voting for deposits, loans and investments.',
    link: 'https://samim-reza.github.io/union',
    technologies: ['Django', 'PostgreSQL'],
    github: 'https://github.com/samim-reza/union',
    slug: 'union',
  },
  {
    title: 'Mars Rover',
    category: 'Robotics',
    image: '/project/mars-rover.jpg',
    description:
      'ROS-based autonomous navigation system for Mars rover simulation with embedded systems.',
    link: 'https://github.com/samim-reza/Rover-robot',
    technologies: ['ROS', 'C++', 'Embedded'],
    github: 'https://github.com/samim-reza/Rover-robot',
    slug: 'mars-rover',
  },
];
