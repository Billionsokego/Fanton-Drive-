
import type { FileItem } from './types';

const now = new Date();
const yesterday = new Date(now);
yesterday.setDate(now.getDate() - 1);
const lastWeek = new Date(now);
lastWeek.setDate(now.getDate() - 5);
const older = new Date(now);
older.setDate(now.getDate() - 10);

export const MOCK_FILES: FileItem[] = [
  {
    id: '1',
    name: 'project-brief.pdf',
    size: 1204 * 1024,
    type: 'application/pdf',
    extension: 'pdf',
    uploadDate: now,
    notes: 'Initial brief for the Q3 project. Contains all the core requirements and stakeholder contacts.',
    previewUrl: null,
  },
  {
    id: '2',
    name: 'user-flow-diagram.png',
    size: 850 * 1024,
    type: 'image/png',
    extension: 'png',
    uploadDate: new Date(now.getTime() - 2 * 60 * 60 * 1000), // 2 hours ago
    notes: 'Visual representation of the user journey from landing page to checkout.',
    previewUrl: 'https://picsum.photos/800/600',
  },
  {
    id: '3',
    name: 'marketing-video.mp4',
    size: 25 * 1024 * 1024,
    type: 'video/mp4',
    extension: 'mp4',
    uploadDate: yesterday,
    notes: 'Final cut of the new marketing campaign video.',
    previewUrl: null,
  },
  {
    id: '4',
    name: 'quarterly-report.docx',
    size: 2.3 * 1024 * 1024,
    type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    extension: 'docx',
    uploadDate: yesterday,
    notes: 'Summary of Q2 performance and financial results.',
    previewUrl: null,
  },
  {
    id: '5',
    name: 'design-assets.zip',
    size: 150 * 1024 * 1024,
    type: 'application/zip',
    extension: 'zip',
    uploadDate: lastWeek,
    notes: 'All final design assets for the mobile app redesign, including fonts, icons, and mockups.',
    previewUrl: null,
  },
  {
    id: '6',
    name: 'team-photo.jpg',
    size: 4.5 * 1024 * 1024,
    type: 'image/jpeg',
    extension: 'jpg',
    uploadDate: older,
    notes: 'Company offsite team photo from 2023.',
    previewUrl: 'https://picsum.photos/800/601',
  },
];
