import { Injectable } from '@nestjs/common';
import puppeteer from 'puppeteer';
import { Buffer } from 'buffer';

@Injectable()
export class ThumbnailService {
  async generateThumbnail(videoUrl: string): Promise<Buffer> {
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    const page = await browser.newPage();

    try {
      await page.goto(videoUrl, { waitUntil: 'domcontentloaded' });

      await page.waitForSelector('.html5-main-video', { timeout: 10000 });

      const screenshotUint8Array = await page.screenshot({
        type: 'jpeg',
        quality: 80,
        fullPage: true,
      });

      const screenshotBuffer = Buffer.from(screenshotUint8Array);

      return screenshotBuffer;
    } finally {
      await browser.close();
    }
  }
}
