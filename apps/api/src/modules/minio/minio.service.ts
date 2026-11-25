import { Inject, Injectable, NotFoundException } from '@nestjs/common';

import { ConfigService } from '@nestjs/config';
import { Client } from 'minio';
import { randomUUID } from 'node:crypto';
import { Readable } from 'node:stream';
import { MINIO_CLIENT } from '../../constant/minio.constant.js';

@Injectable()
export class MinioService {
  private readonly bucket: string;

  constructor(
    @Inject(MINIO_CLIENT)
    private readonly client: Client,
    private readonly configService: ConfigService,
  ) {
    this.bucket = this.configService.getOrThrow<string>('MINIO_BUCKET');
  }

  /**
   * Upload a file from memory
   */
  async upload(file: Express.Multer.File, folder?: string): Promise<string> {
    const extension = file.originalname.split('.').pop();

    const objectName = [folder, `${randomUUID()}.${extension}`]
      .filter(Boolean)
      .join('/');

    await this.client.putObject(
      this.bucket,
      objectName,
      file.buffer,
      file.size,
      {
        'Content-Type': file.mimetype,
      },
    );

    return objectName;
  }

  /**
   * Get an object as a readable stream
   */
  async download(objectName: string): Promise<Readable> {
    try {
      return await this.client.getObject(this.bucket, objectName);
    } catch (error) {
      throw new NotFoundException('File not found');
    }
  }

  /**
   * Generate a temporary download URL
   */
  async getPresignedUrl(objectName: string, expiry = 3600): Promise<string> {
    return this.client.presignedGetObject(this.bucket, objectName, expiry);
  }

  /**
   * Check if an object exists
   */
  async exists(objectName: string): Promise<boolean> {
    try {
      await this.client.statObject(this.bucket, objectName);
      return true;
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        error.code === 'NotFound'
      ) {
        return false;
      }

      throw error;
    }
  }

  /**
   * Delete an object
   */
  async delete(objectName: string): Promise<void> {
    await this.client.removeObject(this.bucket, objectName);
  }
}
