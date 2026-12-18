/** "Why this complexity?" — the explanations returned by the static analyzer. */
const ReasonList = ({ title = 'Why?', reasons = [] }) => {
  if (reasons.length === 0) return null
  return (
    <div className="reason-list">
      <p className="reason-title">{title}</p>
      <ul>
        {reasons.map((reason) => (
          <li key={reason}>{reason}</li>
        ))}
      </ul>
    </div>
  )
}

export default ReasonList
