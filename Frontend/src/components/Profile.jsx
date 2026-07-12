import { useEffect, useState } from "react";
import "../Profile.css";
import { useAuth } from "../auth/AuthContext";
import api from "../lib/api";

const DetailRow = ({ label, value }) => (
  <div className="profile-detail-row">
    <span className="profile-detail-label">{label}</span>
    <span className="profile-detail-value">{value || "Not available"}</span>
  </div>
);

const FeeRow = ({ fee }) => (
  <div className="profile-fee-row">
    <div>
      <p className="profile-fee-title">Fee #{fee.fee_id}</p>
      <p className="profile-fee-subtitle">Current hostel fee record</p>
    </div>
    <div className="profile-fee-meta">
      <span className="profile-fee-amount">Rs. {fee.amount}</span>
      <span
        className={`profile-fee-status ${
          fee.status === "Paid" ? "is-paid" : "is-pending"
        }`}
      >
        {fee.status}
      </span>
    </div>
  </div>
);

const ProfileCard = () => {
  const { user } = useAuth();
  const isStudent = user?.role === "student";
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(isStudent);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isStudent) return;

    const fetchProfile = async () => {
      try {
        setLoading(true);
        const { data } = await api.get("/api/student-profile");
        setProfile(data);
      } catch (err) {
        setError(
          err?.response?.data?.message ||
            "Unable to load student profile details right now.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [isStudent]);

  if (!isStudent) {
    return (
      <div className="profile-page">
        <section className="profile-panel compact">
          <div className="profile-panel-header">
            <p className="profile-kicker">Account</p>
            <h1>Warden Profile</h1>
            <p>Your management access and login identity.</p>
          </div>

          <div className="profile-grid single">
            <DetailRow label="Name" value={user?.name} />
            <DetailRow label="Email" value={user?.email} />
            <DetailRow label="Role" value={user?.role} />
            <DetailRow
              label="Access"
              value="Can manage students, rooms, fees and complaints"
            />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <section className="profile-hero">
        <div>
          <p className="profile-kicker">Student Dashboard</p>
          <h1>My Hostel Profile</h1>
          <p>
            View your personal details, room allocation, and current fee
            records in one place.
          </p>
        </div>
      </section>

      {loading ? (
        <section className="profile-panel">
          <p className="profile-message">Loading your profile details...</p>
        </section>
      ) : error ? (
        <section className="profile-panel">
          <p className="profile-message error">{error}</p>
        </section>
      ) : (
        <>
          <section className="profile-panel">
            <div className="profile-panel-header">
              <p className="profile-kicker">Student Info</p>
              <h2>{profile?.student?.name || user?.name}</h2>
              <p>Personal and academic details linked to your account.</p>
            </div>

            <div className="profile-grid">
              <DetailRow label="Student ID" value={profile?.student?.student_id} />
              <DetailRow label="Email" value={user?.email} />
              <DetailRow label="Course" value={profile?.student?.course} />
              <DetailRow label="Phone" value={profile?.student?.contact_no} />
              <DetailRow label="City" value={profile?.student?.city} />
              <DetailRow label="State" value={profile?.student?.state} />
            </div>
          </section>

          <section className="profile-panel">
            <div className="profile-panel-header">
              <p className="profile-kicker">Room Details</p>
              <h2>Allocated Room</h2>
              <p>Your current room assignment and room status.</p>
            </div>

            <div className="profile-grid">
              <DetailRow label="Room ID" value={profile?.room?.room_id || profile?.student?.room_id} />
              <DetailRow label="Capacity" value={profile?.room?.capacity} />
              <DetailRow label="Status" value={profile?.room?.status} />
            </div>
          </section>

          <section className="profile-panel">
            <div className="profile-panel-header">
              <p className="profile-kicker">Fee Records</p>
              <h2>Payments</h2>
              <p>Latest hostel fee entries mapped to your student record.</p>
            </div>

            <div className="profile-fees-list">
              {profile?.fees?.length ? (
                profile.fees.map((fee) => <FeeRow key={fee.fee_id} fee={fee} />)
              ) : (
                <p className="profile-message">No fee records found.</p>
              )}
            </div>
          </section>
        </>
      )}
    </div>
  );
};

export default ProfileCard;
