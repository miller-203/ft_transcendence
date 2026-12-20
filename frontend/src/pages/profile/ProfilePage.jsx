import { useLanguage } from '../../context/LanguageContext'
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { adminRequest } from "../../api/admin";
import { fetchProfile, updateProfile, fetchFriends, fetchAllUsers, addFriend, removeFriend } from "../../api/profileApi";
import { firstSchemaError, profileSchema } from "../../utils/schemas/auth";
import "./ProfilePage.css";
import AvatarPicker from "../../components/features/auth/AvatarPicker";
import { saveAuthSession } from "../../config/authStorage";
import Sidebar from "../../components/layout/Sidebar";
import ActivitySidebar from "../../components/features/dashboard/ActivitySidebar";
import "../../assets/styles/dashboard.css";

export default function ProfilePage({ user, profileId })
{
  const { language, t, tr, tError } = useLanguage()
	const navigate = useNavigate();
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
	const [changingType, setChangingType] = useState(false);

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
		if (!firstName.trim() || !lastName.trim() || !username.trim())
		{
			setError("First name, last name, and username are required.");
			return;
		}
		try
		{
			const updated = await updateProfile(user.id, {
				firstName: firstName.trim(),
				lastName: lastName.trim(),
				username: username.trim(),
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

	async function changeAccountType()
	{
		setError("");
		setMessage("");
		setChangingType(true);
		try
		{
			const nextType = profile.type === "TEACHER" ? "STUDENT" : "TEACHER";
			const updated = await updateProfile(user.id, { type: nextType });
			setProfile(updated);
			saveAuthSession({ ...user, ...updated });
			window.location.reload();
		}
		catch (err)
		{
			setError(err.message);
		}
		finally
		{
			setChangingType(false);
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
					{profileId && <Link className="profile-back" to="/admin" state={{ adminTab: "Users" }}>← Back to users</Link>}
					{error && <p className="profile-error">{tError(error, 'profileError')}</p>}
					{!error && <p className="profile-muted">{t('loadingProfile')}</p>}
				</div>
			</main>
		);
	}

	if (profileId)
	{
		return (
			<main className="profile-shell">
				<div className="profile-page">
					<Link className="profile-back" to="/admin" state={{ adminTab: "Users" }}>{language === 'ar' ? '→' : '←'} {t('backToUsers')}</Link>
					<h1>{t('userProfile')}</h1>
					<section className="profile-card">
						<div className="profile-row">
							<img className="profile-avatar" src={profile.avatar || "/avatars/avatar-1.svg"} alt={profile.username} />
							<div>
								<h2>{profile.firstName} {profile.lastName}</h2>
								<p className="profile-muted">@{profile.username} • {t(profile.type || profile.role)}</p>
								<p className="profile-muted">{profile.email}</p>
							</div>
						</div>
						<p className="profile-bio">{profile.bio || t('noBio')}</p>
					</section>
				</div>
			</main>
		);
	}

	return (
		<div className="profile-shell profile-dashboard-shell">
			<div className="dashboard-layout profile-dashboard-layout">
				<Sidebar navigate={navigate} userType={profile.type} userRole={user.role} />
				<main className="profile-page profile-dashboard-main">
				<h1>{t('myProfile')}</h1>
				{error && <p className="profile-error">{tError(error, 'profileError')}</p>}
				{message && <p className="profile-success">{tr(message)}</p>}

				<section className="profile-card">
					<div className="profile-row">
						<img className="profile-avatar" src={profile.avatar || "/avatars/avatar-1.svg"} alt={profile.username} />
						<div>
							<h2>{profile.firstName} {profile.lastName}</h2>
							<p className="profile-muted">@{profile.username} • {t(profile.type || profile.role)}</p>
							<p className="profile-muted">{profile.email}</p>
						</div>
					</div>
					<p className="profile-bio">{profile.bio || t('noBio')}</p>
					<div className="profile-row">
						<button className="profile-btn" type="button" onClick={() => setShowEdit(true)}>
							{t('editProfile')}
						</button>
						<button className="profile-btn profile-btn-light" type="button" onClick={changeAccountType} disabled={changingType}>
							{changingType ? t('updating') : profile.type === "TEACHER" ? t('switchStudent') : t('becomeTeacher')}
						</button>
					</div>
				</section>

				{showEdit && (
					<div className="profile-modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && setShowEdit(false)}>
						<form className="profile-modal" onSubmit={saveProfile} role="dialog" aria-modal="true" aria-labelledby="edit-profile-title">
							<div className="profile-modal-heading">
								<h2 id="edit-profile-title">{t('editProfile')}</h2>
								<button className="profile-modal-close" type="button" aria-label={t('closeEditProfile')} onClick={() => setShowEdit(false)}>×</button>
							</div>
							{error && <p className="profile-error" role="alert">{tError(error, 'profileError')}</p>}
							<AvatarPicker value={avatar} onChange={setAvatar} />
							<label className="profile-field">{t('firstName')}
								<input className="profile-input" value={firstName} onChange={(e) => setFirstName(e.target.value)} required maxLength={100} />
							</label>
							<label className="profile-field">{t('lastName')}
								<input className="profile-input" value={lastName} onChange={(e) => setLastName(e.target.value)} required maxLength={100} />
							</label>
							<label className="profile-field">{t('username')}
								<input className="profile-input" value={username} onChange={(e) => setUsername(e.target.value)} required minLength={3} maxLength={10} pattern="[a-zA-Z0-9_]+" title={t('usernameHint')} />
							</label>
							<label className="profile-field">{t('bio')}
								<textarea className="profile-input" value={bio} onChange={(e) => setBio(e.target.value)} maxLength={2000} rows={3} />
							</label>
							<div className="profile-modal-actions">
								<button className="profile-btn profile-btn-light" type="button" onClick={() => setShowEdit(false)}>{t('cancel')}</button>
								<button className="profile-btn" type="submit">{t('saveChangesTitle')}</button>
							</div>
						</form>
					</div>
				)}

				<section className="profile-card">
					<h2>{t('friends')} ({friends.length})</h2>
					{friends.length === 0 && <p className="profile-muted">{t('noFriendsYet')}</p>}
					{friends.map((f) => (
						<div key={f.id} className="profile-item">
							<span>
								<span className={f.isOnline ? "dot dot-on" : "dot dot-off"} />
								{f.firstName} {f.lastName} (@{f.username}) — {f.isOnline ? t('online') : t('offline')}
							</span>
							<button className="profile-btn profile-btn-light" type="button" onClick={() => onRemoveFriend(f.id)}>
								{t('remove')}
							</button>
						</div>
					))}
				</section>

				<section className="profile-card">
					<h2>{t('addFriends')}</h2>
					{notFriendsYet.length === 0 && <p className="profile-muted">{t('noOtherUsers')}</p>}
					{notFriendsYet.map((u) => (
						<div key={u.id} className="profile-item">
							<span>{u.firstName} {u.lastName} (@{u.username})</span>
							<button className="profile-btn" type="button" onClick={() => onAddFriend(u.id)}>
								{t('addFriend')}
							</button>
						</div>
					))}
				</section>
				</main>
				<div className="activity-sidebar profile-activity-sidebar">
					<ActivitySidebar user={profile} />
				</div>
			</div>
		</div>
	);
}
