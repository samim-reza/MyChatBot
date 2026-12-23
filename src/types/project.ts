export interface Project {
  /** Stable id, used for analytics. */
  slug: string;
  title: string;
  description: string;
  /** Short label shown on the drawn cover, e.g. 'Voice AI' or 'Research'. */
  category: string;
  /** A real screenshot. Without one the card draws a cover instead. */
  image?: string;
  /** Where the card title goes: the live site, or the code if there is none. */
  link?: string;
  github?: string;
  technologies: string[];
}
