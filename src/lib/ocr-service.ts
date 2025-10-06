// OCR Service Module for Unaniverse CRM
// This module provides a pluggable OCR architecture for processing prescriptions and medical reports

export interface OCRResult {
  text: string;
  confidence: number;
  processingTime: number;
  metadata?: Record<string, any>;
}

export interface OCRProvider {
  name: string;
  processImage(imageBuffer: Buffer): Promise<OCRResult>;
  processPDF(pdfBuffer: Buffer): Promise<OCRResult>;
  isAvailable(): boolean;
}

// Tesseract.js OCR Provider (Client-side)
export class TesseractOCRProvider implements OCRProvider {
  name = 'tesseract';
  
  async processImage(imageBuffer: Buffer): Promise<OCRResult> {
    const startTime = Date.now();
    
    try {
      // This would use Tesseract.js in a browser environment
      // For server-side, you'd need to use tesseract.js with node-canvas
      const { createWorker } = await import('tesseract.js');
      
      const worker = await createWorker();
      await worker.loadLanguage('eng');
      await worker.initialize('eng');
      
      const { data: { text, confidence } } = await worker.recognize(imageBuffer);
      await worker.terminate();
      
      return {
        text: text.trim(),
        confidence: confidence / 100,
        processingTime: Date.now() - startTime,
        metadata: { provider: 'tesseract' }
      };
    } catch (error) {
      throw new Error(`Tesseract OCR failed: ${error}`);
    }
  }
  
  async processPDF(pdfBuffer: Buffer): Promise<OCRResult> {
    // For PDF processing, you'd need to convert PDF to images first
    // This is a simplified implementation
    throw new Error('PDF processing not implemented for Tesseract provider');
  }
  
  isAvailable(): boolean {
    return typeof window !== 'undefined'; // Only available in browser
  }
}

