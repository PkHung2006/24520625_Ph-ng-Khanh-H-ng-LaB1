import { useEffect } from 'react';
import Pusher from 'pusher-js';
import { useChatDispatch } from '../context/ChatProvider';

export function useRealtimeRoom(roomId) {
  const dispatch = useChatDispatch();

  useEffect(() => {
    const pusherKey = import.meta.env.VITE_PUSHER_KEY;
    const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER;

    if (!roomId || !pusherKey || !pusherCluster) {
      return;
    }

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
    });

    const channelName = `room-${roomId}`;
    const channel = pusher.subscribe(channelName);

    channel.bind('chat-message', (data) => {
      dispatch({ type: 'APPEND_MESSAGE', payload: data });
    });

    // Mandatory teardown: prevents WebSocket leaks across room switches / unmounts
    return () => {
      channel.unbind_all();
      pusher.unsubscribe(channelName);
      pusher.disconnect();
    };
  }, [roomId, dispatch]); // Strict dependency: NO [messages] state array
}
