import { fetchAuthSession } from './amplify';

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface ChatMessage {
    role: 'user' | 'assistant';
    content: string;
}

export interface ChatResponse {
    message: string;
    tool_calls?: string[];
}

/**
 * Send a message to the Creo AI chatbot.
 * 
 * @param message - User's message
 * @param brandId - UUID of the current brand
 * @param conversationHistory - Previous messages for context
 * @returns AI response with optional tool call info
 */
/**
 * Stream a message to the Creo AI chatbot.
 * Yields partial chunks of the response.
 */
export async function* streamChatMessage(
    message: string,
    brandId: string,
    conversationHistory: ChatMessage[] = []
): AsyncGenerator<{ type: 'content' | 'tool' | 'error' | 'done', value?: string }, void, unknown> {
    const session = await fetchAuthSession();
    const accessToken = session.tokens?.accessToken?.toString();

    if (!accessToken) {
        throw new Error("Not authenticated");
    }

    // NOTE: Using /api/chat matching the backend router prefix
    const response = await fetch(`${API_BASE}/chat`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
            message,
            brand_id: brandId,
            conversation_history: conversationHistory,
        }),
    });

    if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.detail || "Failed to start chat stream");
    }

    if (!response.body) {
        throw new Error("No response body received");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            buffer += chunk;

            const lines = buffer.split('\n\n');
            buffer = lines.pop() || ''; // Keep incomplete line in buffer

            for (const line of lines) {
                if (line.startsWith('event: ')) {
                    const type = line.split('\n')[0].replace('event: ', '').trim();
                    const dataLine = line.split('\n').find(l => l.startsWith('data: '));

                    if (!dataLine) continue;

                    const dataStr = dataLine.replace('data: ', '').trim();

                    if (type === 'done') {
                        yield { type: 'done' };
                        return;
                    }

                    if (type === 'error') {
                        const err = JSON.parse(dataStr);
                        yield { type: 'error', value: err.detail };
                        return;
                    }

                    try {
                        const data = JSON.parse(dataStr);

                        if (type === 'message' && data.content) {
                            yield { type: 'content', value: data.content };
                        } else if (type === 'tool_start') {
                            yield { type: 'tool', value: `Using tool: ${data.tool}` };
                        }
                    } catch (e) {
                        console.warn('Failed to parse SSE data:', e);
                    }
                }
            }
        }
    } finally {
        reader.releaseLock();
    }
}
