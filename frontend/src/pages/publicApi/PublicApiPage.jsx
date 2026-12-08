import { useEffect, useState } from "react";
import "./PublicApiPage.css";
import { API_URL } from "../../config/env";
import ApiKeyPanel from "../../components/features/publicApi/ApiKeyPanel";
import ApiDocs from "../../components/features/publicApi/ApiDocs";
import { AUTH_TOKEN_KEY, clearAuthSession, saveAuthSession } from "../../config/authStorage";

const API_BASE = API_URL;

function PublicApiPage()
{
	const [docs, setDocs] = useState(null);
	const [token, setToken] = useState(() => sessionStorage.getItem(AUTH_TOKEN_KEY) || "");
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
					clearAuthSession();
					setKeys([]);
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
		saveAuthSession(data.token, data.user || {});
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
		clearAuthSession();
		setToken("");
		setKeys([]);
		setNewKey("");
	}

	return (
		<div className="public-api-page">
			<h1>API Keys</h1>
			{error && <p className="api-error" role="alert">{error}</p>}
			<ApiKeyPanel
				token={token}
				identifier={identifier}
				setIdentifier={setIdentifier}
				password={password}
				setPassword={setPassword}
				onLogin={handleLogin}
				onLogout={handleLogout}
				keyName={keyName}
				setKeyName={setKeyName}
				onCreateKey={handleCreateKey}
				newKey={newKey}
				keys={keys}
				onRevokeKey={handleRevokeKey}
			/>
			<ApiDocs docs={docs} />
		</div>
	);
}

export default PublicApiPage;
