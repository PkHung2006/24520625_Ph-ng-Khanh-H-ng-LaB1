import { useCallback, useEffect, useState } from 'react';
import Pusher from 'pusher-js';
import { PostSchema, type Post } from '../types/post';

const pusherKey = import.meta.env.VITE_PUSHER_KEY ?? '';
const pusherCluster = import.meta.env.VITE_PUSHER_CLUSTER ?? 'ap1';

export const isPusherConfigured = Boolean(
  pusherKey && pusherKey !== 'your_pusher_key'
);

export function useSocialFeed(initialPosts: Post[]) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);

  // Delta-state merge with _id deduplication (never refetches entire /posts)
  const mergeDeltaPost = useCallback((doc: Post) => {
    setPosts((prev) =>
      prev.some((p) => p._id === doc._id) ? prev : [doc, ...prev]
    );
  }, []);

  useEffect(() => {
    if (!isPusherConfigured) {
      return;
    }

    const pusher = new Pusher(pusherKey, {
      cluster: pusherCluster,
    });
    const channel = pusher.subscribe('posts');

    channel.bind('inserted', (rawDoc: unknown) => {
      const parsed = PostSchema.safeParse(rawDoc);
      if (!parsed.success) return;
      mergeDeltaPost(parsed.data);
    });

    // Clean resource teardown on unmount
    return () => {
      channel.unbind_all();
      pusher.unsubscribe('posts');
      pusher.disconnect();
    };
  }, [mergeDeltaPost]);

  return { posts, isPusherConfigured, mergeDeltaPost };
}
