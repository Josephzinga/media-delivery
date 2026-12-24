import { Injectable } from '@nestjs/common';
import {
  DEFAULT_PUBLIC_SETTINGS,
  publicSettingsSchema,
  textToRichTextDoc,
  type PublicSettings,
} from '@scom/shared';
import { Prisma } from '../../prisma/db/generated/client.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CmsHelper } from './helpers/cms-helper.js';

const PUBLIC_SETTINGS_KEY = 'public';

/** Paramètres globaux du site ; les contenus sont gérés par leurs modules dédiés. */
@Injectable()
export class CmsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly helper: CmsHelper,
  ) {}

  async getPublicSettings(): Promise<PublicSettings> {
    const setting = await this.prisma.setting.findUnique({
      where: { key: PUBLIC_SETTINGS_KEY },
    });

    if (!setting?.isPublic) return DEFAULT_PUBLIC_SETTINGS;

    const raw = setting.value as Record<string, unknown> | null;
    const candidate =
      raw && typeof raw.about === 'string'
        ? { ...raw, about: textToRichTextDoc(raw.about) }
        : setting.value;
    const parsed = publicSettingsSchema.safeParse(candidate);
    return parsed.success ? parsed.data : DEFAULT_PUBLIC_SETTINGS;
  }

  async updatePublicSettings(
    settings: PublicSettings,
  ): Promise<PublicSettings> {
    const validated = publicSettingsSchema.parse(settings);

    await this.prisma.setting.upsert({
      where: { key: PUBLIC_SETTINGS_KEY },
      create: {
        key: PUBLIC_SETTINGS_KEY,
        value: validated as unknown as Prisma.InputJsonValue,
        isPublic: true,
      },
      update: {
        value: validated as unknown as Prisma.InputJsonValue,
        isPublic: true,
      },
    });

    await this.helper.revalidate('settings');
    return validated;
  }
}
