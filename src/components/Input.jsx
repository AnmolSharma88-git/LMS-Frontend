export function Input({
  label,
  name,
  error,
  hint,
  required = false,
  className = '',
  wrapperClassName = '',
  ...props
}) {
  const errorId = error ? `${name}-error` : undefined
  const hintId = hint && !error ? `${name}-hint` : undefined

  return (
    <label className={`field ${wrapperClassName}`.trim()} htmlFor={name}>
      {label ? <span className="field-label">{label}{required ? <span className="required-mark" aria-hidden="true"> *</span> : null}</span> : null}
      <input
        id={name}
        name={name}
        className={`field-control ${error ? 'field-control--error' : ''} ${className}`.trim()}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId || hintId}
        required={required}
        {...props}
      />
      {error ? (
        <span className="field-error" id={errorId}>{error}</span>
      ) : hint ? (
        <span className="field-hint" id={hintId}>{hint}</span>
      ) : null}
    </label>
  )
}

export function SelectField({
  label,
  name,
  error,
  hint,
  options,
  required = false,
  placeholder = 'Choose an option',
  wrapperClassName = '',
  ...props
}) {
  const errorId = error ? `${name}-error` : undefined
  const hintId = hint && !error ? `${name}-hint` : undefined

  return (
    <label className={`field ${wrapperClassName}`.trim()} htmlFor={name}>
      {label ? <span className="field-label">{label}{required ? <span className="required-mark" aria-hidden="true"> *</span> : null}</span> : null}
      <select
        id={name}
        name={name}
        className={`field-control field-select ${error ? 'field-control--error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId || hintId}
        required={required}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {error ? <span className="field-error" id={errorId}>{error}</span> : null}
      {!error && hint ? <span className="field-hint" id={hintId}>{hint}</span> : null}
    </label>
  )
}

export function TextareaField({
  label,
  name,
  error,
  required = false,
  wrapperClassName = '',
  ...props
}) {
  const errorId = error ? `${name}-error` : undefined

  return (
    <label className={`field ${wrapperClassName}`.trim()} htmlFor={name}>
      {label ? <span className="field-label">{label}{required ? <span className="required-mark" aria-hidden="true"> *</span> : null}</span> : null}
      <textarea
        id={name}
        name={name}
        className={`field-control field-textarea ${error ? 'field-control--error' : ''}`}
        aria-invalid={Boolean(error)}
        aria-describedby={errorId}
        required={required}
        {...props}
      />
      {error ? <span className="field-error" id={errorId}>{error}</span> : null}
    </label>
  )
}