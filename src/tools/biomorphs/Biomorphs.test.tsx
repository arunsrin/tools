import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import Biomorphs from './Biomorphs';

describe('Biomorphs (Deprecated Placeholder)', () => {
  const originalTitle = document.title;

  beforeEach(() => {
    document.title = 'Tools Hub';
  });

  afterEach(() => {
    document.title = originalTitle;
    vi.restoreAllMocks();
  });

  it('renders the moved notice, live app link, and GitHub repository link', () => {
    render(<Biomorphs onBack={() => {}} />);

    expect(
      screen.getByRole('heading', { level: 1, name: /biomorphs has moved/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/now at biomorphs\.arunsr\.in/i)).toBeInTheDocument();

    const liveLink = screen.getByRole('link', { name: /open biomorphs app/i });
    expect(liveLink).toHaveAttribute('href', 'https://biomorphs.arunsr.in/');
    expect(liveLink).toHaveAttribute('target', '_blank');
    expect(liveLink).toHaveAttribute('rel', 'noopener noreferrer');

    const githubLink = screen.getByRole('link', { name: /view source on github/i });
    expect(githubLink).toHaveAttribute('href', 'https://github.com/arunsrin/biomorphs');
    expect(githubLink).toHaveAttribute('target', '_blank');
    expect(githubLink).toHaveAttribute('rel', 'noopener noreferrer');
  });

  it('calls onBack when clicking the standardized back to Tools Hub button', () => {
    const onBack = vi.fn();
    render(<Biomorphs onBack={onBack} />);

    fireEvent.click(screen.getByRole('button', { name: /back to tools hub/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('updates document.title while mounted and restores it on unmount', () => {
    const { unmount } = render(<Biomorphs onBack={() => {}} />);
    expect(document.title).toBe('Biomorphs Moved · Tools Hub');

    unmount();
    expect(document.title).toBe('Tools Hub');
  });
});
