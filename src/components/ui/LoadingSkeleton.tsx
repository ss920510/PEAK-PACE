interface LoadingSkeletonProps {
  variant?: 'hero' | 'list' | 'calendar' | 'profile';
}

export function LoadingSkeleton({ variant = 'list' }: LoadingSkeletonProps) {
  if (variant === 'hero') {
    return (
      <div className="mx-auto max-w-[920px] space-y-6 px-4 py-5 sm:px-5">
        <div className="h-64 animate-pulse rounded-[16px] bg-neutral-200" />
        <div className="space-y-3">
          <div className="h-4 w-32 animate-pulse rounded bg-neutral-200" />
          <div className="h-20 animate-pulse rounded-[12px] bg-white" />
          <div className="h-20 animate-pulse rounded-[12px] bg-white" />
        </div>
      </div>
    );
  }

  if (variant === 'calendar') {
    return (
      <div className="space-y-4">
        <div className="h-12 animate-pulse rounded-[12px] bg-white" />
        <div className="h-72 animate-pulse rounded-[12px] bg-white" />
      </div>
    );
  }

  if (variant === 'profile') {
    return (
      <div className="mx-auto max-w-[920px] space-y-6">
        <div className="h-28 animate-pulse rounded-[16px] bg-white" />
        <div className="grid grid-cols-2 gap-3">
          <div className="h-32 animate-pulse rounded-[12px] bg-white" />
          <div className="h-32 animate-pulse rounded-[12px] bg-white" />
        </div>
        <div className="h-40 animate-pulse rounded-[12px] bg-white" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="h-24 animate-pulse rounded-[12px] bg-white" />
      <div className="h-24 animate-pulse rounded-[12px] bg-white" />
      <div className="h-24 animate-pulse rounded-[12px] bg-white" />
    </div>
  );
}
