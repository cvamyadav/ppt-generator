
const GEMINI_API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const GEMINI_API_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash-exp:generateContent`;

export class GeminiAI {
  constructor(apiKey) {
    this.apiKey = apiKey || GEMINI_API_KEY;
  }

  async generateSlideContent(prompt, existingSlides = []) {
    try {
      const systemPrompt = `You are an AI assistant that generates structured PowerPoint presentation content. 
      
IMPORTANT: Return ONLY a valid JSON array, no additional text, no markdown, no code blocks.

Each object in the array must represent a slide with these exact properties:
- "title": string (the slide title)
- "content": array of strings (bullet points for the slide content)
- "layout": string (must be one of: "title", "content", "section")

User request: ${prompt}

${existingSlides.length > 0 ? `Current slides to modify: ${JSON.stringify(existingSlides)}` : 'Generate new slides based on the user request.'}

Example format:
[
  {
    "title": "Introduction",
    "content": ["Welcome to the presentation", "Agenda overview", "Key objectives"],
    "layout": "title"
  },
  {
    "title": "Main Topics",
    "content": ["Topic 1 details", "Topic 2 details", "Topic 3 details"],
    "layout": "content"
  }
]`;

      const response = await fetch(`${GEMINI_API_URL}?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contents: [{
            parts: [{
              text: systemPrompt
            }]
          }],
          generationConfig: {
            temperature: 0.3, // Lower temperature for more consistent JSON
            maxOutputTokens: 2000,
            responseMimeType: "application/json",
          }
        })
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Gemini API error: ${response.status} - ${errorText}`);
      }

      const data = await response.json();
      
      if (!data.candidates || !data.candidates[0] || !data.candidates[0].content) {
        throw new Error('Invalid response structure from Gemini API');
      }

      const text = data.candidates[0].content.parts[0].text;
      console.log('Raw AI Response:', text); // For debugging
      
      // Clean and parse the JSON response
      const parsedSlides = this.cleanAndParseJSON(text);
      
      // Validate the structure
      this.validateSlideStructure(parsedSlides);
      
      return parsedSlides;
      
    } catch (error) {
      console.error('Gemini AI Error:', error);
      throw new Error(`Failed to generate slide content: ${error.message}`);
    }
  }

  cleanAndParseJSON(text) {
    try {
      // First, try to parse directly
      return JSON.parse(text);
    } catch (directError) {
      console.log('Direct parse failed, trying cleaned parse...');
      
      // Clean the text and try again
      let cleanedText = text
        .replace(/```json\n?/g, '') // Remove json code blocks
        .replace(/```\n?/g, '') // Remove any code blocks
        .replace(/^\[/, '[') // Ensure it starts with [
        .replace(/\]$/, ']') // Ensure it ends with ]
        .trim();

      // Try to find JSON array pattern
      const jsonMatch = cleanedText.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          return JSON.parse(jsonMatch[0]);
        } catch (matchError) {
          console.log('Matched JSON parse failed:', matchError);
        }
      }

      // If all else fails, return a default structure
      console.error('All JSON parsing attempts failed, returning default structure');
      return this.getDefaultSlides();
    }
  }

  validateSlideStructure(slides) {
    if (!Array.isArray(slides)) {
      throw new Error('Slides data is not an array');
    }

    slides.forEach((slide, index) => {
      if (typeof slide !== 'object' || slide === null) {
        throw new Error(`Slide at index ${index} is not an object`);
      }

      if (!slide.title || typeof slide.title !== 'string') {
        slide.title = `Slide ${index + 1}`;
      }

      if (!Array.isArray(slide.content)) {
        slide.content = [];
      }

      if (!slide.layout || !['title', 'content', 'section'].includes(slide.layout)) {
        slide.layout = 'content';
      }
    });
  }

  getDefaultSlides() {
    return [
      {
        title: "Welcome Presentation",
        content: [
          "This is a sample presentation",
          "Created with AI assistance",
          "Edit your prompt to customize"
        ],
        layout: "title"
      },
      {
        title: "Getting Started",
        content: [
          "Describe your presentation topic",
          "Request specific slide content",
          "Ask for edits or additions"
        ],
        layout: "content"
      }
    ];
  }
}