import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import CourseLessonPage from '../index';

vi.mock('@/features/student/data/courses', () => ({
  getCourseById: () => ({
    id: 'course-1',
    title: 'Networking Basics',
    description: 'Learn the fundamentals.',
    categoryId: 'networking',
    overview: 'Learn the fundamentals.',
    estimatedMinutes: 30,
    cpCost: 0,
    skillLevel: 'beginner',
    learningObjectives: [],
    lessons: [
      {
        id: 'lesson-1',
        title: 'First lesson',
        image: null,
        instruction: [
          '# Reading section',
          'First lesson paragraph one.',
          'First lesson paragraph two.',
        ].join('\n\n'),
      },
      {
        id: 'lesson-2',
        title: 'Second lesson',
        image: null,
        instruction: 'Second lesson paragraph.',
      },
    ],
  }),
  getCategoryById: () => ({ id: 'networking', name: 'Networking', description: '' }),
}));

vi.mock('@/core/contexts/ToastContext', () => ({
  useToast: () => ({ addToast: vi.fn() }),
}));

vi.mock('@/shared/components/SEO', () => ({ default: () => null }));
vi.mock('@/shared/components/CelebrationModal', () => ({ default: () => null }));
vi.mock('@/shared/components/learning/LearningWorkspaceShell', () => ({
  default: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('@/shared/components/courses/CodeBlockRenderer', () => ({
  EducationalMarkdownRenderer: ({ text }: { text: string }) => <div>{text}</div>,
  default: ({ text }: { text: string }) => <div>{text}</div>,
  isSafeUrl: () => true,
}));

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/courses/course-1']}>
      <Routes>
        <Route path="/courses/:courseId" element={<CourseLessonPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CourseLessonPage reading experience', () => {
  it('renders the whole lesson and keeps completion and next-lesson actions', async () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Reading section' })).toBeInTheDocument();
    expect(screen.getByText('First lesson paragraph one.')).toBeInTheDocument();
    expect(screen.getByText('First lesson paragraph two.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /next card|previous card|complete card and continue/i })).toBeNull();

    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: 'Mark complete' }));
    expect(screen.getAllByRole('button', { name: /Completed/ })).toHaveLength(2);

    await user.click(screen.getByRole('button', { name: /Next lesson/i }));
    expect(await screen.findByText('Second lesson paragraph.')).toBeInTheDocument();
  });
});
