export type ProjectLink = {
  label: string;
  url: string;
};

export type Project = {
  title: string;
  description: string;
  image: string;
  imageWidth?: number;
  imageHeight?: number;
  links: ProjectLink[];
  tags: string[];
};
