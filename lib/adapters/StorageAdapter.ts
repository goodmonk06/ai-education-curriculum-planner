import { logger } from '../logger';

/**
 * Storage Adapter Interface
 * Implement this to support different storage backends (S3, Azure Blob, local filesystem, etc.)
 */
export interface IStorageAdapter {
  uploadFile(file: Buffer, filename: string, contentType: string): Promise<string>;
  downloadFile(url: string): Promise<Buffer>;
  deleteFile(url: string): Promise<void>;
  getSignedUrl(url: string, expiresIn?: number): Promise<string>;
}

/**
 * Default stub implementation (stores in memory)
 */
class StubStorageAdapter implements IStorageAdapter {
  private storage: Map<string, { buffer: Buffer; contentType: string }> = new Map();

  async uploadFile(file: Buffer, filename: string, contentType: string): Promise<string> {
    logger.info('[STUB] Uploading file', { filename, contentType, size: file.length });

    // Generate a fake URL
    const url = `/storage/${filename}`;
    this.storage.set(url, { buffer: file, contentType });

    // In production: upload to S3, Azure Blob, Google Cloud Storage, etc.
    return url;
  }

  async downloadFile(url: string): Promise<Buffer> {
    logger.info('[STUB] Downloading file', { url });

    const file = this.storage.get(url);
    if (!file) {
      throw new Error('File not found');
    }

    return file.buffer;
  }

  async deleteFile(url: string): Promise<void> {
    logger.info('[STUB] Deleting file', { url });
    this.storage.delete(url);
  }

  async getSignedUrl(url: string, expiresIn: number = 3600): Promise<string> {
    logger.info('[STUB] Generating signed URL', { url, expiresIn });
    // In production: generate signed URL with expiration
    return `${url}?signed=true&expires=${Date.now() + expiresIn * 1000}`;
  }
}

// Global adapter instance (can be swapped)
export let storageAdapter: IStorageAdapter = new StubStorageAdapter();

/**
 * Set a custom storage adapter
 */
export function setStorageAdapter(adapter: IStorageAdapter) {
  storageAdapter = adapter;
  logger.info('Storage adapter updated');
}
