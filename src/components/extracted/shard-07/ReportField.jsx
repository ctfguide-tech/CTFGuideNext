export default function ReportField({ field, value, onChange }) {
  const inputId = `report-field-${field.name}`;

  return (
    <div className="space-y-1">
      <label
        htmlFor={inputId}
        className="block text-sm font-medium text-gray-200"
      >
        {field.label}
      </label>
      {field.type === 'select' ? (
        <select
          id={inputId}
          value={value}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="w-full rounded bg-[#2a2a2a] border-none px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
          required={field.required}
        >
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea
          id={inputId}
          value={value}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="w-full rounded bg-[#2a2a2a] border-none px-3 py-2 text-white focus:ring-2 focus:ring-blue-500 min-h-[120px]"
          required={field.required}
          placeholder={`Enter ${field.label.toLowerCase()}...`}
        />
      ) : (
        <input
          id={inputId}
          type="text"
          value={value}
          onChange={(e) => onChange(field.name, e.target.value)}
          className="w-full rounded bg-[#2a2a2a] border-none px-3 py-2 text-white focus:ring-2 focus:ring-blue-500"
          required={field.required}
          placeholder={`Enter ${field.label.toLowerCase()}...`}
        />
      )}
    </div>
  );
}
