export const ConnectionBanner = ({ connected }: { connected: boolean }) => {
  if (connected) return null;

  return (
    <div className="text-xs 
                    font-medium 
                    text-red-300 
                    bg-red-950/60 
                    border 
                    border-red-500/30 
                    rounded-lg 
                    p-3"
                    >
      Contextual factors can't reach the backend right now. Check your internet connection.
    </div>
  );
};