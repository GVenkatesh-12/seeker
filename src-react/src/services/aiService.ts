// OpenAI API service for generating hints and explanations

const OPENAI_API_URL = 'https://api.openai.com/v1/chat/completions';

export interface AIRequest {
  prompt: string;
  apiKey?: string;
}

export interface AIResponse {
  response: string;
  error?: string;
}

// Get API key from environment or localStorage
const getApiKey = (): string | null => {
  // Check environment variable first (for Tauri/Vite)
  const envKey = (import.meta as any)?.env?.VITE_OPENAI_API_KEY;
  if (envKey) return envKey as string;
  
  // Fall back to localStorage
  return localStorage.getItem('openai_api_key');
};

export async function callOpenAI(request: AIRequest): Promise<AIResponse> {
  const apiKey = request.apiKey || getApiKey();
  
  if (!apiKey) {
    return {
      response: '',
      error: 'OpenAI API key not found. Please set VITE_OPENAI_API_KEY environment variable or configure in settings.',
    };
  }

  try {
    const response = await fetch(OPENAI_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: [
          {
            role: 'system',
            content: 'You are a helpful educational assistant. Provide clear, concise, and helpful responses to help students learn.',
          },
          {
            role: 'user',
            content: request.prompt,
          },
        ],
        max_tokens: 500,
        temperature: 0.7,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({ error: { message: 'Unknown error' } }));
      return {
        response: '',
        error: errorData.error?.message || `API error: ${response.status}`,
      };
    }

    const data = await response.json();
    const aiResponse = data.choices?.[0]?.message?.content || 'No response generated.';

    return {
      response: aiResponse.trim(),
    };
  } catch (error) {
    return {
      response: '',
      error: error instanceof Error ? error.message : 'Network error occurred',
    };
  }
}

export async function generateHint(prompt: string, apiKey?: string): Promise<AIResponse> {
  return callOpenAI({
    prompt: `Provide a helpful hint for this question without giving away the answer: ${prompt}`,
    apiKey,
  });
}

export async function generateExplanation(prompt: string, apiKey?: string): Promise<AIResponse> {
  return callOpenAI({
    prompt: `Explain the solution to this problem step by step: ${prompt}`,
    apiKey,
  });
}

// Store API key in localStorage
export function setApiKey(key: string): void {
  localStorage.setItem('openai_api_key', key);
}

// Remove API key from localStorage
export function clearApiKey(): void {
  localStorage.removeItem('openai_api_key');
}
