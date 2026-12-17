import { ChatProvider } from './context/ChatProvider';
import { ChatWorkspace } from './components/ChatWorkspace';

export default function App() {
  return (
    <ChatProvider>
      <ChatWorkspace />
    </ChatProvider>
  );
}
