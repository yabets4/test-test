import React, { useState, useEffect, useRef } from "react";
import {
	User,
	Mail,
	Phone,
	Building2,
	Calendar,
	Venus,
	Mars,
	Briefcase,
	Info,
	Crown,
} from "lucide-react";
import { CardContent } from "../../../components/ui/Card";

const InfoRow = ({ icon: Icon, label, value }) => (
	<div className="flex items-center gap-4 py-3 border-b border-zinc-100 dark:border-zinc-800 last:border-0">
		<div className="p-2 rounded-lg bg-zinc-50 dark:bg-zinc-800 flex-shrink-0">
			<Icon className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
		</div>
		<div className="flex-1 min-w-0">
			<p className="text-[10px] font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">{label}</p>
			<p className="text-sm font-semibold text-zinc-900 dark:text-zinc-100 truncate">
				{value || "N/A"}
			</p>
		</div>
	</div>
);

export default function CustomerProfile({ customer }) {
	const [photoUrl, setPhotoUrl] = useState("");
	const lastObjectUrl = useRef(null);

	useEffect(() => {
		if (lastObjectUrl.current) {
			URL.revokeObjectURL(lastObjectUrl.current);
			lastObjectUrl.current = null;
		}

		if (customer.photo_url) {
			setPhotoUrl(customer.photo_url);
		} else if (customer.photo_blob) {
			const url = URL.createObjectURL(customer.photo_blob);
			lastObjectUrl.current = url;
			setPhotoUrl(url);
		} else {
			setPhotoUrl("");
		}

		return () => {
			if (lastObjectUrl.current) {
				URL.revokeObjectURL(lastObjectUrl.current);
			}
		};
	}, [customer.photo_url, customer.photo_blob]);

	const getGenderIcon = (gender) => {
		if (!gender) return User;
		const g = gender.toLowerCase();
		if (g === "male") return Mars;
		if (g === "female") return Venus;
		return User;
	};

	const formattedDate = customer.created_at
		? new Date(customer.created_at).toLocaleDateString("en-US", { year: 'numeric', month: 'long', day: 'numeric' })
		: 'N/A';

	const isIndividual = customer.customer_type === "Individual";

	return (
		<CardContent className="p-0">
			<div className="p-8 flex flex-col items-center text-center border-b border-zinc-100 dark:border-zinc-800">
				<div className="relative mb-4">
					<div className="w-24 h-24 rounded-3xl overflow-hidden border-4 border-white dark:border-zinc-800 shadow-xl">
						<img
							src={photoUrl || "https://api.dicebear.com/7.x/avataaars/svg?seed=Felix"}
							alt={customer.name}
							className="w-full h-full object-cover"
						/>
					</div>
					<div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-xl bg-green-500 border-4 border-white dark:border-zinc-900 shadow-sm" />
				</div>
				<h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-100">
					{customer.name}
				</h2>
				<p className="text-xs font-mono text-zinc-500 mt-1 uppercase tracking-tighter">
					{customer.customer_id}
				</p>
				<div className="mt-4 inline-flex items-center px-3 py-1 rounded-full bg-blue-50 dark:bg-blue-500/10 text-blue-600 dark:text-blue-400 text-[10px] font-bold uppercase tracking-wider">
					{customer.customer_type}
				</div>
			</div>

			<div className="p-6 space-y-1">
				<InfoRow icon={Mail} label="Email Address" value={customer.email} />
				<InfoRow icon={Phone} label="Primary Phone" value={customer.phone} />

				{isIndividual ? (
					<>
						<InfoRow icon={getGenderIcon(customer.gender)} label="Gender" value={customer.gender} />
						<InfoRow icon={Calendar} label="Date of Birth" value={customer.birthday ? new Date(customer.birthday).toLocaleDateString() : 'N/A'} />
						<InfoRow icon={Briefcase} label="Occupation" value={customer.job_title} />
					</>
				) : (
					<>
						<InfoRow icon={User} label="Contact Person" value={customer.contact_name} />
						<InfoRow icon={Phone} label="Contact Phone" value={customer.contact_phone} />
						<InfoRow icon={Briefcase} label="Position" value={customer.job_title} />
					</>
				)}

				<InfoRow icon={Crown} label="Customer Since" value={formattedDate} />
				<InfoRow icon={Info} label="Tax ID (TIN)" value={customer.tin_number} />
			</div>
		</CardContent>
	);
}
