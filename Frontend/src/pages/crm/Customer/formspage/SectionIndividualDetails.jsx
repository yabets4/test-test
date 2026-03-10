import FormSelect from "./FormSelect";
import Input from "../../../../components/ui/input";
import { Mars, Venus, Users, Cake, Info } from "lucide-react";
import Card, { CardContent } from "../../../../components/ui/Card";

export default function SectionIndividualDetails({ data, onChange }) {
	const genderOptions = [
		{ value: "", label: "Select Gender" },
		{ value: "Male", label: "Male" },
		{ value: "Female", label: "Female" },
	];

	const darkIconClass = "w-4 h-4 text-zinc-400";

	const getGenderIcon = (gender) => {
		if (gender === "Male") return Mars;
		if (gender === "Female") return Venus;
		return Users;
	};

	const formatForDateInput = (val) => {
		if (!val) return "";
		if (typeof val === "string") {
			if (val.includes("T")) return val.slice(0, 10);
			return val;
		}
		try {
			const d = new Date(val);
			if (isNaN(d)) return "";
			const yyyy = d.getFullYear();
			const mm = String(d.getMonth() + 1).padStart(2, "0");
			const dd = String(d.getDate()).padStart(2, "0");
			return `${yyyy}-${mm}-${dd}`;
		} catch (e) {
			return "";
		}
	};

	const birthdayValue = formatForDateInput(data?.birthday);

	return (
		<Card className="border border-zinc-200 dark:border-zinc-800 shadow-sm overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300">
			<CardContent className="p-6">
				<h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100 mb-6 flex items-center gap-2">
					<div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-500/10">
						<Info className="w-5 h-5 text-blue-600 dark:text-blue-400" />
					</div>
					Additional Personal Details
				</h3>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					<FormSelect
						label="Gender"
						name="gender"
						value={data.gender}
						onChange={(e) => onChange("gender", e.target.value)}
						options={genderOptions}
						icon={getGenderIcon(data.gender)}
					/>
					<Input
						label="Date of Birth"
						name="birthday"
						type="date"
						value={birthdayValue}
						onChange={(e) => onChange("birthday", e.target.value)}
						icon={<Cake className={darkIconClass} />}
					/>
				</div>
			</CardContent>
		</Card>
	);
}