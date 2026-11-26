import React from 'react';
import { Film } from 'lucide-react';

interface LogoProps {
  className?: string;
  iconSize?: number;
  textSize?: string;
  showSubtitle?: boolean;
  subtitle?: string;
}

export const Logo: React.FC<LogoProps> = ({ 
  className = "", 
  iconSize = 6, 
  textSize = "text-2xl", 
  showSubtitle = false,
  subtitle = "Your AI Film Crew for Continuous, Consistent Cinema."
}) => {
  return (
    <div className={`flex items-center space-x-3 ${className}`}>
      <div className="h-10 w-10 bg-gradient-to-tr from-indigo-500 to-pink-500 rounded-lg flex items-center justify-center shadow-lg">
        <Film className={`h-${iconSize} w-${iconSize} text-white`} />
      </div>
      <div>
        <h1 className={`${textSize} font-bold tracking-tight text-white`}>
          Film<span className="text-purple-400">Director</span>
        </h1>
        {showSubtitle && (
          <p className="text-gray-400 text-sm">{subtitle}</p>
        )}
      </div>
    </div>
  );
};
