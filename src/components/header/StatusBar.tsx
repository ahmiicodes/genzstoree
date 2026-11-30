/**
 * One static line with the three facts a first-time visitor needs:
 * cash on delivery, free delivery included, 3–5 days across Pakistan.
 * No rotation, no fade — a status bar should not demand attention
 * every few seconds.
 */
const StatusBar = () => {
  return (
    <div className="bg-secondary text-secondary-foreground py-2.5">
      <div className="container mx-auto px-4 text-center">
        <p className="text-sm font-medium">
          Cash on Delivery across Pakistan — delivery in 3–5 days, free delivery included in the price.
        </p>
      </div>
    </div>
  );
};

export default StatusBar;
