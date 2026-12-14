import { useEffect, useState } from "react";
import useAuth from "../../hooks/useAuth";
import { fetchProfile, updateProfile } from "../../api/profileApi";
import "./ProfilePage.css";

export default function ProfilePage()
{
	const { isAuthenticated, user } = useAuth();
	const [profile, setProfile] = useState(null);
	const [form, setForm] = useState({ firstName: "", lastName: "", username: "", bio: "" });
	const [avatarFailed, setAvatarFailed] = useState(false);
	const [error, setError] = useState("");
	const [success, setSuccess] = useState("");

	useEffect(() =>
	{
		if (!isAuthenticated || !user?.id)
		{
			return;
		}
		async function loadProfile()
		{
			try
			{
				const data = await fetchProfile(user.id);
				setProfile(data);
				setAvatarFailed(false);
				setForm({
					firstName: data.firstName || "",
					lastName: data.lastName || "",
					username: data.username || "",
					bio: data.bio || ""
				});
			}
			catch (err)
			{
				setError(err.message);
			}
		}
		loadProfile();
	}, [isAuthenticated, user?.id]);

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
			setSuccess("Profile updated");
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	if (!isAuthenticated)
	{
		return (
			<div className="profile-page">
				<p>Please log in to view your profile.</p>
			</div>
		);
	}

	return (
		<div className="profile-page">
			<h2>My Profile</h2>
			{error && <p className="profile-error">{error}</p>}
			{success && <p className="profile-success">{success}</p>}
			{!profile ? (
				<p>Loading profile...</p>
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
				</>
			)}
		</div>
	);
}
