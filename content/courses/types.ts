export interface CourseLanding {
  metadataTitle?: string;
  transfer?: typeof import('./transfer-math').transferLanding;
  redesign?: typeof import('./n-training').trainingLanding;
  tagline: string;
  audience: string[];
  outcomes: string[];
  body: { heading: string; paragraphs: string[] }[];
  testimonials: { name: string; text: string }[];
  faq: { q: string; a: string }[];
}
