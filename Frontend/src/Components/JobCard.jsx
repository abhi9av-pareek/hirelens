export default function JobCard({ job, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-left bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md hover:border-blue-300 transition"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-xl font-bold text-gray-900">{job.title}</h3>
          <p className="text-gray-600 mt-2 line-clamp-2">{job.description}</p>
        </div>
        <span className="shrink-0 px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
          {job.status || "open"}
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3 mt-5 text-sm">
        <div>
          <p className="text-gray-500">Experience</p>
          <p className="font-semibold text-gray-900">{job.experienceLevel || "Not specified"}</p>
        </div>
        <div>
          <p className="text-gray-500">Created</p>
          <p className="font-semibold text-gray-900">
            {job.createdAt ? new Date(job.createdAt).toLocaleDateString() : "Today"}
          </p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2">
        {(job.requiredSkills || []).slice(0, 6).map((skill) => (
          <span
            key={skill}
            className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700 border border-blue-200"
          >
            {skill}
          </span>
        ))}
      </div>
    </button>
  );
}
