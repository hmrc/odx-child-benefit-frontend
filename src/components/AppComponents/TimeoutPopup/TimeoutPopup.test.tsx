import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import TimeoutPopup from './index';

jest.mock('@pega/auth/lib/sdk-auth-manager', () => ({
  getSdkConfig: jest.fn()
}));

jest.mock('react-i18next', () => ({
  useTranslation: () => ({ t: (key: string) => key })
}));

jest.mock('hmrc-gds-react-components', () => ({
  TimeoutPattern: ({ isOpen, staySignedinHandler }: { isOpen: boolean; staySignedinHandler: () => void }) =>
    isOpen ? (
      <div role='dialog'>
        <span>Modal</span>
        <button onClick={staySignedinHandler}>Stay Signed In</button>
      </div>
    ) : null
}));

describe('TimeoutPopup Component', () => {
  let handleStaySignInMock: jest.Mock;
  let signOutMock: jest.Mock;

  beforeEach(() => {
    handleStaySignInMock = jest.fn();
    signOutMock = jest.fn();
  });

  afterAll(() => {
    jest.restoreAllMocks();
  });

  test('renders authorised modal when isAuthorised is true and show is true', () => {
    render(<TimeoutPopup show signoutHandler={signOutMock} isAuthorised staySignedinHandler={handleStaySignInMock} />);
    expect(screen.getByText('Modal')).toBeInTheDocument();
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });

  test('does not render modal when show is false', () => {
    render(<TimeoutPopup show={false} signoutHandler={signOutMock} isAuthorised staySignedinHandler={handleStaySignInMock} />);
    expect(screen.queryByText('Modal')).not.toBeInTheDocument();
  });

  test('calls staySignedinHandler when Stay Signed In button is clicked', () => {
    render(<TimeoutPopup show signoutHandler={signOutMock} isAuthorised staySignedinHandler={handleStaySignInMock} />);
    fireEvent.click(screen.getByText('Stay Signed In'));
    expect(handleStaySignInMock).toHaveBeenCalledTimes(1);
  });

  test('renders unauth content when isAuthorised is false', () => {
    render(<TimeoutPopup show signoutHandler={signOutMock} isAuthorised={false} staySignedinHandler={handleStaySignInMock} />);
    expect(screen.getByRole('dialog')).toBeInTheDocument();
  });
});
