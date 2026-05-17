export type ProjectLink = {
  label: string;
  url: string;
};

export type Project = {
  title: string;
  description: string;
  image: string;
  links: ProjectLink[];
  tags: string[];
};
