
import { resumeCourses } from './data/studentData'

function ResumeCard({ course }) {
  return (
    <article className="resume-card">
      <div
        className="resume-cover"
        style={{ backgroundColor: course.tint }}
      >
        <span>Continue</span>
      </div>

      <div className="resume-info">
        <h3>{course.title}</h3>
        <p>{course.lesson}</p>

        <div className="progress-track">
          <div
            className="progress-fill"
            style={{ width: `${course.progress}%` }}
          />
        </div>

        <span className="progress-label">
          {course.progress}% complete
        </span>
      </div>
    </article>
  )
}

function ContinueLearning() {
  return (
    <section className="continue-section">
      <h2>Continue learning</h2>

      <div className="resume-grid">
        {resumeCourses.map((course) => (
          <ResumeCard key={course.id} course={course} />
        ))}
      </div>
    </section>
  )
}

export default ContinueLearning
