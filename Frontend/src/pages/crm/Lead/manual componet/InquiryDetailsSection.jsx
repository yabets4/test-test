import { MessageSquare, List, FileText, Paperclip, UploadCloud, XCircle } from "lucide-react";
import Select from "../../../../components/ui/Select";
import { Textarea } from "../../../../components/ui/Textarea";
import Input from "../../../../components/ui/input";
import { services } from "./mockData";

const AttachmentItem = ({ attachment, index, onChange, onRemove }) => {
  const fileName = attachment.file?.name || attachment.file_url?.split('/').pop() || "Unknown File";

  return (
    <div className="flex items-start gap-4 p-4 border border-gray-200 rounded-lg bg-white shadow-sm">
      <Paperclip className="w-5 h-5 text-gray-500 mt-2" />
      <div className="flex-1 min-w-0">
        <p className="font-semibold text-sm text-gray-800 truncate mb-1">{fileName}</p>
        <Input
          label="Description"
          name={`attachment-description-${index}`}
          value={attachment.description || ""}
          onChange={onChange}
          placeholder="Add a brief description..."
          className="w-full"
          icon={<FileText className="h-5 w-5 text-gray-500" />}
        />
      </div>
      <button type="button" onClick={() => onRemove(index)} className="mt-2 text-red-500 hover:text-red-700">
        <XCircle className="w-5 h-5" />
      </button>
    </div>
  );
};

export default function InquiryDetailsSection({ lead, handleChange, onRemoveAttachment }) {
  return (
    <div className="space-y-5 p-5 border border-gray-200 rounded-lg bg-gray-50">
      <h3 className="text-xl font-semibold text-gray-800 mb-4 flex items-center gap-2">
        <MessageSquare className="w-5 h-5 text-orange-600" /> Inquiry Details
      </h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <Select
          label="Service Requested"
          name="serviceRequested"
          value={lead.serviceRequested}
          onChange={handleChange}
          options={services}
          placeholder="Select a service"
          icon={<List className="w-4 h-4" />}
        />

        <Textarea
          label="Inquiry / Notes"
          name="inquiry"
          value={lead.inquiry}
          onChange={handleChange}
          placeholder="Describe the lead's inquiry or any relevant notes"
          rows={4}
          icon={FileText}
          className="md:col-span-2"
        />

        <div className="md:col-span-2">
          <label htmlFor="attachments" className="text-sm font-medium text-gray-700 mb-1.5 flex items-center gap-2">
            <Paperclip className="w-4 h-4 text-blue-500" /> Attachments (Optional)
          </label>
          <div className="flex items-center justify-center w-full">
            <label
              htmlFor="attachments"
              className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100"
            >
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <UploadCloud className="w-8 h-8 mb-3 text-gray-400" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Click to upload</span> or drag and drop
                </p>
                <p className="text-xs text-gray-500">SVG, PNG, JPG, GIF, PDF (MAX. 5MB per file)</p>
              </div>
              <input id="attachments" name="attachments" type="file" multiple onChange={handleChange} className="hidden" />
            </label>
          </div>

          {lead.attachments?.length > 0 && (
            <div className="mt-4 space-y-4">
              <p className="font-semibold text-gray-800">Attached Files:</p>
              {lead.attachments.map((attachment, index) => (
                <AttachmentItem
                  key={attachment.id || attachment.file_url || index}
                  attachment={attachment}
                  index={index}
                  onChange={handleChange}
                  onRemove={onRemoveAttachment}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
