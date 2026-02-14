import { render, screen } from '@testing-library/react';
import HomePage from '@/app/page';

// Mock the components that might cause issues
jest.mock('@/components/ui/button', () => ({
  Button: ({ children, ...props }: any) => <button {...props}>{children}</button>,
}));

describe('HomePage', () => {
  it('renders the main heading', () => {
    render(<HomePage />);
    
    // Check for main content
    expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
  });

  it('renders call-to-action buttons', () => {
    render(<HomePage />);
    
    // Should have navigation links/buttons
    const links = screen.getAllByRole('link');
    expect(links.length).toBeGreaterThan(0);
  });

  it('renders feature sections', () => {
    render(<HomePage />);
    
    // Check that the page has job-related content (use getAllByText for multiple matches)
    const jobTexts = screen.getAllByText(/job/i);
    expect(jobTexts.length).toBeGreaterThan(0);
  });
});
