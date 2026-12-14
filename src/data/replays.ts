// Sample runs. Node names and order come from my published workflow JSON in /public/workflows.
// The output shown for each node is SAMPLE DATA I wrote to show the shape of the data; no client data is used.
export type RNode = { name: string; kind: string; out: unknown };
export type Replay = { id: string; title: string; blurb: string; file?: string; nodes: RNode[] };

export const replays: Replay[] = [
  {
    id: 'booking',
    title: 'Chat booking agent',
    blurb: 'A message comes in, an AI agent talks to the prospect, a booking is made and the sheet is updated.',
    file: '/workflows/whatsapp-booking-agent-calcom.json',
    nodes: [
      { name: 'Webhook trigger', kind: 'Trigger', out: { from: '+000 000 0000', text: 'Hi, can I book a viewing on Friday afternoon?' } },
      { name: 'Switch: confirm vs chat', kind: 'Router', out: { route: 'chat', reason: 'message is a question, not a confirmation' } },
      { name: 'Retrieve prospect details', kind: 'Google Sheets', out: { name: 'Sample Prospect', status: 'new', last_contact: '2026-10-02' } },
      { name: 'AI booking assistant', kind: 'AI agent', out: { reply: 'Friday afternoon works. I have 2:00 pm or 4:30 pm free. Which suits you?', tool_call: 'check_availability' } },
      { name: 'Normalise booking time', kind: 'Code', out: { start_utc: '2026-10-16T14:00:00Z', timezone: 'Africa/Lagos' } },
      { name: 'Send booking', kind: 'HTTP request', out: { status: 201, booking_id: 'sample-48213' } },
      { name: 'Check booking status', kind: 'Switch', out: { branch: 'success' } },
      { name: 'Mark confirmed in sheet', kind: 'Google Sheets', out: { row: 14, status: 'booked' } },
    ],
  },
  {
    id: 'blog',
    title: 'Notion to WordPress blog agent',
    blurb: 'A Notion page is marked ready, an AI planner writes the post, and it is published to WordPress.',
    file: '/workflows/notion-to-wordpress-blog-agent.json',
    nodes: [
      { name: 'Watch Notion updates', kind: 'Trigger', out: { page: 'Sample topic: how to follow up a lead in 5 minutes', status: 'Ready' } },
      { name: 'Edit workflow variables', kind: 'Set', out: { tone: 'plain, friendly', length: '900 words', site: 'example.com' } },
      { name: 'AI task planner', kind: 'AI agent', out: { plan: ['research angle', 'outline', 'draft', 'meta description', 'publish'] } },
      { name: 'Write the article', kind: 'AI agent', out: { title: 'Follow up every lead in 5 minutes', words: 912, headings: 5 } },
      { name: 'Publish blog post', kind: 'WordPress', out: { status: 'publish', id: 1042, link: 'example.com/follow-up-leads' } },
      { name: 'Send email', kind: 'Email', out: { to: 'owner@example.com', subject: 'Post published', sent: true } },
    ],
  },
  {
    id: 'shorts',
    title: 'YouTube to Shorts auto-poster',
    blurb: 'A video link goes in, short clips are generated, polled until ready, then scheduled from a sheet.',
    file: '/workflows/youtube-to-shorts-auto-post.json',
    nodes: [
      { name: 'Receive YouTube URL', kind: 'Trigger', out: { url: 'youtube.com/watch?v=SAMPLE', shorts_wanted: 3 } },
      { name: 'Send video for shorts generation', kind: 'HTTP request', out: { project_id: 'sample-9921', status: 'processing' } },
      { name: 'Is video processing complete?', kind: 'If', out: { complete: false, action: 'wait and check again' } },
      { name: 'List generated clip ideas', kind: 'HTTP request', out: { clips: 3, best_score: 0.91 } },
      { name: 'Export HD short', kind: 'HTTP request', out: { exported: 3, format: '1080x1920' } },
      { name: 'Load publishing schedule', kind: 'Google Sheets', out: { slots: ['Mon 09:00', 'Wed 09:00', 'Fri 09:00'] } },
      { name: 'Publish short', kind: 'HTTP request', out: { platform: 'YouTube Shorts', scheduled: true } },
    ],
  },
];
