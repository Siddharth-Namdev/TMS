export default function FormError({ message, validationErrors }) {
  if (!message && !validationErrors) {
    return null;
  }

  return (
    <div className="rounded border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
      {message && <p>{message}</p>}
      {validationErrors && (
        <ul className="mt-1 list-disc pl-5">
          {Object.entries(validationErrors).map(([field, error]) => (
            <li key={field}>
              {field}: {error}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
