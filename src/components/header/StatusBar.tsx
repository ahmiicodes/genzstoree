import { useEffect, useState } from "react";

const StatusBar = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const usps = [
    "Free worldwide shipping on orders over $50",
    "Secure checkout · Apple Pay · Google Pay · Cards",
    "30-day hassle-free returns · 100% authentic"
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentIndex((prevIndex) => (prevIndex + 1) % usps.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [usps.length]);

  return (
    <div className="bg-secondary text-secondary-foreground py-2.5">
      <div className="container mx-auto px-4 text-center">
        <p 
          key={currentIndex}
          className="text-sm font-medium transition-all duration-700 ease-in-out opacity-100 animate-fade-in"
        >
          {usps[currentIndex]}
        </p>
      </div>
    </div>
  );
};

export default StatusBar;
