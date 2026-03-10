import { PlusCircle, Edit } from "lucide-react";
import Button from "../../../../components/ui/Button";

export default function FormActions({ isEditMode, leadType }) {
  const isExisting = leadType === "existing";

  return (
    <div className="flex justify-end pt-4">
      <Button
        type="submit"
        variant={isEditMode ? "default" : "primary"}
        size="lg"
        icon={isEditMode ? Edit : PlusCircle}
      >
        {isEditMode ? "Update Lead" : (isExisting ? "Create New Inquiry" : "Create Lead")}
      </Button>
    </div>
  );
}