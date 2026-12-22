import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import {
	fetchProfile,
	updateProfile,
	updateProfileType,
	fetchFriends,
	fetchAllUsers,
	addFriend,
	removeFriend,
	uploadAvatar,
} from "../../api/profileApi";
import { saveAuthSession } from "../../config/authStorage";
import { Button, Card } from "../../components/ui";
import "./ProfilePage.css";

export default function ProfilePage({ user, profileId })
{
	const { language, t, tError } = useLanguage();

	const [profile, setProfile] = useState(null);
	const [firstName, setFirstName] = useState("");
	const [lastName, setLastName] = useState("");
	const [username, setUsername] = useState("");
	const [bio, setBio] = useState("");
	const [friends, setFriends] = useState([]);
	const [users, setUsers] = useState([]);
	const [message, setMessage] = useState("");
	const [error, setError] = useState("");
	const [showEdit, setShowEdit] = useState(false);
	const [savingProfile, setSavingProfile] = useState(false);
	const [changingType, setChangingType] = useState(false);

	async function loadPage()
	{
		try
		{
			if (profileId)
			{
				const otherProfile = await fetchProfile(profileId);
				setProfile(otherProfile);
				setError("");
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
			setFriends(myFriends);
			setUsers(allUsers);
			setError("");
		}
		catch (err)
		{
			setError(err.message);
		}
	}

	useEffect(function ()
	{
		// eslint-disable-next-line react-hooks/set-state-in-effect
		loadPage();
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [profileId, user.id]);

	async function saveProfile(event)
	{
		event.preventDefault();
		setError("");
		setMessage("");
		setSavingProfile(true);
		try
		{
			const updated = await updateProfile({ firstName, lastName, username, bio });
			setProfile(updated);
			saveAuthSession({ ...user, ...updated });
			setMessage(t("profileUpdated"));
			setShowEdit(false);
		}
		catch (err)
		{
			setError(err.message);
		}
		finally
		{
			setSavingProfile(false);
		}
	}

	async function onUploadAvatar(event)
	{
		const file = event.target.files[0];
		if (!file)
			return;
		setError("");
		setMessage("");
		try
		{
			const updated = await uploadAvatar(file);
			setProfile((current) => ({ ...current, ...updated }));
			saveAuthSession({ ...user, ...updated });
			setMessage(t("profileUpdated"));
		}
		catch (err)
		{
			setError(err.message);
		}
		finally
		{
			event.target.value = "";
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
			const updated = await updateProfileType(nextType);
			setProfile(updated);
			saveAuthSession({ ...user, ...updated });
		} catch (err) {
			setError(err.message);
		}
		finally
		{
			setChangingType(false);
		}
	}

	async function onAddFriend(friendId)
	{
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

	function isFriend(id)
	{
		return friends.some((friend) => friend.id === id);
	}

	const notFriendsYet = users.filter((other) => other.id !== user.id && !isFriend(other.id));
	const avatarSrc = (profile && profile.avatar) || "/avatars/avatar-1.svg";

	if (!profile)
	{
		return (
			<main className="profile-shell">
				<div className="profile-page">
					{error && <p className="profile-error">{tError(error, "profileError")}</p>}
					{!error && <p className="profile-muted">{t("loadingProfile")}</p>}
				</div>
			</main>
		);
	}

	if (profileId)
	{
		return (
			<main className="profile-shell">
				<div className="profile-page">
					<Link className="profile-back" to={user.role === "ADMIN" ? "/admin" : "/dashboard"} state={{ adminTab: "Users" }}>
						{language === "ar" ? "→" : "←"} {t("backToUsers")}
					</Link>
					<h1>{t("userProfile")}</h1>
					<Card className="profile-card">
						<div className="profile-row">
							<img className="profile-avatar" src={avatarSrc} alt={profile.username} />
							<div>
								<h2>{profile.firstName} {profile.lastName}</h2>
								<p className="profile-muted">@{profile.username} • {t(profile.type || profile.role)}</p>
							</div>
						</div>
						<p className="profile-bio">{profile.bio || t("noBio")}</p>
					</Card>
				</div>
			</main>
		);
	}

	return (
		<main className="profile-shell">
			<div className="profile-page">
				<h1>{t("myProfile")}</h1>
				{error && <p className="profile-error">{tError(error, "profileError")}</p>}
				{message && <p className="profile-success">{message}</p>}

				<Card className="profile-card">
					<div className="profile-row">
						<img className="profile-avatar" src={avatarSrc} alt={profile.username} />
						<div>
							<h2>{profile.firstName} {profile.lastName}</h2>
							<p className="profile-muted">@{profile.username} • {t(profile.type || profile.role)}</p>
							<p className="profile-muted">{profile.email || user.email}</p>
						</div>
					</div>
					<p className="profile-bio">{profile.bio || t("noBio")}</p>
					<div className="profile-row">
						<Button className="profile-btn" type="button" onClick={() => setShowEdit(!showEdit)}>
							{showEdit ? t("cancel") : t("editProfile")}
						</Button>
						<Button variant="secondary" className="profile-btn profile-btn-light" type="button" onClick={changeAccountType} disabled={changingType}>
							{changingType ? t("updating") : profile.type === "TEACHER" ? t("switchStudent") : t("becomeTeacher")}
						</Button>
					</div>
				</Card>

				{showEdit && (
					<Card as="form" className="profile-card" onSubmit={saveProfile}>
						<h2>{t("editProfile")}</h2>
						<label className="profile-field">
							{t("avatarUploadLabel")}
							<input type="file" accept="image/png,image/jpeg" onChange={onUploadAvatar} />
						</label>
						<div className="profile-row">
							<label className="profile-field">
								{t("firstName")}
								<input className="profile-input" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
							</label>
							<label className="profile-field">
								{t("lastName")}
								<input className="profile-input" value={lastName} onChange={(e) => setLastName(e.target.value)} required />
							</label>
							<label className="profile-field">
								{t("username")}
								<input className="profile-input" value={username} onChange={(e) => setUsername(e.target.value)} required />
							</label>
						</div>
						<div className="profile-row">
							<label className="profile-field profile-grow">
								{t("bio")}
								<textarea className="profile-input" value={bio} onChange={(e) => setBio(e.target.value)} rows={3} />
							</label>
							<Button className="profile-btn" type="submit" disabled={savingProfile}>
								{savingProfile ? t("updating") : t("saveChangesTitle")}
							</Button>
						</div>
					</Card>
				)}

				<Card className="profile-card">
					<h2>{t("friends")} ({friends.length})</h2>
					{friends.length === 0 && <p className="profile-muted">{t("noFriendsYet")}</p>}
					{friends.map((friend) => (
						<div key={friend.id} className="profile-item">
							<span>
								<span className={friend.isOnline ? "dot dot-on" : "dot dot-off"} />
								{friend.firstName} {friend.lastName} (@{friend.username}) — {friend.isOnline ? t("online") : t("offline")}
							</span>
							<Button variant="secondary" className="profile-btn profile-btn-light" type="button" onClick={() => onRemoveFriend(friend.id)}>
								{t("remove")}
							</Button>
						</div>
					))}
				</Card>

				<Card className="profile-card">
					<h2>{t("addFriends")}</h2>
					{notFriendsYet.length === 0 && <p className="profile-muted">{t("noOtherUsers")}</p>}
					{notFriendsYet.map((other) => (
						<div key={other.id} className="profile-item">
							<span>{other.firstName} {other.lastName} (@{other.username})</span>
							<Button className="profile-btn" type="button" onClick={() => onAddFriend(other.id)}>
								{t("addFriend")}
							</Button>
						</div>
					))}
				</Card>
			</div>
		</main>
	);
}
