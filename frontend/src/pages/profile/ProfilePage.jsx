import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { adminRequest } from "../../api/admin";
import {
	fetchProfile,
	updateProfile,
	fetchFriends,
	fetchAllUsers,
	addFriend,
	removeFriend
} from "../../api/profileApi";
import "./ProfilePage.css";
import AvatarPicker from "../../components/features/auth/AvatarPicker";

export default function ProfilePage({ user, profileId })
{
	const [profile, setProfile] = useState(null);
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [username, setUsername] = useState("");
	const [bio, setBio] = useState("");
	const [avatar, setAvatar] = useState("/avatars/avatar-1.svg");
	const [friends, setFriends] = useState([]);
	const [users, setUsers] = useState([]);
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const [showEdit, setShowEdit] = useState(false);

	async function loadPage()
	{
		setError("");
		try
		{
			if (profileId)
			{
				const otherUser = await adminRequest("/users/" + profileId);
				setProfile(otherUser);
				return;
			}

			const myProfile = await fetchProfile(user.id);
			const myFriends = await fetchFriends();
			const allUsers = await fetchAllUsers();

			setProfile(myProfile);
			setFirstName(myProfile.firstName || "");
			setLastName(myProfile.lastName || "");
			setUsername(myProfile.username || "");
			setBio(myProfile.bio || "");
			setAvatar(myProfile.avatar || "/avatars/avatar-1.svg");
			setFriends(myFriends);
			setUsers(allUsers);
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	useEffect(() =>
	{
		loadPage();
	}, [profileId, user.id]);

	async function saveProfile(e)
	{
		e.preventDefault();
		setError("");
		setMessage("");
		try
		{
			const updated = await updateProfile(user.id, {
				firstName: firstName,
				lastName: lastName,
				username: username,
				bio: bio,
				avatar: avatar
			});
			setProfile(updated);
			setMessage("Profile updated!");
			setShowEdit(false);
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	async function onAddFriend(friendId)
	{
		setError("");
		try
		{
			await addFriend(friendId);
			await loadPage();
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	async function onRemoveFriend(friendId)
	{
		setError("");
		try
		{
			await removeFriend(friendId);
			await loadPage();
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	function isAlreadyFriend(id)
	{
		for (let i = 0; i < friends.length; i++)
		{
			if (friends[i].id === id)
				return true;
		}
		return false;
	}

	const notFriendsYet = [];
	for (let i = 0; i < users.length; i++)
	{
		const u = users[i];
		if (u.id !== user.id && !isAlreadyFriend(u.id))
			notFriendsYet.push(u);
	}

	if (!profile)
	{
		return (
			<main className="profile-shell">
				<div className="profile-page">
					{error && <p className="profile-error">{error}</p>}
					{!error && <p className="profile-muted">Loading profile...</p>}
				</div>
			</main>
		);
	}

	if (profileId)
	{
		return (
			<main className="profile-shell">
				<div className="profile-page">
					<Link className="profile-back" to="/admin" state={{ adminTab: "Users" }}>← Back to users</Link>
					<h1>User Profile</h1>
					<section className="profile-card">
						<div className="profile-row">
							<img className="profile-avatar" src={profile.avatar || "/avatars/avatar-1.svg"} alt={profile.username} />
							<div>
								<h2>{profile.firstName} {profile.lastName}</h2>
								<p className="profile-muted">@{profile.username} • {profile.type || profile.role}</p>
								<p className="profile-muted">{profile.email}</p>
							</div>
						</div>
						<p className="profile-bio">{profile.bio || "No bio yet."}</p>
					</section>
				</div>
			</main>
		);
	}

	return (
		<main className="profile-shell">
			<div className="profile-page">
				<h1>My Profile</h1>
				{error && <p className="profile-error">{error}</p>}
				{message && <p className="profile-success">{message}</p>}

				<section className="profile-card">
					<div className="profile-row">
						<img className="profile-avatar" src={profile.avatar || "/avatars/avatar-1.svg"} alt={profile.username} />
						<div>
							<h2>{profile.firstName} {profile.lastName}</h2>
							<p className="profile-muted">@{profile.username} • {profile.type || profile.role}</p>
							<p className="profile-muted">{profile.email}</p>
						</div>
					</div>
					<p className="profile-bio">{profile.bio || "No bio yet."}</p>
					<div className="profile-row">
						<button className="profile-btn" type="button" onClick={() => setShowEdit(!showEdit)}>
							{showEdit ? "Cancel" : "Edit Profile"}
						</button>
					</div>
				</section>

				{showEdit && (
					<form className="profile-card" onSubmit={saveProfile}>
						<h2>Edit Profile</h2>
						<AvatarPicker value={avatar} onChange={setAvatar} />
						<div className="profile-row">
							<input className="profile-input" placeholder="First name" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
							<input className="profile-input" placeholder="Last name" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
							<input className="profile-input" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required />
						</div>
						<div className="profile-row">
							<input className="profile-input profile-grow" placeholder="Bio" value={bio} onChange={(e) => setBio(e.target.value)} />
							<button className="profile-btn" type="submit">Save Changes</button>
						</div>
					</form>
				)}

				<section className="profile-card">
					<h2>Friends ({friends.length})</h2>
					{friends.length === 0 && <p className="profile-muted">No friends yet.</p>}
					{friends.map((f) => (
						<div key={f.id} className="profile-item">
							<span>
								<span className={f.isOnline ? "dot dot-on" : "dot dot-off"} />
								{f.firstName} {f.lastName} (@{f.username}) — {f.isOnline ? "Online" : "Offline"}
							</span>
							<button className="profile-btn profile-btn-light" type="button" onClick={() => onRemoveFriend(f.id)}>
								Remove
							</button>
						</div>
					))}
				</section>

				<section className="profile-card">
					<h2>Add Friends</h2>
					{notFriendsYet.length === 0 && <p className="profile-muted">No other users available.</p>}
					{notFriendsYet.map((u) => (
						<div key={u.id} className="profile-item">
							<span>{u.firstName} {u.lastName} (@{u.username})</span>
							<button className="profile-btn" type="button" onClick={() => onAddFriend(u.id)}>
								Add Friend
							</button>
						</div>
					))}
				</section>
			</div>
		</main>
	);
}