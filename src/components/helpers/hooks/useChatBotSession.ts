import { useEffect } from 'react';
import { clearChatBotSession } from 'hmrc-odx-features-and-functions';

/**
 * Hook that automatically clears the Nuance/ChatBot session when
 * the component using it is unmounted or when the page is unloaded.
 *
 * Place this in any component that renders the <ChatBot /> – it will
 * guarantee the session is torn down when the user navigates away.
 */
export default function useClearChatBotSession() {
  useEffect(() => {
    const handler = () => {
      clearChatBotSession();
    };

    window.addEventListener('beforeunload', handler);

    return () => {
      // clear on component unmount as well
      clearChatBotSession();
      window.removeEventListener('beforeunload', handler);
    };
  }, []);
};
