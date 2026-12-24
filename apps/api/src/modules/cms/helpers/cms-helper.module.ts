import { Global, Module } from '@nestjs/common';
import { CmsHelper } from './cms-helper.js';

@Global()
@Module({
  providers: [CmsHelper],
  exports: [CmsHelper],
})
export class CmsHelperModule {}
