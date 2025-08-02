/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable } from '@nestjs/common';
import * as hbs from 'hbs';
import * as fs from 'fs/promises';
import * as path from 'path';

@Injectable()
export class StaticHtmlService {
  async generateHtml() {
    try {
      const templatesPath = path.join(process.cwd(), 'src', 'views');
      const templatePath = path.join(templatesPath, 'index.hbs');
      const outputPath = path.join(process.cwd(), 'public');
      const outputFilePath = path.join(outputPath, 'index.html');

      // 1. Read the template
      const templateContent = await fs.readFile(templatePath, 'utf-8');

      // 2. Compile the template
      const template = hbs.compile(templateContent);

      // 3. Define data
      const data = {
        title: 'Página Estática',
        message: 'Olá do Handlebars!',
      };

      // 4. Render the HTML
      const html = template(data);

      // 5. Create public directory if it doesn't exist
      await fs.mkdir(outputPath, { recursive: true });

      // 6. Write the file
      await fs.writeFile(outputFilePath, html);

      console.log(`HTML file generated at ${outputFilePath}`);
    } catch (error) {
      console.error('Error generating HTML file:', error);
    }
  }
}
