import Input from "../../../../components/ui/input";
import { Tag } from "lucide-react";
import Card, { CardContent } from "../../../../components/ui/Card";

export default function SectionTIN({ value, onChange }) {
        return (
                <Card className="border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden">
                        <CardContent className="p-6">
                                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-6 flex items-center gap-2">
                                        <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10">
                                                <Tag className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        Tax Information
                                        <span className="text-[10px] font-normal text-zinc-400 dark:text-zinc-500 ml-2 uppercase tracking-widest">(optional)</span>
                                </h3>
                                <Input
                                        label="TIN Number"
                                        name="tinNumber"
                                        placeholder="Enter 10-digit TIN number"
                                        value={value}
                                        onChange={(e) => onChange(e.target.value)}
                                        icon={<Tag className="w-4 h-4 text-zinc-400" />}
                                />
                        </CardContent>
                </Card>
        );
}