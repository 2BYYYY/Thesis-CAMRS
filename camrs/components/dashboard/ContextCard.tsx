export const ContextCard = ({
  label,
  value,
  className = "",
}: {
  label: string;
  value: string;
  className?: string;
}) => {
  return (
    <div
      className={`bg-aljatogi-card 
                  hover:bg-aljatogi-elevated 
                  transition-colors 
                  rounded-lg 
                  p-4 
                  ${className}`}
    >
      <div className="text-xs 
                      font-medium 
                      text-aljatogi-subtext">
                      {label}</div>
      <div className="mt-1 
                      text-base 
                      font-bold 
                      text-aljatogi-white">
                      {value}</div>
    </div>
  );
};