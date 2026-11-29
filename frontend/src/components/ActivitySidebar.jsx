
import { notifications, friends } from './data/studentData'

function Notifications() {
  return (
    <section className="activity-card">
      <div className="activity-heading">
        <h2>Notifications</h2>
        <button type="button" className="text-button">
          Mark all as read
        </button>
      </div>

      {notifications.map((notification) => (
        <div className="notification-item" key={notification.id}>
          <span
            className="notification-dot"
            style={{ backgroundColor: notification.dot }}
          />

          <div>
            <p>{notification.text}</p>
            <span>{notification.when}</span>
          </div>
        </div>
      ))}
    </section>
  )
}

function Friends() {
  return (
    <section className="activity-card">
      <div className="activity-heading">
        <h2>Friends</h2>
        <a href="#">Open chat</a>
      </div>

      {friends.map((friend) => (
        <div className="friend-item" key={friend.id}>
          <div
            className="friend-avatar"
            style={{
              backgroundColor: friend.tint,
            }}
          >
            {friend.initials}

            <span
              className="friend-status"
              style={{ backgroundColor: friend.dot }}
            />
          </div>

          <div className="friend-info">
            <strong>{friend.name}</strong>
            <span>{friend.state}</span>
          </div>
        </div>
      ))}

      <FriendRequest />
    </section>
  )
}

function FriendRequest() {
  return (
    <div className="friend-request">
      <strong>Friend request</strong>

      <div className="request-row">
        <span>Omar K. wants to connect</span>

        <div className="request-actions">
          <button type="button" className="accept-button">
            Accept
          </button>

          <button type="button" className="decline-button">
            Decline
          </button>
        </div>
      </div>
    </div>
  )
}

function ActivitySidebar() {
  return (
    <aside className="activity-sidebar" aria-label="Activity">
      <Notifications />
      <Friends />
    </aside>
  )
}

export default ActivitySidebar
