// OCR Adapter System for Unaniverse
// Supports multiple OCR providers with fallback capabilities

export interface OCRResult {
  text: string;
  confidence?: number;
  rawData?: any;
  provider: string;
  processingTime?: number;
}

export interface OCRAdapter {
  name: string;
  processImage(imageBuffer: Buffer, options?: any): Promise<OCRResult>;
  isAvailable(): Promise<boolean>;
}

// Base OCR Adapter
abstract class BaseOCRAdapter implements OCRAdapter {
  abstract name: string;
  
  abstract processImage(imageBuffer: Buffer, options?: any): Promise<OCRResult>;
  
  async isAvailable(): Promise<boolean> {
    return true;
  }

  protected validateImageBuffer(buffer: Buffer): void {
    if (!buffer || buffer.length === 0) {
      throw new Error('Invalid image buffer');
    }
    
    // Check file size (10MB limit)
    const maxSize = 10 * 1024 * 1024; // 10MB
    if (buffer.length > maxSize) {
      throw new Error('Image file too large. Maximum size is 10MB.');
    }
  }

  protected getFileType(buffer: Buffer): string {
    // Check file signatures
    if (buffer[0] === 0xFF && buffer[1] === 0xD8) return 'image/jpeg';
    if (buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4E && buffer[3] === 0x47) return 'image/png';
    if (buffer[0] === 0x25 && buffer[1] === 0x50 && buffer[2] === 0x44 && buffer[3] === 0x46) return 'application/pdf';
    return 'unknown';
  }
}

// Tesseract OCR Adapter (Self-hosted)
export class TesseractOCRAdapter extends BaseOCRAdapter {
  name = 'tesseract';
  private tesseract: any = null;

  async isAvailable(): Promise<boolean> {
    try {
      // Check if Tesseract is available
      const { createWorker } = await import('tesseract.js');
      return true;
    } catch {
      return false;
    }
  }

  async processImage(imageBuffer: Buffer, options: any = {}): Promise<OCRResult> {
    this.validateImageBuffer(imageBuffer);
    
    const startTime = Date.now();
    
    try {
      const { createWorker } = await import('tesseract.js');
      
      const worker = await createWorker({
        logger: m => console.log(m)
      });

      await worker.loadLanguage('eng');
      await worker.initialize('eng');

      const { data: { text, confidence } } = await worker.recognize(imageBuffer);
      
      await worker.terminate();

      return {
        text: text.trim(),
        confidence,
        provider: this.name,
        processingTime: Date.now() - startTime,
        rawData: { confidence }
      };
    } catch (error) {
      throw new Error(`Tesseract OCR failed: ${error.message}`);
    }
  }
}

// Google Vision OCR Adapter
export class GoogleVisionOCRAdapter extends BaseOCRAdapter {
  name = 'google';
  private apiKey: string;

  constructor(apiKey: string) {
    super();
    this.apiKey = apiKey;
  }

  async isAvailable(): Promise<boolean> {
    return !!this.apiKey;
  }

  async processImage(imageBuffer: Buffer, options: any = {}): Promise<OCRResult> {
    this.validateImageBuffer(imageBuffer);
    
    const startTime = Date.now();
    
    try {
      const base64Image = imageBuffer.toString('base64');
      
      const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [{
            image: {
              content: base64Image
            },
            features: [{
              type: 'TEXT_DETECTION',
              maxResults: 1
            }]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Google Vision API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.responses && data.responses[0] && data.responses[0].textAnnotations) {
        const textAnnotation = data.responses[0].textAnnotations[0];
        return {
          text: textAnnotation?.description || '',
          confidence: textAnnotation?.score || 0,
          provider: this.name,
          processingTime: Date.now() - startTime,
          rawData: data.responses[0]
        };
      }

      return {
        text: '',
        provider: this.name,
        processingTime: Date.now() - startTime,
        rawData: data
      };
    } catch (error) {
      throw new Error(`Google Vision OCR failed: ${error.message}`);
    }
  }
}

// AWS Textract OCR Adapter
export class AWSTextractOCRAdapter extends BaseOCRAdapter {
  name = 'aws';
  private region: string;
  private accessKeyId: string;
  private secretAccessKey: string;

  constructor(region: string, accessKeyId: string, secretAccessKey: string) {
    super();
    this.region = region;
    this.accessKeyId = accessKeyId;
    this.secretAccessKey = secretAccessKey;
  }

  async isAvailable(): Promise<boolean> {
    return !!(this.region && this.accessKeyId && this.secretAccessKey);
  }

  async processImage(imageBuffer: Buffer, options: any = {}): Promise<OCRResult> {
    this.validateImageBuffer(imageBuffer);
    
    const startTime = Date.now();
    
    try {
      // This would require AWS SDK setup
      // For now, return a placeholder implementation
      throw new Error('AWS Textract integration requires AWS SDK setup');
    } catch (error) {
      throw new Error(`AWS Textract OCR failed: ${error.message}`);
    }
  }
}

// OCR.space API Adapter
export class OCRSpaceAdapter extends BaseOCRAdapter {
  name = 'ocr_space';
  private apiKey: string;

