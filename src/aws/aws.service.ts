import {
  PutObjectCommand,
  S3Client,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { Injectable, Logger } from '@nestjs/common';
import { AwsConfigService } from './aws.config';
import { randomUUID } from 'node:crypto';

@Injectable()
export class AwsService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly region: string;
  private readonly logger: Logger;

  constructor(private readonly s3Config: AwsConfigService) {
    this.logger = new Logger(AwsService.name);
    const { accessKeyId, bucketName, region, secretAccessKey } =
      this.s3Config.getS3Config();

    this.bucketName = bucketName;
    this.region = region;
    this.s3Client = new S3Client({
      region,
      credentials: {
        accessKeyId,
        secretAccessKey,
      },
    });
  }

  async uploadFile(
    file: Express.Multer.File,
  ): Promise<{ name: string; url: string }> {
    const fileExtension = file.originalname.split('.').pop();
    const uniqueFileName = `${randomUUID()}-${Date.now()}.${fileExtension}`;
    const uploadParams = {
      Bucket: this.bucketName,
      Key: uniqueFileName,
      Body: file.buffer,
      ContentType: file.mimetype,
    };

    try {
      await this.s3Client.send(new PutObjectCommand(uploadParams));
      return {
        name: uniqueFileName,
        url: `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${uniqueFileName}`,
      };
    } catch (error) {
      throw new Error(`Failed to upload file: ${JSON.stringify(error)}`);
    }
  }

  async uploadFileGenerate(
    file: Express.Multer.File,
  ): Promise<{ name: string; url: string }> {
    const uploadParams = {
      Bucket: this.bucketName,
      Key: file.originalname,
      Body: file.buffer,
      ContentType: file.mimetype,
    };

    try {
      await this.s3Client.send(new PutObjectCommand(uploadParams));
      return {
        name: file.originalname,
        url: `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${file.originalname}`,
      };
    } catch (error) {
      throw new Error(`Failed to upload file: ${JSON.stringify(error)}`);
    }
  }

  async uploadBufferFile(
    buffer: Buffer,
    originalName: string,
  ): Promise<{ name: string; url: string }> {
    const uploadParams = {
      Bucket: this.bucketName,
      Key: originalName,
      Body: buffer,
      ContentType: 'image/png',
    };

    try {
      await this.s3Client.send(new PutObjectCommand(uploadParams));
      return {
        name: originalName,
        url: `https://${this.bucketName}.s3.${this.region}.amazonaws.com/${originalName}`,
      };
    } catch (error) {
      throw new Error(`Failed to upload file: ${JSON.stringify(error)}`);
    }
  }

  async deleteThumb(url: string): Promise<void> {
    const fileName = url.split('/').pop();
    const deleteParams = {
      Bucket: this.bucketName,
      Key: fileName,
    };

    try {
      await this.s3Client.send(new DeleteObjectCommand(deleteParams));
    } catch (error) {
      this.logger.log(`Failed to delete file: ${JSON.stringify(error)}`);
    }
  }
}
