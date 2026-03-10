import React, { useState } from 'react';

// Extended modern UI palette (neutrals + accents)
const COLORS = [
  // Neutrals
  { value: '#0F172A', name: 'Deep Navy' },
  { value: '#1E293B', name: 'Charcoal' },
  { value: '#334155', name: 'Steel' },
  { value: '#F1F5F9', name: 'Soft Gray' },
  { value: '#FFFFFF', name: 'White' },

  // Blues
  { value: '#3B82F6', name: 'Sky Blue' },
  { value: '#2563EB', name: 'Royal Blue' },
  { value: '#0EA5E9', name: 'Cyan' },

  // Purples
  { value: '#8B5CF6', name: 'Violet' },
  { value: '#7C3AED', name: 'Purple' },

  // Greens
  { value: '#10B981', name: 'Emerald' },
  { value: '#22C55E', name: 'Lime Green' },

  // Yellows / Amber
  { value: '#FCD34D', name: 'Yellow' },
  { value: '#F59E0B', name: 'Amber' },

  // Reds / Warm
  { value: '#EF4444', name: 'Red' },
  { value: '#F97316', name: 'Orange' },

  // Pinks
  { value: '#EC4899', name: 'Pink' },
  { value: '#DB2777', name: 'Deep Pink' },

  // Futuristic accents
  { value: '#14B8A6', name: 'Teal' },
  { value: '#64748B', name: 'Cool Gray' },
];

export default function ColorNav({ onChangeColor }) {
  const [activeColor, setActiveColor] = useState(COLORS[1].value);

  const handleColorChange = (colorValue) => {
    setActiveColor(colorValue);
    onChangeColor(colorValue);
  };

  return (
    <>
      {/* Sidebar (Desktop) */}
      <div className="hidden md:flex flex-col p-6 h-full bg-white dark:bg-gray-800 shadow-lg md:shadow-none">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6 border-b pb-3 border-gray-200 dark:border-gray-700">
          🎨 Design Options
        </h2>

        <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
          Primary Color
        </h3>

        <div className="flex gap-3 flex-wrap">
          {COLORS.map((color) => (
            <button
              key={color.value}
              onClick={() => handleColorChange(color.value)}
              title={color.name}
              className={`
                w-10 h-10 rounded-full cursor-pointer transition-all duration-200 
                shadow-md focus:outline-none ring-offset-2 
                ring-offset-white dark:ring-offset-gray-800
                ${
                  activeColor === color.value
                    ? 'ring-4 ring-indigo-500'
                    : 'hover:ring-2 hover:ring-gray-400 dark:hover:ring-gray-600'
                }
                ${color.value === '#FFFFFF' ? 'border border-gray-300 dark:border-gray-600' : ''}
              `}
              style={{ backgroundColor: color.value }}
            />
          ))}
        </div>
      </div>

      {/* Bottom Nav (Mobile) */}
      <div className="fixed bottom-0 left-0 right-0 flex md:hidden bg-white dark:bg-gray-800 p-3 justify-center gap-4 border-t border-gray-200 dark:border-gray-700 shadow-2xl z-40">
        {COLORS.map((color) => (
          <button
            key={color.value}
            onClick={() => handleColorChange(color.value)}
            title={color.name}
            className={`
              w-12 h-12 rounded-full cursor-pointer transition-all duration-200 focus:outline-none 
              ${
                activeColor === color.value
                  ? 'ring-4 ring-offset-2 ring-indigo-500'
                  : 'hover:opacity-75'
              }
              ${color.value === '#FFFFFF' ? 'border border-gray-300 dark:border-gray-600' : ''}
            `}
            style={{ backgroundColor: color.value }}
          />
        ))}
      </div>
    </>
  );
}
