import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLanguage } from "../../context/LanguageContext";
import { adminRequest } from "../../api/admin";
import {
	fetchProfile,
	updateProfile,
	updateProfileType,
	fetchFriends,
	fetchAllUsers,
	addFriend,
	removeFriend,
} from "../../api/profileApi";
import { saveAuthSession } from "../../config/authStorage";
import AvatarPicker from "../../components/features/auth/AvatarPicker";
import "./ProfilePage.css";

export default function ProfilePage({ user, profileId }) {
	const { language, t, tError } = useLanguage();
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
	const [savingProfile, setSavingProfile] = useState(false);

	async function loadPage() {
		setError("");
		try {
			if (profileId) {
				setProfile(await adminRequest("/users/" + profileId));
				return;
			}

			const [myProfile, myFriends, allUsers] = await Promise.all([
				fetchProfile(user.id),
				fetchFriends(),
				fetchAllUsers(),
			]);
			setProfile(myProfile);
			setFirstName(myProfile.firstName || "");
			setLastName(myProfile.lastName || "");
			setUsername(myProfile.username || "");
			setBio(myProfile.bio || "");
			setAvatar(myProfile.avatar || "/avatars/avatar-1.svg");
			setFriends(myFriends);
			setUsers(allUsers);
		} catch (err) {
			setError(err.message);
		}
	}

	useEffect(() => {
		loadPage();
		// loadPage uses the current profile id and session user id.
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [profileId, user.id]);

	async function saveProfile(event) {
		event.preventDefault();
		setError("");
		setMessage("");
		setSavingProfile(true);
		try {
			const updated = await updateProfile({ firstName, lastName, username, bio, avatar });
			setProfile(updated);
			setMessage(t("profileUpdated"));
			setShowEdit(false);
		} catch (err) {
			setError(err.message);
		} finally {
			setSavingProfile(false);
		}
	}

	async function changeAccountType() {
		setError("");
		setMessage("");
		setChangingType(true);
		try {
			const nextType = profile.type === "TEACHER" ? "STUDENT" : "TEACHER";
			const updated = await updateProfileType(nextType);
			setProfile(updated);
			saveAuthSession({ ...user, ...updated });
			window.location.reload();
		} catch (err) {
			setError(err.message);
		} finally {
			setChangingType(false);
		}
	}

	async function onAddFriend(friendId) {
		try {
			await addFriend(friendId);
			await loadPage();
		} catch (err) {
			setError(err.message);
		}
	}

	async function onRemoveFriend(friendId) {
		try {
			await removeFriend(friendId);
			await loadPage();
		} catch (err) {
			setError(err.message);
		}
	}

	const friendIds = new Set(friends.map((friend) => friend.id));
	const notFriendsYet = users.filter((otherUser) => otherUser.id !== user.id && !friendIds.has(otherUser.id));

	if (!profile) {
		return (
			<main className="profile-shell">
				<div className="profile-page">
					{error && <p className="profile-error">{tError(error, "profileError")}</p>}
					{!error && <p className="profile-muted">{t("loadingProfile")}</p>}
				</div>
			</main>
		);
	}

	if (profileId) {
		return (
			<main className="profile-shell">
				<div className="profile-page">
					<Link className="profile-back" to="/admin" state={{ adminTab: "Users" }}>
						{language === "ar" ? "→" : "←"} {t("backToUsers")}
					</Link>
					<h1>{t("userProfile")}</h1>
					<section className="profile-card">
						<div className="profile-row">
							<img className="profile-avatar" src={profile.avatar || "/avatars/avatar-1.svg"} alt={profile.username} />
							<div>
								<h2>{profile.firstName} {profile.lastName}</h2>
								<p className="profile-muted">@{profile.username} • {t(profile.type || profile.role)}</p>
								<p className="profile-muted">{profile.email}</p>
							</div>
						</div>
						<p className="profile-bio">{profile.bio || t("noBio")}</p>
					</section>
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

				<section className="profile-card">
					<div className="profile-row">
						<img className="profile-avatar" src={profile.avatar || "/avatars/avatar-1.svg"} alt={profile.username} />
						<div>
							<h2>{profile.firstName} {profile.lastName}</h2>
							<p className="profile-muted">@{profile.username} • {t(profile.type || profile.role)}</p>
							<p className="profile-muted">{profile.email}</p>
						</div>
					</div>
					<p className="profile-bio">{profile.bio || t("noBio")}</p>
					<div className="profile-row">
						<button className="profile-btn" type="button" onClick={() => setShowEdit(!showEdit)}>
							{showEdit ? t("cancel") : t("editProfile")}
						</button>
						<button className="profile-btn profile-btn-light" type="button" onClick={changeAccountType} disabled={changingType}>
							{changingType ? t("updating") : profile.type === "TEACHER" ? t("switchStudent") : t("becomeTeacher")}
						</button>
					</div>
				</section>

				{showEdit && (
					<form className="profile-card" onSubmit={saveProfile}>
						<h2>{t("editProfile")}</h2>
						<AvatarPicker value={avatar} onChange={setAvatar} />
						<div className="profile-row">
							<label className="profile-field">{t("firstName")}
								<input className="profile-input" value={firstName} onChange={(event) => setFirstName(event.target.value)} required />
							</label>
							<label className="profile-field">{t("lastName")}
								<input className="profile-input" value={lastName} onChange={(event) => setLastName(event.target.value)} required />
							</label>
							<label className="profile-field">{t("username")}
								<input className="profile-input" value={username} onChange={(event) => setUsername(event.target.value)} required />
							</label>
						</div>
						<div className="profile-row">
							<label className="profile-field profile-grow">{t("bio")}
								<textarea className="profile-input" value={bio} onChange={(event) => setBio(event.target.value)} rows={3} />
							</label>
							<button className="profile-btn" type="submit" disabled={savingProfile}>
								{savingProfile ? t("updating") : t("saveChangesTitle")}
							</button>
						</div>
					</form>
				)}

				<section className="profile-card">
					<h2>{t("friends")} ({friends.length})</h2>
					{friends.length === 0 && <p className="profile-muted">{t("noFriendsYet")}</p>}
					{friends.map((friend) => (
						<div key={friend.id} className="profile-item">
							<span>
								<span className={friend.isOnline ? "dot dot-on" : "dot dot-off"} />
								{friend.firstName} {friend.lastName} (@{friend.username}) — {friend.isOnline ? t("online") : t("offline")}
							</span>
							<button className="profile-btn profile-btn-light" type="button" onClick={() => onRemoveFriend(friend.id)}>{t("remove")}</button>
						</div>
					))}
				</section>

				<section className="profile-card">
					<h2>{t("addFriends")}</h2>
					{notFriendsYet.length === 0 && <p className="profile-muted">{t("noOtherUsers")}</p>}
					{notFriendsYet.map((otherUser) => (
						<div key={otherUser.id} className="profile-item">
							<span>{otherUser.firstName} {otherUser.lastName} (@{otherUser.username})</span>
							<button className="profile-btn" type="button" onClick={() => onAddFriend(otherUser.id)}>{t("addFriend")}</button>
						</div>
					))}
				</section>
			</div>
		</main>
	);
}
