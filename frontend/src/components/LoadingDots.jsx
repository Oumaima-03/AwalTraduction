function LoadingDots() {
  return (
    <div className="flex items-center justify-center gap-1.5 py-8">
      <div className="w-3 h-3 rounded-full bg-accent dark:bg-dark-accent loading-dot" />
      <div className="w-3 h-3 rounded-full bg-accent dark:bg-dark-accent loading-dot" />
      <div className="w-3 h-3 rounded-full bg-accent dark:bg-dark-accent loading-dot" />
    </div>
  );
}

export default LoadingDots;
