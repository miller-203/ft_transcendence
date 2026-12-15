import { API_URL } from '../config/env'

async function userRequest(path, options = {})
{
    const headers = options.body ? { "Content-Type": "application/json" } : {};
    const res = await fetch(`${API_URL}/api/users${path}`, {
        credentials: "include",
        ...options,
        headers: { ...headers, ...options.headers }
    });
    const data = await res.json().catch(() => ({}));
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

export function updateProfile(userId, payload)
{
    return userRequest(`/profile/${userId}`, {
        method: "PATCH",
        body: JSON.stringify(payload)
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