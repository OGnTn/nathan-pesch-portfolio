import bundledData from '../data.json';

export interface Project {
  id: string;
  title: string;
  description: string;
  images: string[];
  tags: string[];
}

export interface PortfolioData {
  name: string;
  bio: string;
  email: string;
  github: string;
  linkedin: string;
  cv?: string;
  projects: Project[];
}

export const defaultPortfolioData: PortfolioData = bundledData as PortfolioData;
