import { useEffect, useState } from "react";
import "./PublicApiPage.css";

const API_BASE = "http://localhost:8000";

function PublicApiPage()
{
	const [docs, setDocs] = useState(null);
	const [token, setToken] = useState(() => localStorage.getItem("token") || "");
	const [identifier, setIdentifier] = useState("");
	const [password, setPassword] = useState("");
	const [keys, setKeys] = useState([]);
	const [keyName, setKeyName] = useState("");
	const [newKey, setNewKey] = useState("");
	const [error, setError] = useState("");

	useEffect(() =>
	{
		async function loadDocs()
		{
			try
			{
				const res = await fetch(`${API_BASE}/api/public/docs`);
				if (!res.ok)
				{
					throw new Error("Failed to load API docs");
				}
				setDocs(await res.json());
			}
			catch (err)
			{
				setError(err.message);
			}
		}
		loadDocs();
	}, []);

	useEffect(() =>
	{
		if (!token)
		{
			setKeys([]);
			return;
		}
		async function loadKeys()
		{
			try
			{
				const res = await fetch(`${API_BASE}/api/keys`, {
					headers: { Authorization: `Bearer ${token}` }
				});
				if (res.status === 401)
				{
					localStorage.removeItem("token");
					setToken("");
					return;
				}
				const data = await res.json();
				if (res.ok)
				{
					setKeys(data.keys || []);
				}
			}
			catch (err)
			{
				setError(err.message);
			}
		}
		loadKeys();
	}, [token]);

	async function handleLogin(e)
	{
		e.preventDefault();
		setError("");
		const res = await fetch(`${API_BASE}/api/auth/login`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ identifier, password })
		});
		const data = await res.json();
		if (!res.ok)
		{
			setError(data.error || "Login failed");
			return;
		}
		localStorage.setItem("token", data.token);
		setToken(data.token);
		setPassword("");
	}

	async function handleCreateKey(e)
	{
		e.preventDefault();
		setError("");
		setNewKey("");
		const res = await fetch(`${API_BASE}/api/keys`, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				Authorization: `Bearer ${token}`
			},
			body: JSON.stringify({ name: keyName })
		});
		const data = await res.json();
		if (!res.ok)
		{
			setError(data.error || "Failed to create API key");
			return;
		}
		setNewKey(data.apiKey);
		setKeyName("");
		setKeys((prev) => [data, ...prev]);
	}

	async function handleRevokeKey(id)
	{
		setError("");
		const res = await fetch(`${API_BASE}/api/keys/${id}`, {
			method: "DELETE",
			headers: { Authorization: `Bearer ${token}` }
		});
		if (!res.ok)
		{
			setError("Failed to revoke API key");
			return;
		}
		setKeys((prev) => prev.filter((k) => k.id !== id));
	}

	function handleLogout()
	{
		localStorage.removeItem("token");
		setToken("");
		setNewKey("");
	}

	return (
		<div className="public-api-page">
			<h2>API Keys</h2>
			{error && <p className="api-error">{error}</p>}

			{!token ? (
				<form className="api-card" onSubmit={handleLogin}>
					<p>Log in to create and manage your API keys:</p>
					<div className="api-row">
						<input className="api-input" placeholder="Email or username" value={identifier} onChange={(e) => setIdentifier(e.target.value)} required />
						<input className="api-input" type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} required />
						<button className="api-btn" type="submit">Login</button>
					</div>
				</form>
			) : (
				<div className="api-card">
					<div className="api-row">
						<strong>Your API Keys</strong>
						<button className="api-btn" type="button" onClick={handleLogout}>Logout</button>
					</div>
					<form className="api-row" onSubmit={handleCreateKey}>
						<input className="api-input" placeholder="Key name (e.g. My Script)" value={keyName} onChange={(e) => setKeyName(e.target.value)} required />
						<button className="api-btn" type="submit">Create API Key</button>
					</form>
					{newKey && (
						<div className="api-secret">
							<strong>Copy this key now (shown once):</strong> <code>{newKey}</code>
						</div>
					)}
					{keys.map((k) => (
						<div key={k.id} className="api-row">
							<code>{k.prefix}...</code>
							<span>{k.name}</span>
							<button className="api-btn" type="button" onClick={() => handleRevokeKey(k.id)}>Revoke</button>
						</div>
					))}
				</div>
			)}

			{docs ? (
				<div>
					<h2>{docs.name} (v{docs.version})</h2>
					<p>Header: <code>{docs.authentication.header}</code> | Rate limit: {docs.rateLimit.maxRequests} / {docs.rateLimit.windowSeconds}s</p>
					{docs.endpoints.map((ep) => (
						<div key={ep.method + ep.path} className="api-card" style={{ marginTop: "12px" }}>
							<strong>{ep.method}</strong> <code>{ep.path}</code>
							<p>{ep.description}</p>
							{ep.query && <p>Query: <code>{JSON.stringify(ep.query)}</code></p>}
							{ep.body && <p>Body: <code>{JSON.stringify(ep.body)}</code></p>}
						</div>
					))}
				</div>
			) : (
				<p>Loading API documentation...</p>
			)}
		</div>
	);
}

export default PublicApiPage;