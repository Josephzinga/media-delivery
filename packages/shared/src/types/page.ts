import { PublishStatus } from "../validation/cms.js";

export type Page = {
  id: string;
  slug: string;
  title: string;
  status: PublishStatus;
};

export type PageBody = {
  accroche: string;
  presentation?: string;
};
