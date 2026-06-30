interface PostStatsProps {
  likesCount: number;
  commentsCount: number;
  sharesCount: number;
}

export function PostStats({ likesCount, commentsCount, sharesCount }: PostStatsProps) {
  return (
    <div className="flex items-center gap-4 text-sm text-muted-foreground pt-2 border-t">
      <span>{likesCount} {likesCount === 1 ? 'like' : 'likes'}</span>
      <span>{commentsCount} {commentsCount === 1 ? 'comment' : 'comments'}</span>
      <span>{sharesCount} {sharesCount === 1 ? 'share' : 'shares'}</span>
    </div>
  );
}
