import { createChatHandler } from '@/server/chat/handler';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const handle = createChatHandler();

export { handle as GET, handle as POST };
