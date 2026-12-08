import { useEffect } from 'react';

export default function useResetFocus(screenChanges: (boolean | string)[]): void {
  useEffect(() => {
    document.body.focus();
  }, [screenChanges]);
}
