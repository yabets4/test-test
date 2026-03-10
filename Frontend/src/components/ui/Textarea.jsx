import React from "react";

export const Textarea = React.forwardRef(({ className, icon: IconComponent, ...props }, ref) => {
  return (
    <div className="relative">
      {IconComponent && (
        <div className="absolute left-3 top-3 text-gray-400 dark:text-gray-500">
          <IconComponent className="w-5 h-5" />
        </div>
      )}
      <textarea
        ref={ref}
        className={`w-full px-4 py-2 border border-gray-300 rounded-xl shadow-sm focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent resize-none ${IconComponent ? 'pl-10' : ''} ${className || ''} placeholder-gray-500 dark:placeholder-white`}
        {...props}
      />
    </div>
  );
});

Textarea.displayName = "Textarea";