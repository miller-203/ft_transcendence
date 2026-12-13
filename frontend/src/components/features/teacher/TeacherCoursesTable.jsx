function TeacherCoursesTable({
  courses,
  loading,
  selectedCourseId,
  onSelectLessons,
  onEditCourse,
  onDeleteCourse,
}) {
  return (
    <section className="activity-card">
      <div>
        <h2>My courses</h2>
        <p className="mt-1 text-xs text-slate-500">
          Create, edit and publish your learning content.
        </p>
      </div>

      {loading ? (
        <p className="text-sm text-slate-500">Loading courses...</p>
      ) : courses.length === 0 ? (
        <p className="text-sm text-slate-500">
          You have not created any courses yet. Click “New course” to begin.
        </p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 text-xs uppercase text-slate-500">
                <th className="py-3 pr-4">Course</th>
                <th className="py-3 pr-4">Level</th>
                <th className="py-3 pr-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((course) => {
                const isSelected = course.id === selectedCourseId
                return (
                  <tr key={course.id} className={isSelected ? 'bg-indigo-50/40' : ''}>
                    <td className="py-3 pr-4 font-semibold text-slate-900">{course.title}</td>
                    <td className="py-3 pr-4 text-xs text-slate-600">{course.level}</td>
                    <td className="flex flex-wrap gap-2 py-3 pr-4">
                      <button
                        type="button"
                        onClick={() => onSelectLessons(course)}
                        className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-100"
                      >
                        Manage lessons
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditCourse(course)}
                        className="rounded-md border border-slate-200 px-2.5 py-1 text-xs font-semibold hover:bg-slate-50"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteCourse(course.id)}
                        className="rounded-md border border-rose-200 px-2.5 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export default TeacherCoursesTable