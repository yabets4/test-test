-- Drop legacy column if still present
ALTER TABLE project_tool_assignments DROP COLUMN IF EXISTS tool_type_id;
