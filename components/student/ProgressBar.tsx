export function ProgressBar({ completed, total, label = "Course progress" }: { completed: number; total: number; label?: string }) {
  const percentage = total === 0 ? 0 : Math.round((completed / total) * 100);
  return <div className="student-progress"><div className="student-progress-label"><span>{label}</span><strong>{percentage}%</strong></div><div className="student-progress-track" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percentage}><span style={{ width: `${percentage}%` }} /></div><p>{completed} of {total} lessons complete</p></div>;
}