  constructor(apiKey: string) {
    super();
    this.apiKey = apiKey;
  }

  async isAvailable(): Promise<boolean> {
    return !!this.apiKey;
  }

  async processImage(imageBuffer: Buffer, options: any = {}): Promise<OCRResult> {
    this.validateImageBuffer(imageBuffer);
    
    const startTime = Date.now();
    
    try {
      const formData = new FormData();
      formData.append('file', new Blob([imageBuffer]), 'image.jpg');
      formData.append('apikey', this.apiKey);
      formData.append('language', 'eng');
      formData.append('isOverlayRequired', 'false');

      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`OCR.space API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (data.ParsedResults && data.ParsedResults[0]) {
        return {
          text: data.ParsedResults[0].ParsedText || '',
          confidence: data.ParsedResults[0].TextOverlay?.Lines?.[0]?.Words?.[0]?.Confidence || 0,
          provider: this.name,
          processingTime: Date.now() - startTime,
          rawData: data
        };
      }

      return {
        text: '',
        provider: this.name,
        processingTime: Date.now() - startTime,
        rawData: data
      };
    } catch (error) {
      throw new Error(`OCR.space OCR failed: ${error.message}`);
    }
  }
}

// OCR Manager - Main interface for OCR operations
export class OCRManager {
  private adapters: OCRAdapter[] = [];
  private primaryAdapter: OCRAdapter | null = null;

  constructor() {
    this.initializeAdapters();
  }

  private initializeAdapters(): void {
    // Initialize adapters based on environment variables
    const ocrProvider = import.meta.env.VITE_OCR_PROVIDER || 'tesseract';
    
    switch (ocrProvider) {
      case 'tesseract':
        this.adapters.push(new TesseractOCRAdapter());
        break;
      case 'google':
        const googleApiKey = import.meta.env.VITE_GOOGLE_VISION_API_KEY;
        if (googleApiKey) {
          this.adapters.push(new GoogleVisionOCRAdapter(googleApiKey));
        }
        break;
      case 'aws':
        const awsRegion = import.meta.env.VITE_AWS_REGION;
        const awsAccessKey = import.meta.env.VITE_AWS_ACCESS_KEY_ID;
        const awsSecretKey = import.meta.env.VITE_AWS_SECRET_ACCESS_KEY;
        if (awsRegion && awsAccessKey && awsSecretKey) {
          this.adapters.push(new AWSTextractOCRAdapter(awsRegion, awsAccessKey, awsSecretKey));
        }
        break;
      case 'ocr_space':
        const ocrSpaceApiKey = import.meta.env.VITE_OCR_SPACE_API_KEY;
        if (ocrSpaceApiKey) {
          this.adapters.push(new OCRSpaceAdapter(ocrSpaceApiKey));
        }
        break;
    }

    // Add fallback adapters
    if (ocrProvider !== 'tesseract') {
      this.adapters.push(new TesseractOCRAdapter());
    }
    
    if (ocrProvider !== 'ocr_space') {
      const ocrSpaceApiKey = import.meta.env.VITE_OCR_SPACE_API_KEY;
      if (ocrSpaceApiKey) {
        this.adapters.push(new OCRSpaceAdapter(ocrSpaceApiKey));
      }
    }

    this.primaryAdapter = this.adapters[0] || null;
  }

  async processImage(imageBuffer: Buffer, options: any = {}): Promise<OCRResult> {
    if (!this.primaryAdapter) {
      throw new Error('No OCR adapters available');
    }

    let lastError: Error | null = null;

    for (const adapter of this.adapters) {
      try {
        const isAvailable = await adapter.isAvailable();
        if (!isAvailable) {
          console.warn(`OCR adapter ${adapter.name} is not available`);
          continue;
        }

        console.log(`Processing image with ${adapter.name}...`);
        const result = await adapter.processImage(imageBuffer, options);
        
        if (result.text && result.text.trim().length > 0) {
          console.log(`OCR successful with ${adapter.name}`);
          return result;
        }
      } catch (error) {
        console.error(`OCR adapter ${adapter.name} failed:`, error);
        lastError = error as Error;
        continue;
      }
    }

    throw new Error(`All OCR adapters failed. Last error: ${lastError?.message || 'Unknown error'}`);
  }

  getAvailableAdapters(): string[] {
    return this.adapters.map(adapter => adapter.name);
  }

  async testAdapter(adapterName: string): Promise<boolean> {
    const adapter = this.adapters.find(a => a.name === adapterName);
    if (!adapter) return false;
    
    try {
      return await adapter.isAvailable();
    } catch {
      return false;
    }
  }
}

// Singleton instance
export const ocrManager = new OCRManager();
