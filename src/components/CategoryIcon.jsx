import React from 'react';
import {
  Briefcase,
  Car,
  HeartPulse,
  Home,
  Laptop,
  Layers,
  PiggyBank,
  ShoppingBag,
  ShoppingCart,
  Tag,
  TrendingUp,
  Utensils,
  Zap,
} from 'lucide-react';

const ICON_MAP = {
  Briefcase,
  Laptop,
  TrendingUp,
  Home,
  ShoppingCart,
  Utensils,
  Car,
  Zap,
  Layers,
  HeartPulse,
  ShoppingBag,
  PiggyBank,
  Tag,
};

export function CategoryIcon({ name, size = 16, className = '', style }) {
  const IconComponent = ICON_MAP[name] || Tag;
  return <IconComponent size={size} className={className} style={style} />;
}

export const AVAILABLE_CATEGORY_ICONS = Object.keys(ICON_MAP);

export default CategoryIcon;
