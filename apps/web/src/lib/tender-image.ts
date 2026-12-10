import type { PublicTender } from "./types";

/**
 * Visuel d'un appel d'offres : la première pièce jointe image (ou le premier
 * média) si l'ERP en a envoyé une, sinon une illustration de repli selon le type.
 */
const FALLBACK_IMAGES: Record<PublicTender["type"], string> = {
  TENDER: "/images/5.png",
  CALL_FOR_APPLICATIONS:
    "/images/team-leader-online-videocall-with-workers-using-mobile-phone.jpg",
  CALL_FOR_INTEREST: "/images/2.png",
  NOTICE: "/images/professional-video-camera-with-cables-stone-stairs.jpg",
};

export function resolveTenderImage(tender: PublicTender): string {
  const media =
    tender.attachments.find(
      (attachment) => attachment.media?.kind === "IMAGE",
    )?.media ?? tender.attachments[0]?.media;

  if (media) {
    return media.variants?.lg ?? media.variants?.md ?? media.url;
  }

  return FALLBACK_IMAGES[tender.type] ?? FALLBACK_IMAGES.TENDER;
}
