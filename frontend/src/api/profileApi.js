import { RequestError } from "../utils/notifications";
import { sessionRequest } from "./session";
import { API_URL } from "../config/env";

async function userRequest(path, options = {})
{
	const headers = options.body ? { "Content-Type": "application/json" } : {};
	const res = await sessionRequest(`${API_URL}/api/users${path}`, {
		...options,
		headers: { ...headers, ...options.headers },
	});
	const data = await res.json().catch(() => ({}));
	if (res.status === 409)
	{
		throw new RequestError("This username is already taken.");
	}
	if (!res.ok)
	{
		throw new Error(data.error || data.message || "Request failed");
	}
	return data;
}

export function fetchProfile(userId)
{
	return userRequest(`/profile/${userId}`);
}

export function updateProfile(payload)
{
	return userRequest("/profile", {
		method: "PATCH",
		body: JSON.stringify(payload),
	});
}

export function updateProfileType(type)
{
	return userRequest("/type", {
		method: "PATCH",
		body: JSON.stringify({ type }),
	});
}

export function fetchFriends()
{
	return userRequest("/friends");
}

export function fetchAllUsers(page = 1, limit = 50)
{
	return userRequest(`/all?page=${page}&limit=${limit}`);
}

export function addFriend(friendId)
{
	return userRequest(`/friends/${friendId}`, { method: "POST" });
}

export function removeFriend(friendId)
{
	return userRequest(`/friends/${friendId}`, { method: "DELETE" });
}

export async function uploadAvatar(file)
{
	const formData = new FormData();
	formData.append("avatar", file);
	const res = await sessionRequest(`${API_URL}/api/users/me/avatar`, {
		method: "PATCH",
		body: formData,
	});
	const data = await res.json().catch(() => ({}));
	if (!res.ok)
	{
		throw new Error(data.error || "Avatar upload failed");
	}
	return data;
}