export type Job = {
  role: string;
  company: string;
  dateRange: string;
  topics: string[];
};

export type Education = {
  degree: string;
  school: string;
  dateRange: string;
  major: string;
  concentration?: string;
};

export type SkillGroup = {
  title: string;
  items: { label: string; logo?: string; isSAP?: boolean }[];
};
