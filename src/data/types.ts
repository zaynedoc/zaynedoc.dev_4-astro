export interface TimelineItem {
  id: string; title: string; label: string; detail: string; url: string;
  urlExternal?: boolean; caseStudyHref?: string; logo?: string; compactTitle?: boolean;
  details: {
    description?: string; descriptionHtml?: string; videoSrc?: string;
    thumbnail?: { src: string; alt: string };
    carousel?: { label: string; intervalMs: number; slides: { src: string; alt: string }[] };
  };
}
