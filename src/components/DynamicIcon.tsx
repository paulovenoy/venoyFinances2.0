import React from 'react';
import * as Icons from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
  size?: number;
  color?: string;
}

export const DynamicIcon: React.FC<DynamicIconProps> = ({
  name,
  className = 'w-5 h-5',
  size = 20,
  color,
}) => {
  // @ts-expect-error - Dynamic Lucide icon lookup fallback
  const IconComponent = Icons[name] || Icons.CircleDollarSign;
  return <IconComponent className={className} size={size} style={{ color }} />;
};
