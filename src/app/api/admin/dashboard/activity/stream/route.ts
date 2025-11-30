import { NextRequest } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { isAdmin } from '@/lib/admin-utils';

// Server-Sent Events endpoint for real-time activity stream
export async function GET(request: NextRequest) {
    try {
        const session = await getServerSession(authOptions);
        if (!session || !isAdmin(session)) {
            return new Response('Unauthorized', { status: 401 });
        }

        // Create a ReadableStream for SSE
        const stream = new ReadableStream({
            async start(controller) {
                const encoder = new TextEncoder();
                let lastTimestamp = new Date().toISOString();

                const sendActivity = async () => {
                    try {
                        // Fetch new activities since last timestamp
                        const response = await fetch(
                            `${request.nextUrl.origin}/api/admin/dashboard/activity?since=${lastTimestamp}&limit=10`,
                            {
                                headers: {
                                    cookie: request.headers.get('cookie') || '',
                                },
                            }
                        );

                        if (response.ok) {
                            const data = await response.json();
                            if (data.activities && data.activities.length > 0) {
                                // Send each activity as an SSE event
                                data.activities.forEach((activity: any) => {
                                    const message = `data: ${JSON.stringify(activity)}\n\n`;
                                    controller.enqueue(encoder.encode(message));
                                });
                                lastTimestamp = data.timestamp || lastTimestamp;
                            }
                        }
                    } catch (error) {
                        console.error('Error fetching activities:', error);
                    }
                };

                // Send initial connection message
                controller.enqueue(encoder.encode(': connected\n\n'));

                // Poll for new activities every 5 seconds
                const interval = setInterval(sendActivity, 5000);

                // Initial fetch
                await sendActivity();

                // Cleanup on close
                request.signal.addEventListener('abort', () => {
                    clearInterval(interval);
                    controller.close();
                });
            },
        });

        return new Response(stream, {
            headers: {
                'Content-Type': 'text/event-stream',
                'Cache-Control': 'no-cache, no-transform',
                'Connection': 'keep-alive',
                'X-Accel-Buffering': 'no',
            },
        });
    } catch (error) {
        console.error('Error creating SSE stream:', error);
        return new Response('Internal Server Error', { status: 500 });
    }
}

