import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactNode } from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import NewsletterBlock from '../NewsletterBlock';

const { postMock } = vi.hoisted(() => ({ postMock: vi.fn() }));

vi.mock('@/core/services/request', () => ({ default: { post: postMock } }));

vi.mock('@/shared/components/ScrollReveal', () => ({
  default: (props: { children?: ReactNode }) => <>{props.children}</>,
}));

const submitForm = () => {
  const form = document.querySelector('form');
  if (!(form instanceof HTMLFormElement)) throw new Error('newsletter form not found');
  fireEvent.submit(form);
};

describe('NewsletterBlock', () => {
  beforeEach(() => {
    postMock.mockReset();
  });

  it('renders the email signup form with a hidden honeypot field', () => {
    render(<NewsletterBlock />);

    expect(screen.getByRole('heading', { name: /security research and product updates/i })).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Join the list' })).toBeInTheDocument();

    const honeypot = document.getElementById('newsletter-company-website');
    expect(honeypot).not.toBeNull();
    expect(honeypot?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it('subscribes the entered email and shows the confirmation', async () => {
    postMock.mockResolvedValue({ data: { success: true } });
    render(<NewsletterBlock />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'reader@example.com' } });
    submitForm();

    expect(await screen.findByText("You're on the list")).toBeInTheDocument();
    expect(screen.getByText(/reader@example\.com/)).toBeInTheDocument();
    expect(postMock).toHaveBeenCalledWith('/public/newsletter', {
      email: 'reader@example.com',
      companyWebsite: '',
    });
  });

  it('treats an already subscribed response as a success', async () => {
    postMock.mockResolvedValue({ data: { success: true, alreadySubscribed: true } });
    render(<NewsletterBlock />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'reader@example.com' } });
    submitForm();

    expect(await screen.findByText("You're on the list")).toBeInTheDocument();
  });

  it('shows the backend rejection inline as an alert', async () => {
    postMock.mockRejectedValue({ response: { data: { error: 'Invalid email address' } } });
    render(<NewsletterBlock />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'reader@example.com' } });
    submitForm();

    expect(await screen.findByRole('alert')).toHaveTextContent('Enter a valid email address.');
    expect(screen.getByRole('button', { name: 'Join the list' })).toBeInTheDocument();
  });

  it('falls back to the generic error for an unexpected failure', async () => {
    postMock.mockRejectedValue(new Error('network down'));
    render(<NewsletterBlock />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'reader@example.com' } });
    submitForm();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not add you to the list right now. Please try again.',
    );
  });

  it('rejects a malformed email without calling the endpoint', () => {
    render(<NewsletterBlock />);

    fireEvent.change(screen.getByLabelText('Email'), { target: { value: 'not-an-email' } });
    submitForm();

    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid email address.');
    expect(postMock).not.toHaveBeenCalled();
  });
});
