import { useLanguage } from '../../context/LanguageContext'
import { useEffect, useEffectEvent, useState } from "react";
import { getDocs, getKeys, createKey, revokeKey } from "../../api/publicApi";
import { login } from "../../api/client";
import { saveAuthSession } from "../../config/authStorage";
import { showLoginError } from "../../utils/loginError";
import { firstSchemaError, loginSchema } from "../../utils/schemas/auth";
import ApiKeyPanel from "../../components/features/publicApi/ApiKeyPanel";
import ApiDocs from "../../components/features/publicApi/ApiDocs";
import "./PublicApiPage.css";

export default function PublicApiPage({ isAuthenticated, signOut, onLogin })
{
  const { t, tError } = useLanguage()
	const [docs, setDocs] = useState(null);
	const [identifier, setIdentifier] = useState("");
	const [password, setPassword] = useState("");
	const [keys, setKeys] = useState([]);
	const [keyName, setKeyName] = useState("");
	const [newKey, setNewKey] = useState("");
	const [error, setError] = useState("");

	async function loadDocs()
	{
		try
		{
			const data = await getDocs();
			setDocs(data);
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	async function loadKeys()
	{
		try
		{
			const data = await getKeys();
			setKeys(data.keys);
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	const loadDocsFromEffect = useEffectEvent(() => { void loadDocs(); });
	const loadKeysFromEffect = useEffectEvent(() => { if (isAuthenticated) void loadKeys(); });

	useEffect(function ()
	{
		// This effect starts an async fetch; state changes happen only after the response settles.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		loadDocsFromEffect();
	}, []);

	useEffect(function ()
	{
		// This effect starts an async fetch; state changes happen only after the response settles.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		loadKeysFromEffect();
	}, [isAuthenticated]);

	async function handleLogin(e)
	{
		e.preventDefault();
		setError("");

		const parsed = loginSchema.safeParse({ identifier, password });
		if (!parsed.success)
		{
			showLoginError(firstSchemaError(parsed.error));
			return;
		}

		try
		{
			const data = await login(parsed.data);
			saveAuthSession(data.user);
			onLogin();
			setPassword("");
		}
		catch (err)
		{
			showLoginError(err.message);
		}
	}

	async function handleCreateKey(e)
	{
		e.preventDefault();
		setError("");
		setNewKey("");

		try
		{
			const data = await createKey(keyName);
			setNewKey(data.apiKey);
			setKeyName("");
			await loadKeys();
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	async function handleRevokeKey(id)
	{
		setError("");

		try
		{
			await revokeKey(id);
			await loadKeys();
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	function handleLogout()
	{
		signOut(false);
	}

	return (
		<div className="api-shell">
			<div className="public-api-page">
				<h1>{t('apiKeys')}</h1>

				{error && (
					<p className="api-error" role="alert">
						{tError(error, 'apiError')}
					</p>
				)}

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
		</div>
	);
}
