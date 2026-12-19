import { useEffect, useState } from "react";
import { readStoredUser, saveAuthSession } from "../../config/authStorage";
import { Link } from "react-router-dom";
import { adminRequest } from "../../api/admin";
import { fetchProfile, updateProfile, fetchFriends, fetchAllUsers, addFriend, removeFriend } from "../../api/profileApi";
import "./ProfilePage.css";

export default function ProfilePage({ user, profileId })
{
	const [profile, setProfile] = useState(null);
	const [form, setForm] = useState({ firstName: "", lastName: "", username: "", bio: "" });
    const [friends, setFriends] = useState([]);
    const [users, setUsers] = useState([]);
	const [avatarFailed, setAvatarFailed] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	useEffect(() =>
	{
		if (profileId)
		{
			const controller = new AbortController();
			adminRequest(`/users/${profileId}`, { signal: controller.signal })
				.then(setProfile)
				.catch((err) => {
					if (!controller.signal.aborted) setError(err.message);
				});
			return () => controller.abort();
		}
		async function loadData()
		{
			try
			{
				const [profileData, friendsData, usersData] = await Promise.all([
                    fetchProfile(user.id),
                    fetchFriends(),
                    fetchAllUsers()
                ]);
				setProfile(profileData);
				setAvatarFailed(false);
				setForm({
					firstName: profileData.firstName || "",
					lastName: profileData.lastName || "",
					username: profileData.username || "",
					bio: profileData.bio || ""
				});
                setFriends(Array.isArray(friendsData) ? friendsData : []);
                setUsers(Array.isArray(usersData) ? usersData : []);
			}
			catch (err)
			{
				setError(err.message);
			}
		}
		loadData();
	}, [profileId, user.id]);

	async function handleSaveProfile(e)
	{
		e.preventDefault();
		setError("");
		setSuccess("");
		if (!form.firstName.trim() || !form.lastName.trim() || !form.username.trim())
		{
			setError("First name, last name, and username are required");
			return;
		}
		try
		{
			const updated = await updateProfile(user.id, form);
			setProfile(updated);
			const cached = readStoredUser();
			if (cached.id === user.id) {
				const { firstName, lastName, username, bio, avatar } = updated;
				saveAuthSession({ ...cached, firstName, lastName, username, bio, avatar });
			}
			setSuccess("Profile updated");
		}
		catch (err)
		{
			setError(err.message);
		}
	}

    async function handleAddFriend(friendId)
    {
        setError("");
        try
        {
            await addFriend(friendId);
            const updated = await fetchFriends();
            setFriends(Array.isArray(updated) ? updated : []);
        }
        catch (err)
        {
            setError(err.message);
        }
    }

    async function handleRemoveFriend(friendId)
    {
        setError("");
        try
        {
            await removeFriend(friendId);
            setFriends((prev) => prev.filter((f) => f.id !== friendId));
        }
        catch (err)
        {
            setError(err.message);
        }
    }

    const friendIds = new Set(friends.map((f) => f.id));
    const otherUsers = users.filter((u) => u.id !== user.id && !friendIds.has(u.id));

	return (
		<div className="profile-page">
			{profileId && <Link to="/admin" state={{ adminTab: "Users" }}>← Back to users</Link>}
			<h2>{profileId ? "User profile" : "My Profile"}</h2>
			{error && <p className="profile-error">{error}</p>}
			{success && <p className="profile-success">{success}</p>}
			{!profile ? (
				!error && <p>Loading profile...</p>
			) : (
				<>
					<div className="profile-card">
						<div className="profile-header">
							{profile.avatar && !avatarFailed ? (
								<img className="profile-avatar" src={profile.avatar} alt={profile.username} onError={() => setAvatarFailed(true)} />
							) : (
								<div className="profile-avatar">{profile.firstName?.[0]?.toUpperCase() || "?"}</div>
							)}
							<div>
								<h3>{profile.firstName} {profile.lastName}</h3>
								<p>@{profile.username} • {profile.type || profile.role}</p>
								<p>{profile.email}</p>
							</div>
						</div>
						<p style={{ marginTop: "12px" }}>{profile.bio || "No bio yet."}</p>
					</div>

					{!profileId && <>
					<form className="profile-card" onSubmit={handleSaveProfile}>
						<h3>Edit Profile</h3>
						<div className="profile-row">
							<input className="profile-input" placeholder="First name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required />
							<input className="profile-input" placeholder="Last name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required />
							<input className="profile-input" placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} required />
						</div>
						<div className="profile-row">
							<input className="profile-input" style={{ flex: 1 }} placeholder="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
							<button className="profile-btn" type="submit">Save Changes</button>
						</div>
					</form>

                    <div className="profile-card">
                        <h3>Friends ({friends.length})</h3>
                        {friends.length === 0 ? (
                            <p>No friends yet.</p>
                        ) : (
                            friends.map((f) => (
								<div key={f.id} className="profile-row">
									<span className={`status-dot ${f.isOnline ? "status-online" : "status-offline"}`} />
									<span> {f.firstName} {f.lastName} (@{f.username}) - {f.isOnline ? "Online" : "offline"}</span>
									<button className="profile-btn" type="button" onClick={() => handleRemoveFriend(f.id)}>Remove</button>
								</div>
							))
						)}
                    </div>

					<div className="profile-card">
						<h3>Add Friends</h3>
						{otherUsers.length === 0 ? (
							<p>No other users available.</p>
						) : (
							otherUsers.map((u) => (
								<div key={u.id} className="profile-row">
									<span>{u.firstName} {u.lastName} (@{u.username})</span>
									<button className="profile-btn" type="button" onClick={() => handleAddFriend(u.id)}>Add Friend</button>
									</div>
							))
						)}
					</div>
					</>}
				</>
			)}
		</div>
	);
}
