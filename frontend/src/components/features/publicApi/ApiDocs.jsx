export default function ApiDocs({ docs }) {
  if (!docs) return <p>Loading API documentation...</p>

  return (
    <section>
      <h2>{docs.name} (v{docs.version})</h2>
      <p>Header: <code>{docs.authentication.header}</code> | Rate limit: {docs.rateLimit.maxRequests} / {docs.rateLimit.windowSeconds}s</p>
      {docs.endpoints.map((endpoint) => (
        <article key={`${endpoint.method}${endpoint.path}`} className="api-card" style={{ marginTop: '12px' }}>
          <strong>{endpoint.method}</strong> <code>{endpoint.path}</code>
          <p>{endpoint.description}</p>
          {endpoint.query && <p>Query: <code>{JSON.stringify(endpoint.query)}</code></p>}
          {endpoint.body && <p>Body: <code>{JSON.stringify(endpoint.body)}</code></p>}
        </article>
      ))}
    </section>
  )
}