// Google Vision API Provider
export class GoogleVisionOCRProvider implements OCRProvider {
  name = 'google-vision';
  private apiKey: string;
  
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }
  
  async processImage(imageBuffer: Buffer): Promise<OCRResult> {
    const startTime = Date.now();
    
    try {
      const base64Image = imageBuffer.toString('base64');
      
      const response = await fetch(`https://vision.googleapis.com/v1/images:annotate?key=${this.apiKey}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: base64Image,
              },
              features: [
                {
                  type: 'TEXT_DETECTION',
                  maxResults: 1,
                },
              ],
            },
          ],
        }),
      });
      
      const data = await response.json();
      
      if (data.responses && data.responses[0] && data.responses[0].textAnnotations) {
        const textAnnotation = data.responses[0].textAnnotations[0];
        return {
          text: textAnnotation.description || '',
          confidence: 0.9, // Google Vision doesn't provide confidence scores
          processingTime: Date.now() - startTime,
          metadata: { provider: 'google-vision' }
        };
      }
      
      return {
        text: '',
        confidence: 0,
        processingTime: Date.now() - startTime,
        metadata: { provider: 'google-vision' }
      };
    } catch (error) {
      throw new Error(`Google Vision OCR failed: ${error}`);
    }
  }
  
  async processPDF(pdfBuffer: Buffer): Promise<OCRResult> {
    // Google Vision API doesn't directly support PDF
    // You'd need to convert PDF to images first
    throw new Error('PDF processing not implemented for Google Vision provider');
  }
  
  isAvailable(): boolean {
    return !!this.apiKey;
  }
}

// AWS Textract Provider
export class AWSTextractOCRProvider implements OCRProvider {
  name = 'aws-textract';
  private accessKeyId: string;
  private secretAccessKey: string;
  private region: string;
  
  constructor(accessKeyId: string, secretAccessKey: string, region: string) {
    this.accessKeyId = accessKeyId;
    this.secretAccessKey = secretAccessKey;
    this.region = region;
  }
  
  async processImage(imageBuffer: Buffer): Promise<OCRResult> {
    const startTime = Date.now();
    
    try {
      // This would use AWS SDK for JavaScript
      const AWS = await import('aws-sdk');
      
      const textract = new AWS.Textract({
        accessKeyId: this.accessKeyId,
        secretAccessKey: this.secretAccessKey,
        region: this.region,
      });
      
      const params = {
        Document: {
          Bytes: imageBuffer,
        },
      };
      
      const result = await textract.detectDocumentText(params).promise();
      
      const text = result.Blocks
        ?.filter(block => block.BlockType === 'LINE')
        ?.map(block => block.Text)
        ?.join('\n') || '';
      
      return {
        text: text.trim(),
        confidence: 0.9, // AWS Textract doesn't provide overall confidence
        processingTime: Date.now() - startTime,
        metadata: { provider: 'aws-textract' }
      };
    } catch (error) {
      throw new Error(`AWS Textract OCR failed: ${error}`);
    }
  }
  
  async processPDF(pdfBuffer: Buffer): Promise<OCRResult> {
    const startTime = Date.now();
    
    try {
      const AWS = await import('aws-sdk');
      
      const textract = new AWS.Textract({
        accessKeyId: this.accessKeyId,
        secretAccessKey: this.secretAccessKey,
        region: this.region,
      });
      
      const params = {
        Document: {
          Bytes: pdfBuffer,
        },
      };
      
      const result = await textract.analyzeDocument(params).promise();
      
      const text = result.Blocks
        ?.filter(block => block.BlockType === 'LINE')
        ?.map(block => block.Text)
        ?.join('\n') || '';
      
      return {
        text: text.trim(),
        confidence: 0.9,
        processingTime: Date.now() - startTime,
        metadata: { provider: 'aws-textract' }
      };
    } catch (error) {
      throw new Error(`AWS Textract PDF OCR failed: ${error}`);
    }
  }
  
  isAvailable(): boolean {
    return !!(this.accessKeyId && this.secretAccessKey && this.region);
  }
}

// OCR.space API Provider
export class OCRSpaceProvider implements OCRProvider {
  name = 'ocr-space';
  private apiKey: string;
  
  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }
  
  async processImage(imageBuffer: Buffer): Promise<OCRResult> {
    const startTime = Date.now();
    
    try {
      const formData = new FormData();
      const blob = new Blob([imageBuffer], { type: 'image/jpeg' });
      formData.append('file', blob, 'image.jpg');
      formData.append('apikey', this.apiKey);
      formData.append('language', 'eng');
      
      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.ParsedResults && data.ParsedResults.length > 0) {
        const result = data.ParsedResults[0];
        return {
          text: result.ParsedText || '',
          confidence: result.TextOverlay?.Lines?.[0]?.Words?.[0]?.Confidence || 0,
          processingTime: Date.now() - startTime,
          metadata: { provider: 'ocr-space' }
        };
      }
      
      return {
        text: '',
        confidence: 0,
        processingTime: Date.now() - startTime,
        metadata: { provider: 'ocr-space' }
      };
    } catch (error) {
      throw new Error(`OCR.space API failed: ${error}`);
    }
  }
  
  async processPDF(pdfBuffer: Buffer): Promise<OCRResult> {
    const startTime = Date.now();
    
    try {
      const formData = new FormData();
      const blob = new Blob([pdfBuffer], { type: 'application/pdf' });
      formData.append('file', blob, 'document.pdf');
      formData.append('apikey', this.apiKey);
      formData.append('language', 'eng');
      
      const response = await fetch('https://api.ocr.space/parse/image', {
        method: 'POST',
        body: formData,
      });
      
      const data = await response.json();
      
      if (data.ParsedResults && data.ParsedResults.length > 0) {
        const result = data.ParsedResults[0];
        return {
          text: result.ParsedText || '',
          confidence: result.TextOverlay?.Lines?.[0]?.Words?.[0]?.Confidence || 0,
          processingTime: Date.now() - startTime,
          metadata: { provider: 'ocr-space' }
        };
      }
      
      return {
        text: '',
        confidence: 0,
        processingTime: Date.now() - startTime,
        metadata: { provider: 'ocr-space' }
      };
    } catch (error) {
      throw new Error(`OCR.space PDF API failed: ${error}`);
    }
  }
  
  isAvailable(): boolean {
    return !!this.apiKey;
  }
}

// OCR Service Manager
export class OCRService {
  private providers: OCRProvider[] = [];
  private defaultProvider: string;
  
  constructor(defaultProvider: string = 'tesseract') {
    this.defaultProvider = defaultProvider;
  }
  
  addProvider(provider: OCRProvider): void {
    this.providers.push(provider);
  }
  
  setDefaultProvider(providerName: string): void {
    this.defaultProvider = providerName;
  }
  
  async processImage(imageBuffer: Buffer, providerName?: string): Promise<OCRResult> {
    const provider = this.getProvider(providerName);
    
    if (!provider) {
      throw new Error(`OCR provider not found: ${providerName || this.defaultProvider}`);
    }
    
    if (!provider.isAvailable()) {
      throw new Error(`OCR provider not available: ${provider.name}`);
    }
    
    return await provider.processImage(imageBuffer);
  }
  
  async processPDF(pdfBuffer: Buffer, providerName?: string): Promise<OCRResult> {
    const provider = this.getProvider(providerName);
    
    if (!provider) {
      throw new Error(`OCR provider not found: ${providerName || this.defaultProvider}`);
    }
    
    if (!provider.isAvailable()) {
      throw new Error(`OCR provider not available: ${provider.name}`);
    }
    
    return await provider.processPDF(pdfBuffer);
  }
  
  private getProvider(providerName?: string): OCRProvider | null {
    const name = providerName || this.defaultProvider;
    return this.providers.find(p => p.name === name) || null;
  }
  
  getAvailableProviders(): string[] {
    return this.providers
      .filter(p => p.isAvailable())
      .map(p => p.name);
  }
}

// Factory function to create OCR service with environment-based configuration
export function createOCRService(): OCRService {
  const service = new OCRService();
  
  // Add Tesseract provider (always available in browser)
  service.addProvider(new TesseractOCRProvider());
  
  // Add Google Vision provider if API key is available
  const googleApiKey = process.env.VITE_GOOGLE_VISION_API_KEY;
  if (googleApiKey) {
    service.addProvider(new GoogleVisionOCRProvider(googleApiKey));
  }
  
  // Add AWS Textract provider if credentials are available
  const awsAccessKey = process.env.VITE_AWS_ACCESS_KEY_ID;
  const awsSecretKey = process.env.VITE_AWS_SECRET_ACCESS_KEY;
  const awsRegion = process.env.VITE_AWS_REGION;
  if (awsAccessKey && awsSecretKey && awsRegion) {
    service.addProvider(new AWSTextractOCRProvider(awsAccessKey, awsSecretKey, awsRegion));
  }
  
  // Add OCR.space provider if API key is available
  const ocrSpaceApiKey = process.env.VITE_OCR_SPACE_API_KEY;
  if (ocrSpaceApiKey) {
    service.addProvider(new OCRSpaceProvider(ocrSpaceApiKey));
  }
  
  return service;
}

// Utility functions for common OCR tasks
export async function extractTextFromPrescription(imageBuffer: Buffer): Promise<string> {
  const ocrService = createOCRService();
  const result = await ocrService.processImage(imageBuffer);
  return result.text;
}

export async function extractTextFromMedicalReport(pdfBuffer: Buffer): Promise<string> {
  const ocrService = createOCRService();
  const result = await ocrService.processPDF(pdfBuffer);
  return result.text;
}

// Error handling utilities
export class OCRError extends Error {
  constructor(
    message: string,
    public provider: string,
    public originalError?: Error
  ) {
    super(message);
    this.name = 'OCRError';
  }
}

export function handleOCRError(error: unknown): OCRError {
  if (error instanceof OCRError) {
    return error;
  }
  
  if (error instanceof Error) {
    return new OCRError(error.message, 'unknown', error);
  }
  
  return new OCRError('Unknown OCR error', 'unknown');
}
