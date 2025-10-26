import { useState } from 'react';
import ChatInterface from './component/ChatInterface';
import PPTPreview from './component/PPTPreview';
import ChatHistory from './component/ChatHistory';
import './App.css'

function App() {
  const [currentPPT, setCurrentPPT] = useState(null)
  const [chatHistory, setChatHistory] = useState([])
  const [isLoading, setIsLoading] = useState(false)

  const addToHistory = (prompt, response) => {
    setChatHistory(prev => [...prev, { prompt, response, timestamp: new Date() }])
  }

  return (
    <div className="app">
      <header className="app-header">
        <h1>AI PowerPoint Generator</h1>
        <p>Create and edit presentations through chat</p>
      </header>
      
      <div className="app-layout">
        <div className="chat-section">
          <ChatInterface 
            onPPTGenerate={setCurrentPPT}
            onHistoryAdd={addToHistory}
            isLoading={isLoading}
            setIsLoading={setIsLoading}
          />
          <ChatHistory history={chatHistory} />
        </div>
        
        <div className="preview-section">
          <PPTPreview 
            pptData={currentPPT}
            isLoading={isLoading}
          />
        </div>
      </div>
    </div>
  )
}

export default App