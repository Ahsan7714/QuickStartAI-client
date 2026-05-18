/**
 * QuickStart AI - Backend API Integration
 * Replaces Pollinations with your own backend
 */

// const BACKEND_URL = 'http://localhost:3100'; // ✅ change this to your backend URL
const BACKEND_URL = 'https://quick-start-ai-server.vercel.app/api/v1';

/**
 * Generate chatbot response via backend
 */
export async function generateContent(prompt, options = {}) {
  try {
    const response = await fetch(`${BACKEND_URL}/api/v1/chatbot/getResponse`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        message: options.message || prompt,
        messages: options.messages || [],
        session_id: options.session_id,
        chatbot_id: options.chatbot_id,
      }),
    });

    const data = await response.json();
    if (data.success) return data.data;
    throw new Error(data.message || 'Backend error');
  } catch (error) {
    console.error('API Error:', error);
    return "Sorry, I'm unable to respond right now. Please try again later.";
  }
}

/**
 * Generate streaming content (simulate streaming)
 */
export async function generateContentStream(prompt, onUpdate, options = {}) {
  try {
    const response = await generateContent(prompt, options);
    const words = response.split(' ');
    let currentContent = '';

    for (let i = 0; i < words.length; i++) {
      currentContent += (i > 0 ? ' ' : '') + words[i];
      if (onUpdate) onUpdate(currentContent);
      await new Promise(resolve => setTimeout(resolve, 50));
    }

    return response;
  } catch (error) {
    console.error('Streaming Error:', error);
    throw error;
  }
}

/**
 * Generate JSON content
 */
export async function generateJSONContent(prompt, options = {}) {
  try {
    const response = await generateContent(prompt, options);
    const jsonMatch = response.match(/\{[\s\S]*\}|\[[\s\S]*\]/);
    if (jsonMatch) {
      try { return JSON.parse(jsonMatch[0]); } 
      catch (e) { return response; }
    }
    return response;
  } catch (error) {
    console.error('JSON Generation Error:', error);
    throw error;
  }
}

/**
 * Main class
 */
export class PollinationsAI {
  constructor(config = {}) {
    this.backendUrl = config.backendUrl || BACKEND_URL;
  }

  async generateContent(prompt, options = {}) {
    return generateContent(prompt, { ...options, backendUrl: this.backendUrl });
  }

  async generateContentStream(prompt, onUpdate, options = {}) {
    return generateContentStream(prompt, onUpdate, { ...options, backendUrl: this.backendUrl });
  }

  async generateJSONContent(prompt, options = {}) {
    return generateJSONContent(prompt, { ...options, backendUrl: this.backendUrl });
  }
}

export default PollinationsAI;