import {
  Injectable,
  InternalServerErrorException,
  ServiceUnavailableException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenAI } from '@google/genai';

@Injectable()
export class AiService {
  private readonly genAI: GoogleGenAI;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');

    if (!apiKey) {
      throw new Error('GEMINI_API_KEY belum dikonfigurasi');
    }

    this.genAI = new GoogleGenAI({ apiKey });
  }

  async generateProductDraft(prompt: string) {
    try {
      const response = await this.genAI.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `Bantu buat draft produk inventaris berdasarkan deskripsi berikut:
"${prompt}"

Berikan hasil dalam format JSON saja dengan struktur:
{
  "name": "nama produk",
  "description": "deskripsi produk"
}`,
        config: {
          responseMimeType: 'application/json',
        },
      });

      const result = JSON.parse(response.text ?? '');

      if (
        typeof result.name !== 'string' ||
        typeof result.description !== 'string' ||
        !result.name.trim() ||
        !result.description.trim()
      ) {
        throw new Error('Format respons Gemini tidak valid');
      }

      return {
        name: result.name.trim(),
        description: result.description.trim(),
      };
    } catch {
      throw new ServiceUnavailableException(
        'Gagal menghasilkan draft produk. Silakan coba lagi.',
      );
    }
  }
}