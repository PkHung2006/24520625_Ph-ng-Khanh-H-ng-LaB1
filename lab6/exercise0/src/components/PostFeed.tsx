import { useState } from 'react';
import type { Post } from '../types/post';

interface PostCardProps {
  post: Post;
}

function PostCard({ post }: PostCardProps) {
  const [liked, setLiked] = useState(false);
  const [verified, setVerified] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleShare = async () => {
    try {
      if (navigator.clipboard) {
        await navigator.clipboard.writeText(post.mediaUrl);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <article className="post-card">
      <header className="post-card__header">
        <h3>{post.username}</h3>
        <time dateTime={post.createdAt}>
          {new Date(post.createdAt).toLocaleString()}
        </time>
      </header>

      <img
        src={post.mediaUrl}
        alt={post.caption}
        loading="lazy"
        className="post-card__media"
      />

      <p className="post-card__caption">{post.caption}</p>

      {/* Semantic accessible <button> elements replacing clickable <div className="post__option"> */}
      <div className="post-card__actions">
        <button
          type="button"
          aria-pressed={liked}
          aria-label={liked ? 'Unlike post' : 'Like post'}
          onClick={() => setLiked((prev) => !prev)}
          className="post-action-btn"
        >
          {liked ? 'Liked' : 'Like'}
        </button>

        <button
          type="button"
          aria-pressed={verified}
          aria-label={verified ? 'Remove verification' : 'Verify evidence'}
          onClick={() => setVerified((prev) => !prev)}
          className="post-action-btn"
        >
          {verified ? 'Evidence Verified' : 'Verify Evidence'}
        </button>

        <button
          type="button"
          aria-label="Copy media link"
          onClick={() => void handleShare()}
          className="post-action-btn"
        >
          {copied ? 'Link Copied' : 'Share'}
        </button>
      </div>
    </article>
  );
}

interface PostFeedProps {
  posts: Post[];
}

export function PostFeed({ posts }: PostFeedProps) {
  if (posts.length === 0) {
    return <p>No posts yet. Publish the first update above.</p>;
  }

  return (
    <section className="post-feed" aria-label="Live evidence feed">
      <h2>Live Feed ({posts.length})</h2>
      <div className="post-feed__list">
        {/* Stable key={post._id} prop inside .map() with zero inline console.log */}
        {posts.map((post) => (
          <PostCard key={post._id} post={post} />
        ))}
      </div>
    </section>
  );
}
