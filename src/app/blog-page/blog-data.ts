import { Component } from '@angular/core';

export interface BlogMetadata {
  id: string;
  title: string;
  description: string;
}

export const BLOG_POSTS: BlogMetadata[] = [
  {
    id: 'why-local-llms-are-the-future',
    title: 'Why Local LLMs Are The Future',
    description: 'Exploring the shift toward decentralized AI and private, edge-computing intelligence.'
  }
];
