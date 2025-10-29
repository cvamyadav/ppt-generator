# AI PowerPoint Generator

A React-based web application that leverages Google's Gemini AI to automatically generate PowerPoint presentations from user prompts.

## Features

- Interactive chat interface for presentation requirements
- Real-time PowerPoint preview
- AI-powered content generation using Gemini
- Chat history tracking
- Modern and responsive UI

## Tech Stack

- React + Vite
- Google Gemini AI
- pptxgenjs (for PowerPoint generation)
- CSS for styling

## Project Structure

```
src/
├── App.jsx               # Main application component
├── components/
│   ├── ChatHistory.jsx  # Component for displaying chat history
│   ├── ChatInterface.jsx # Main chat interaction component
│   └── PPTPreview.jsx   # PowerPoint preview component
└── lib/
    ├── gemini.js        # Gemini AI integration
    └── pptxGenerator.js # PowerPoint generation logic
```

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn
- Google Gemini API key

### Installation

1. Clone the repository:
```bash
git clone https://github.com/cvamyadav/ppt-generator.git
cd ppt-generator
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env` file in the root directory and add your Gemini API key:
```
VITE_GEMINI_API_KEY=your_api_key_here
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

## Usage

1. Enter your presentation requirements in the chat interface
2. The AI will process your request and generate presentation content
3. Preview the generated slides in real-time
4. Download the PowerPoint file when satisfied with the results

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.



## Acknowledgments

- Google Gemini AI for powerful content generation
- The React and Vite communities
- Contributors and users of this project
