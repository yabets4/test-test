import React from "react";
import { Camera } from "lucide-react";

export default function PhotoUpload({ value, onChange }) {
    const [preview, setPreview] = React.useState(value);

    const handleFileChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setPreview(URL.createObjectURL(file)); // preview
            onChange(file); // pass the real File object
        }
    };

    React.useEffect(() => {
        setPreview(value instanceof File ? preview : value);
    }, [value]);

    return (
        <div className="flex flex-col items-center">
            <div className="relative group">
                <label
                    htmlFor="photo-upload"
                    className="relative block w-32 h-32 rounded-3xl overflow-hidden border-2 border-zinc-200 dark:border-zinc-800 shadow-sm cursor-pointer hover:border-blue-500 dark:hover:border-blue-400 transition-all duration-300 ring-offset-4 ring-offset-white dark:ring-offset-zinc-950 group-hover:ring-2 ring-blue-500/20"
                >
                    <img
                        src={
                            preview instanceof File ? URL.createObjectURL(preview) : preview || "https://api.dicebear.com/7.x/avataaars/svg?seed=customer&backgroundColor=b6e3f4"
                        }
                        alt="Customer"
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-zinc-900/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 backdrop-blur-[2px]">
                        <div className="bg-white/20 p-2 rounded-full backdrop-blur-md">
                            <Camera className="w-6 h-6 text-white" />
                        </div>
                    </div>
                    <input
                        id="photo-upload"
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="sr-only"
                    />
                </label>
            </div>
            <div className="mt-4 text-center">
                <span className="text-xs font-medium text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                    Profile Photo
                </span>
            </div>
        </div>
    );
}