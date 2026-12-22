import { sessionRequest } from "./session";
import { API_URL } from "../config/env";

export async function getDocs()
{
	const res = await fetch(`${API_URL}/api/public/docs`);
	if (!res.ok)
	{
		throw new Error("Failed to load API docs");
	}
	return res.json();
}

export async function getKeys()
{
	const res = await sessionRequest(`${API_URL}/api/keys`);
	if (!res.ok)
	{
		throw new Error("Failed to load API keys");
	}
	const data = await res.json();
	return { keys: data.keys || [] };
}

export async function createKey(name)
{
	const res = await sessionRequest(`${API_URL}/api/keys`, {
		method: "POST",
		headers: { "Content-Type": "application/json" },
		body: JSON.stringify({ name }),
	});
	const data = await res.json();
	if (!res.ok)
	{
		throw new Error(data.error || "Failed to create API key");
	}
	return data;
}

export async function revokeKey(id)
{
	const res = await sessionRequest(`${API_URL}/api/keys/${id}`, {
		method: "DELETE",
	});
	if (!res.ok)
	{
		throw new Error("Failed to revoke API key");
	}
}