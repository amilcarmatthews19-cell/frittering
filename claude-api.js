// Claude API Integration for AI Assistant Features
let claudeApiKey = null;

export function initializeClaudeAPI(config) {
  claudeApiKey = config.apiKey;
}

export async function askClaude(prompt, context = '') {
  if (!claudeApiKey || claudeApiKey === 'YOUR_CLAUDE_API_KEY') {
    console.warn('Claude API key not configured');
    return getDefaultResponse(context);
  }

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': claudeApiKey,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-3-5-sonnet-20241022',
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: prompt
          }
        ],
        system: getSystemPrompt(context)
      })
    });

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const data = await response.json();
    return data.content[0].text;
  } catch (error) {
    console.error('Claude API error:', error);
    return getDefaultResponse(context);
  }
}

function getSystemPrompt(context) {
  const prompts = {
    lunar: `You are a helpful gardening assistant specializing in lunar and solar cycles. 
You provide practical gardening advice based on moon phases and seasonal patterns. 
Be concise and actionable. Mention specific dates or phases when helpful.
Always be warm and encouraging about gardening pursuits.`,
    
    soil: `You are an expert in soil science and composting. 
Help gardeners understand soil composition, composting techniques, and improving soil health.
Give practical, detailed advice. Reference specific soil amendments and techniques.
Be encouraging and focus on sustainable gardening practices.`,
    
    assistant: `You are a personal assistant for a busy creative professional in the film industry.
Help with email writing, schedule management, stress relief, and workflow optimization.
Be concise and actionable. Suggest practical solutions.
Be supportive and understanding of the high-pressure environment.`,
    
    wellness: `You are a wellness and mindfulness coach.
Provide gentle reminders, motivational quotes, and stress-relief techniques.
Be warm, supportive, and encouraging.
Keep responses brief and actionable.`
  };

  return prompts[context] || prompts.assistant;
}

function getDefaultResponse(context) {
  const defaults = {
    lunar: '🌙 Lunar cycles guidance: Plant leafy greens during waxing moon, root crops during waning moon. We\'re working on full real-time lunar data integration!',
    soil: '🪨 Soil tip: Layer your compost with "greens" (nitrogen) and "browns" (carbon) in a 3:1 ratio for best results. We\'re connecting Claude for personalized advice!',
    assistant: '🤖 Claude will help you manage your creative workflow. API integration in progress!',
    wellness: '✨ Take a moment to breathe. You\'re doing great. Full wellness assistant coming soon!',
    default: '🤖 Claude API integration coming soon. Make sure your API key is configured in config.js!'
  };

  return defaults[context] || defaults.default;
}

// Quick helpers for common prompts

export async function getSoilAdvice(question) {
  return askClaude(`As a soil and composting expert, answer this gardening question: ${question}`, 'soil');
}

export async function getLunarAdvice(question) {
  return askClaude(`Using lunar cycles knowledge, answer: ${question}`, 'lunar');
}

export async function getStudioAssistance(query) {
  return askClaude(`Help with this film industry workflow question: ${query}`, 'assistant');
}

export async function getWellnessPrompt() {
  return askClaude('Generate a short, encouraging wellness tip for someone juggling a busy day.', 'wellness');
}

export async function generateMotivationalQuote() {
  return askClaude('Generate one short, genuine motivational quote for someone who works hard every day.', 'wellness');
}
