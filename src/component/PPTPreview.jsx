

import { useState, useEffect } from 'react'
import { PowerPointGenerator } from '../lib/pptxGenerator'


const PPTPreview = ({ pptData, isLoading }) => {
  const [previewUrl, setPreviewUrl] = useState(null)
  const [activeSlide, setActiveSlide] = useState(0)
  const [slidePreviews, setSlidePreviews] = useState([])
  const pptGenerator = new PowerPointGenerator()

  // Clean up URL when component unmounts
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [])

  useEffect(() => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }

    if (pptData?.url) {
      setPreviewUrl(pptData.url)
    }
    
    // Generate HTML previews of slides
    if (pptData?.slidesData) {
      const previews = pptData.slidesData.map((slide, index) => 
        createSlidePreview(slide, index)
      )
      setSlidePreviews(previews)
      setActiveSlide(0)
    }
  }, [pptData])

  const createSlidePreview = (slide, index) => {
    return {
      id: index,
      title: slide.title,
      content: slide.content,
      layout: slide.layout,
      number: index + 1
    }
  }

  const handleDownload = async () => {
    if (pptData?.slidesData) {
      try {
        await pptGenerator.downloadPresentation(pptData.slidesData, pptData.fileName)
      } catch (error) {
        console.error('Download failed:', error)
        alert(`Download failed: ${error.message}`)
      }
    }
  }

  const nextSlide = () => {
    setActiveSlide(prev => 
      prev < slidePreviews.length - 1 ? prev + 1 : prev
    )
  }

  const prevSlide = () => {
    setActiveSlide(prev => prev > 0 ? prev - 1 : prev)
  }

  const goToSlide = (index) => {
    setActiveSlide(index)
  }

  if (isLoading) {
    return (
      <div className="ppt-preview loading">
        <div className="spinner"></div>
        <p>Generating your presentation...</p>
      </div>
    )
  }

  if (!pptData || slidePreviews.length === 0) {
    return (
      <div className="ppt-preview empty">
        <div className="preview-header">
          <h3>Presentation Preview</h3>
        </div>
        <div className="empty-state">
          <div className="empty-icon">📊</div>
          <h4>No Presentation Generated</h4>
          <p>Your PowerPoint preview will appear here once you create a presentation.</p>
          <div className="empty-tips">
            <div className="tip">
              <span className="tip-icon">💡</span>
              <span>Describe your presentation in the chat</span>
            </div>
            <div className="tip">
              <span className="tip-icon">🎯</span>
              <span>Try "Create a 3-slide business presentation"</span>
            </div>
          </div>
        </div>
      </div>
    )
  }

  const currentSlide = slidePreviews[activeSlide]

  return (
    <div className="ppt-preview">
      {/* Header with download button */}
      <div className="preview-header">
        <div className="header-info">
          <h3>Presentation Preview</h3>
          <span className="slide-count">
            {slidePreviews.length} slide{slidePreviews.length !== 1 ? 's' : ''}
          </span>
        </div>
        <div className="preview-actions">
          <button onClick={handleDownload} className="download-btn">
            <span className="btn-icon">📥</span>
            Download PPTX
          </button>
        </div>
      </div>

      {/* Main Preview Area */}
      <div className="preview-content">
        {/* Slide Navigation */}
        <div className="slide-navigation">
          <button 
            onClick={prevSlide}
            disabled={activeSlide === 0}
            className="nav-btn prev-btn"
          >
            ← Previous
          </button>
          
          <div className="slide-indicators">
            {slidePreviews.map((_, index) => (
              <button
                key={index}
                onClick={() => goToSlide(index)}
                className={`slide-indicator ${activeSlide === index ? 'active' : ''}`}
              >
                {index + 1}
              </button>
            ))}
          </div>
          
          <button 
            onClick={nextSlide}
            disabled={activeSlide === slidePreviews.length - 1}
            className="nav-btn next-btn"
          >
            Next →
          </button>
        </div>

        {/* Current Slide Preview */}
        <div className="slide-preview-container">
          <div className={`slide-preview ${currentSlide.layout}`}>
            <div className="slide-header">
              <div className="slide-number">Slide {currentSlide.number}</div>
              <div className="slide-layout-badge">{currentSlide.layout}</div>
            </div>
            
            <div className="slide-content">
              <h2 className="slide-title">{currentSlide.title}</h2>
              
              {currentSlide.content && currentSlide.content.length > 0 && (
                <div className="slide-bullets">
                  {currentSlide.content.map((point, index) => (
                    <div key={index} className="bullet-point">
                      <span className="bullet">•</span>
                      <span className="bullet-text">{point}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            
            <div className="slide-footer">
              <div className="company-brand">AI Presentation Generator</div>
            </div>
          </div>
        </div>

        {/* Slide Progress */}
        <div className="slide-progress">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${((activeSlide + 1) / slidePreviews.length) * 100}%` }}
            ></div>
          </div>
          <div className="progress-text">
            Slide {activeSlide + 1} of {slidePreviews.length}
          </div>
        </div>
      </div>

      {/* Slides Overview */}
      <div className="slides-overview">
        <div className="overview-header">
          <h4>Slides Overview</h4>
          <span className="overview-count">{slidePreviews.length} slides</span>
        </div>
        
        <div className="slides-grid">
          {slidePreviews.map((slide, index) => (
            <div 
              key={slide.id}
              className={`slide-thumbnail ${activeSlide === index ? 'active' : ''}`}
              onClick={() => goToSlide(index)}
            >
              <div className="thumbnail-header">
                <span className="thumb-number">{slide.number}</span>
                <span className="thumb-layout">{slide.layout}</span>
              </div>
              <div className="thumbnail-content">
                <h5 className="thumb-title">{slide.title}</h5>
                <div className="thumb-bullets">
                  {slide.content.slice(0, 2).map((point, i) => (
                    <div key={i} className="thumb-bullet">
                      • {point.length > 30 ? point.substring(0, 30) + '...' : point}
                    </div>
                  ))}
                  {slide.content.length > 2 && (
                    <div className="thumb-more">+{slide.content.length - 2} more</div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default PPTPreview