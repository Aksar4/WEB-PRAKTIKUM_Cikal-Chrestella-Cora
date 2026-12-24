import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard.js';
import { GenerateProductDto } from './dto/generate-product.dto.js';
import { AiService } from './ai.service.js';

@UseGuards(JwtAuthGuard)
@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('product-draft')
  generateProductDraft(@Body() dto: GenerateProductDto) {
    return this.aiService.generateProductDraft(dto.prompt);
  }
}