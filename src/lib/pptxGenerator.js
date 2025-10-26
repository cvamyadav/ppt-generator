import pptxgen from "pptxgenjs";

export class PowerPointGenerator {
  constructor() {
    this.pres = null;
    this.initializePresentation();
  }

  initializePresentation() {
    this.pres = new pptxgen();
    this.pres.layout = "LAYOUT_WIDE";
    
    // Define a clean, modern slide master
    this.pres.defineSlideMaster({
      title: "MASTER_SLIDE",
      background: { color: "FFFFFF" },
      objects: [
        {
          rect: {
            x: 0,
            y: 0,
            w: "100%",
            h: 0.4,
            fill: { color: "2D6BB2" }
          }
        },
        {
          text: {
            text: "AI Generated Presentation",
            options: {
              x: 0.5,
              y: 0.1,
              w: 5,
              h: 0.3,
              fontSize: 12,
              color: "FFFFFF",
              bold: true
            }
          }
        }
      ]
    });
  }

  generateFromJSON(slidesData) {
    this.initializePresentation();
    
    slidesData.forEach((slide, index) => {
      const slideObj = this.pres.addSlide({ masterName: "MASTER_SLIDE" });
      
      // Add title with different styling based on layout
      const titleOptions = {
        x: 0.5,
        y: 0.7,
        w: "90%",
        h: 0.8,
        fontSize: slide.layout === "title" ? 32 : 24,
        bold: true,
        color: "2D6BB2",
        align: slide.layout === "title" ? "center" : "left"
      };

      slideObj.addText(slide.title || `Slide ${index + 1}`, titleOptions);

      // Add content for content and section layouts
      if (slide.content && Array.isArray(slide.content) && slide.layout !== "title") {
        const contentY = slide.layout === "section" ? 2.0 : 1.8;
        
        slide.content.forEach((point, pointIndex) => {
          slideObj.addText(point, {
            x: 1.0,
            y: contentY + (pointIndex * 0.6),
            w: "85%",
            h: 0.5,
            fontSize: 14,
            color: "333333",
            bullet: { type: "bullet" }
          });
        });
      }

      // Add slide number
      slideObj.addText(`${index + 1}`, {
        x: "90%",
        y: "90%",
        w: 0.5,
        h: 0.5,
        fontSize: 12,
        color: "666666"
      });
    });

    return this.pres;
  }

  async generatePreview(slidesData) {
    try {
      const presentation = this.generateFromJSON(slidesData);
      
      // Use write instead of stream for browser compatibility
      const blob = await presentation.write({ 
        outputType: "blob",
        compression: false // Disable compression for better browser compatibility
      });
      
      return blob;
    } catch (error) {
      console.error('PPT Generation Error:', error);
      throw new Error(`Failed to generate presentation: ${error.message}`);
    }
  }

  async downloadPresentation(slidesData, fileName = "ai-presentation.pptx") {
    try {
      const presentation = this.generateFromJSON(slidesData);
      
      // Use write for download as well
      await presentation.writeFile({ 
        fileName: fileName,
        compression: false
      });
    } catch (error) {
      console.error('Download Error:', error);
      throw new Error(`Failed to download presentation: ${error.message}`);
    }
  }
}