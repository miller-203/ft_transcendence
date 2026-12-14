import { useEffect, useState } from "react";
import useAuth from "../../hooks/useAuth";
import { fetchProfile } from "../../api/profileApi";
import "./ProfilePage.css"

export default function ProfilePage()
{
    const { isAuthenticated, user } = useAuth();
    const [profile, setProfile] = useState(null);
    const [error, setError] = useState("");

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
            }
            catch (err)
            {
                setError(err.message);
            }
        }
        loadProfile();
    }, [isAuthenticated, user?.id]);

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
            <h2>My profile</h2>
            {error && <p className="profile-error">{error}</p>}
            {!profile ? (
                <p>Loading profile...</p>
            ) : (
                <div className="profile-card">
                    <div className="profile-header">
                        {profile.avatar ? (
                            <img className="profile-avatar" src={profile.avatar} alt={profile.username}
    />
                        ) : (
                            <div className="profile-avatar">{profile.firstName?.[0]?.toUpperCase() || "?"}</div>
                        )}
                        <div>
                            <h3>{profile.firstName} {profile.lastName}</h3>
                            <p>@{profile.username} • { profile.type || profile.role}</p>
                            <p>{profile.email}</p>
                            </div>
                        </div>
                        <p style={{ marginTop: "12px" }}>{profile.bio || "no bio yet."}</p>
                    </div>
            )}
        </div>
    );
}