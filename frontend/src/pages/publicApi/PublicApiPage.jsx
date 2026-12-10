import { useEffect, useState } from "react";
import "./PublicApiPage.css";
import { API_URL } from "../../config/env";
import ApiKeyPanel from "../../components/features/publicApi/ApiKeyPanel";
import ApiDocs from "../../components/features/publicApi/ApiDocs";
import { clearAuthSession } from "../../config/authStorage";
import useAuth from "../../hooks/useAuth";
import { authRequest } from "../../api/client";
import { firstSchemaError, loginSchema } from "../../utils/schemas/auth";

const API_BASE = API_URL;

function PublicApiPage()
{
	const { user, signIn } = useAuth();
	const [docs, setDocs] = useState(null);
	const [isAuthenticated, setIsAuthenticated] = useState(() => Boolean(user.id));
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
		if (!isAuthenticated)
		{
			return;
		}
		async function loadKeys()
		{
			try
			{
				const res = await fetch(`${API_BASE}/api/keys`, { credentials: "include" });
				if (res.status === 401)
				{
					clearAuthSession();
					setKeys([]);
					setIsAuthenticated(false);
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
	}, [isAuthenticated]);

	async function handleLogin(e)
	{
		e.preventDefault();
		setError("");
		const parsed = loginSchema.safeParse({ identifier, password });
		if (!parsed.success)	{
			setError(firstSchemaError(parsed.error));
			return;
		}
		try {
			const data = await authRequest("login", parsed.data);
			signIn(data.user || {});
			setIsAuthenticated(true);
			setPassword("");
		} catch (err) {
			setError(err.message || "Login failed");
		}
	}

	async function handleCreateKey(e)
	{
		e.preventDefault();
		setError("");
		setNewKey("");
		const res = await fetch(`${API_BASE}/api/keys`, {
			method: "POST",
			credentials: "include",
			headers: { "Content-Type": "application/json" },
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
			credentials: "include"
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
		fetch(`${API_BASE}/api/auth/logout`, { method: "POST", credentials: "include" }).catch(() => {});
		clearAuthSession();
		setIsAuthenticated(false);
		setKeys([]);
		setNewKey("");
	}

	return (
		<div className="public-api-page">
			<h1>API Keys</h1>
			{error && <p className="api-error" role="alert">{error}</p>}
			<ApiKeyPanel
				isAuthenticated={isAuthenticated}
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
