import OpenAI from 'openai';

const deepseek = new OpenAI({
  baseURL: 'https://api.deepseek.com',
  apiKey: process.env.DEEPSEEK_API_KEY,
});

const MODEL = 'deepseek-chat';

export async function getSummary(content) {
  const prompt = `You are a helpful study assistant. Read the following study note content and provide:
1. A 3-bullet-point summary of the key points.
2. One quiz question based on the content to test understanding.

Return your response as a valid JSON object with this exact structure:
{
  "bullets": ["bullet point 1", "bullet point 2", "bullet point 3"],
  "quizQuestion": "Your quiz question here?"
}

Note content:
${content}`;

  const response = await deepseek.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: 'You are a helpful study assistant that returns only valid JSON.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 500,
  });

  const text = response.choices[0].message.content.trim();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse AI response as JSON');
  }

  return JSON.parse(jsonMatch[0]);
}

export async function getQuiz(content) {
  const prompt = `You are a helpful study assistant. Based on the following study note content, generate 3 multiple-choice quiz questions (MCQs) to test understanding.

Return your response as a valid JSON object with this exact structure:
{
  "questions": [
    {
      "question": "What is ...?",
      "options": ["A. option", "B. option", "C. option", "D. option"],
      "correctIndex": 0
    }
  ]
}

Each question must have exactly 4 options (labeled A through D). correctIndex must be 0-3 indicating the correct answer.

Note content:
${content}`;

  const response = await deepseek.chat.completions.create({
    model: MODEL,
    messages: [
      { role: 'system', content: 'You are a helpful study assistant that returns only valid JSON.' },
      { role: 'user', content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 800,
  });

  const text = response.choices[0].message.content.trim();
  const jsonMatch = text.match(/\{[\s\S]*\}/);
  if (!jsonMatch) {
    throw new Error('Failed to parse AI response as JSON');
  }

  return JSON.parse(jsonMatch[0]);
}
