// 
import { useState, useRef, useEffect } from 'react'
import { GeminiAI } from '../lib/gemini'
import { PowerPointGenerator } from '../lib/pptxGenerator'

const ChatInterface = ({ onPPTGenerate, onHistoryAdd, isLoading, setIsLoading }) => {
  const [input, setInput] = useState('')
  const [currentSlides, setCurrentSlides] = useState([])
  const [error, setError] = useState('')
  const [chatMessages, setChatMessages] = useState([])
  const [isTyping, setIsTyping] = useState(false)
  const chatContainerRef = useRef(null)

  const geminiAI = new GeminiAI()
  const pptGenerator = new PowerPointGenerator()

  // Auto-scroll to bottom when new messages are added
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight
    }
  }, [chatMessages])

  const addMessage = (text, isUser = false) => {
    setChatMessages(prev => [...prev, {
      id: Date.now(),
      text,
      isUser,
      timestamp: new Date()
    }])
  }

  const simulateTyping = async (callback) => {
    setIsTyping(true)
    // Add a small delay to simulate AI thinking
    await new Promise(resolve => setTimeout(resolve, 1000))
    setIsTyping(false)
    callback()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!input.trim() || isLoading) return

    const userMessage = input.trim()
    setInput('')
    setError('')
    addMessage(userMessage, true)

    setIsLoading(true)
    
    try {
      const slidesData = await geminiAI.generateSlideContent(userMessage, currentSlides)
      
      if (!slidesData || !Array.isArray(slidesData)) {
        throw new Error('Invalid response from AI')
      }

      setCurrentSlides(slidesData)
      
      // Generate PPT preview
      const pptBlob = await pptGenerator.generatePreview(slidesData)
      
      if (pptBlob && pptBlob.size > 0) {
        const pptUrl = URL.createObjectURL(pptBlob)
        
        onPPTGenerate({
          url: pptUrl,
          slidesData: slidesData,
          fileName: `presentation-${Date.now()}.pptx`
        })
        
        const aiResponse = `I've generated a presentation with ${slidesData.length} slides: "${slidesData[0]?.title || 'Untitled'}"`
        
        simulateTyping(() => {
          addMessage(aiResponse, false)
          onHistoryAdd(userMessage, `Generated presentation with ${slidesData.length} slides`)
        })
      } else {
        throw new Error('Failed to generate presentation file')
      }
      
    } catch (error) {
      console.error('Error:', error)
      const errorMessage = `Sorry, I encountered an error: ${error.message}`
      
      simulateTyping(() => {
        addMessage(errorMessage, false)
        setError(`Failed to generate: ${error.message}`)
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleQuickAction = async (action) => {
    const actions = {
      'Add Summary': 'Add a summary slide at the end',
      'Simplify': 'Simplify the content to make it more concise',
      'Expand': 'Expand the content with more details and examples',
      'Add Images': 'Add placeholder for images in each slide',
      'More Slides': 'Add 2 more slides to expand on the topic'
    }

    const prompt = actions[action]
    if (!prompt) return

    setInput(prompt)
    // Trigger the action
    setTimeout(() => {
      const fakeEvent = { preventDefault: () => {} }
      handleSubmit(fakeEvent)
    }, 100)
  }

  const handleExamplePrompt = (prompt) => {
    setInput(prompt)
  }

  const clearChat = () => {
    setChatMessages([])
    setCurrentSlides([])
    setError('')
  }

  return (
    <div className="chat-interface-full">
      {/* Header */}
      <div className="chat-header">
        <div className="header-content">
          <h1>AI Presentation Assistant</h1>
          <p>Create and edit PowerPoint presentations through conversation</p>
        </div>
        <button 
          onClick={clearChat} 
          className="clear-chat-btn"
          disabled={isLoading}
        >
          Clear Chat
        </button>
      </div>

      {/* Main Content */}
      <div className="chat-main-content">
        {/* Chat Messages */}
        <div className="chat-messages-container" ref={chatContainerRef}>
          {chatMessages.length === 0 ? (
            <div className="welcome-message">
              <div className="welcome-icon">🎯</div>
              <h3>Welcome to AI Presentation Builder</h3>
              <p>Start by describing the presentation you want to create, or try one of the examples below:</p>
              
              <div className="example-prompts-grid">
                <div className="example-prompt-card" onClick={() => handleExamplePrompt("Create a 5-slide business plan presentation for a tech startup")}>
                  <div className="prompt-icon">💼</div>
                  <h4>Business Plan</h4>
                  <p>5-slide tech startup pitch</p>
                </div>
                
                <div className="example-prompt-card" onClick={() => handleExamplePrompt("Make a 4-slide educational presentation about climate change and solutions")}>
                  <div className="prompt-icon">🌍</div>
                  <h4>Climate Change</h4>
                  <p>4-slide educational deck</p>
                </div>
                
                <div className="example-prompt-card" onClick={() => handleExamplePrompt("Create a 3-slide marketing strategy presentation for a new product launch")}>
                  <div className="prompt-icon">📈</div>
                  <h4>Marketing Strategy</h4>
                  <p>3-slide product launch plan</p>
                </div>
                
                <div className="example-prompt-card" onClick={() => handleExamplePrompt("Generate a 6-slide project proposal for a mobile app development")}>
                  <div className="prompt-icon">📱</div>
                  <h4>Project Proposal</h4>
                  <p>6-slide app development plan</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="messages-list">
              {chatMessages.map((message) => (
                <div
                  key={message.id}
                  className={`message ${message.isUser ? 'user-message' : 'ai-message'}`}
                >
                  <div className="message-avatar">
                    {message.isUser ? 'YOU' : 'AI'}
                  </div>
                  <div className="message-content">
                    <div className="message-text">{message.text}</div>
                    <div className="message-time">
                      {message.timestamp.toLocaleTimeString([], { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </div>
                  </div>
                </div>
              ))}
              
              {isTyping && (
                <div className="message ai-message typing-message">
                  <div className="message-avatar">🤖</div>
                  <div className="message-content">
                    <div className="typing-indicator">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="error-message">
              <div className="error-icon">⚠️</div>
              <div className="error-text">{error}</div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        {currentSlides.length > 0 && (
          <div className="quick-actions-panel">
            <h4>Quick Actions</h4>
            <div className="quick-actions-grid">
              <button 
                onClick={() => handleQuickAction('Add Summary')}
                disabled={isLoading}
                className="action-btn"
              >
                <span className="action-icon">📝</span>
                Add Summary
              </button>
              
              <button 
                onClick={() => handleQuickAction('Simplify')}
                disabled={isLoading}
                className="action-btn"
              >
                <span className="action-icon">✂️</span>
                Simplify Content
              </button>
              
              <button 
                onClick={() => handleQuickAction('Expand')}
                disabled={isLoading}
                className="action-btn"
              >
                <span className="action-icon">🔍</span>
                Expand Details
              </button>
              
              <button 
                onClick={() => handleQuickAction('More Slides')}
                disabled={isLoading}
                className="action-btn"
              >
                <span className="action-icon">➕</span>
                Add Slides
              </button>
            </div>
          </div>
        )}

        {/* Input Area */}
        <div className="chat-input-container">
          <form onSubmit={handleSubmit} className="chat-input-form">
            <div className="input-wrapper">
              <input
              style={{color:'black'}}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Describe your presentation... (e.g., Create a 5-slide presentation about artificial intelligence)"
                disabled={isLoading}
                className="chat-input"
              />
              <button 
                type="submit" 
                disabled={isLoading || !input.trim()}
                className="send-button"
              >
                {isLoading ? (
                  <div className="loading-spinner"></div>
                ) : (
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                  </svg>
                )}
              </button>
            </div>
            
            <div className="input-hints">
              <span>💡 Try: "Add more bullet points" or "Change the title to..."</span>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ChatInterface