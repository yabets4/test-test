import React from 'react';

export default function ColorPicker({ onSelect }) {
    const colors = ['#F7567C', '#03B5AA', '#FFFAE3', '#FCFCFC', '#023436'];

    return (
        <div className="flex gap-2">
            {colors.map((color) => (
                <div
                    key={color}
                    onClick={() => onSelect(color)}
                    style={{ backgroundColor: color }}
                    className="w-8 h-8 rounded-full cursor-pointer border-2 border-gray-300"
                />
            ))}
        </div>
    );
}
