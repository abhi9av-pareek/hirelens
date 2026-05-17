import { useState } from "react";

const splitList = (value) =>
  value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);

export default function CreateJobModal({ onClose, onCreate }) {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    experienceLevel: "",
    requiredSkills: "",
    requirements: "",
    responsibilities: "",
  });

  const handleSubmit = (event) => {
    event.preventDefault();
    onCreate({
      title: formData.title,
      description: formData.description,
      experienceLevel: formData.experienceLevel,
      requiredSkills: splitList(formData.requiredSkills),
      requirements: splitList(formData.requirements),
      responsibilities: splitList(formData.responsibilities),
    });
  };

  const updateField = (event) => {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  };

  return (
    <div className="fixed inset-0 z-50 bg-gray-900/50 flex items-center justify-center px-4 py-6">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="px-6 py-5 border-b border-gray-200 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Create Job</h2>
            <p className="text-sm text-gray-600 mt-1">
              Define the role signals HireLens should evaluate against resumes.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="h-9 w-9 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-50"
            aria-label="Close"
          >
            X
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <Field label="Job Title" name="title" value={formData.title} onChange={updateField} />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
            <textarea
              name="description"
              required
              rows={4}
              value={formData.description}
              onChange={updateField}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
              placeholder="What will this person build, own, or improve?"
            />
          </div>

          <Field
            label="Experience Level"
            name="experienceLevel"
            value={formData.experienceLevel}
            onChange={updateField}
            placeholder="Example: 3+ years"
          />

          <Field
            label="Required Skills"
            name="requiredSkills"
            value={formData.requiredSkills}
            onChange={updateField}
            placeholder="React, Node.js, PostgreSQL"
          />

          <Field
            label="Requirements"
            name="requirements"
            value={formData.requirements}
            onChange={updateField}
            placeholder="SaaS experience, API design, ownership mindset"
          />

          <Field
            label="Responsibilities"
            name="responsibilities"
            value={formData.responsibilities}
            onChange={updateField}
            placeholder="Build dashboards, integrate LLM scoring"
          />

          <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700"
            >
              Create Job
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, name, value, onChange, placeholder = "" }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <input
        name={name}
        required={name === "title"}
        value={value}
        onChange={onChange}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
        placeholder={placeholder}
      />
    </div>
  );
}
